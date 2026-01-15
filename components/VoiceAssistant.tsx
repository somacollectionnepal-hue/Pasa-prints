
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

interface VoiceAssistantProps {
  onSuggestPrompt: (prompt: string) => void;
  isActive: boolean;
  onClose: () => void;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onSuggestPrompt, isActive, onClose }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [error, setError] = useState<string | null>(null);

  const audioContextRes = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  const cleanup = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
    setIsListening(false);
    setIsConnecting(false);
  };

  useEffect(() => {
    if (isActive) {
      startSession();
    } else {
      cleanup();
    }
    return () => cleanup();
  }, [isActive]);

  const startSession = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRes.current = { input: inputCtx, output: outputCtx };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsListening(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              const base64 = message.serverContent.modelTurn.parts[0].inlineData.data;
              playAudio(base64);
            }
            if (message.serverContent?.outputTranscription) {
              setAiResponse(prev => prev + message.serverContent!.outputTranscription!.text);
            }
            if (message.serverContent?.inputTranscription) {
              setTranscription(prev => prev + message.serverContent!.inputTranscription!.text);
            }
            if (message.serverContent?.turnComplete) {
              setTranscription('');
              setAiResponse('');
            }
          },
          onerror: (e) => {
            console.error("Assistant Error:", e);
            setError("Connection Interrupted");
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: "You are the Passa Prints Creative Assistant. Help the user brainstorm and refine prompts for AI-generated merchandise like t-shirts, mugs, and hoodies. Keep responses concise and inspiring. If the user likes an idea, clearly state the suggested prompt."
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      setError("Microphone access required for Voice Assistant.");
      setIsConnecting(false);
    }
  };

  const createBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) int16[i] = data[i] * 32768;
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return { data: btoa(binary), mimeType: 'audio/pcm;rate=16000' };
  };

  const playAudio = async (base64: string) => {
    const ctx = audioContextRes.current?.output;
    if (!ctx) return;

    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
    
    const dataInt16 = new Int16Array(bytes.buffer);
    const frameCount = dataInt16.length;
    const buffer = ctx.createBuffer(1, frameCount, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i] / 32768.0;

    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += buffer.duration;
    sourcesRef.current.add(source);
    source.onended = () => sourcesRef.current.delete(source);
  };

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 z-[300] bg-gray-900/80 backdrop-blur-xl flex items-center justify-center p-6 animate-fade-in">
      <div className="bg-white w-full max-w-xl rounded-[4rem] p-12 text-center shadow-3xl relative overflow-hidden">
        <button onClick={onClose} className="absolute top-10 right-10 text-gray-300 hover:text-gray-900 transition-colors">
          <i className="fas fa-times-circle text-3xl"></i>
        </button>

        <div className="mb-10">
          <div className={`w-32 h-32 rounded-full mx-auto flex items-center justify-center relative ${isListening ? 'bg-indigo-600 shadow-2xl shadow-indigo-200' : 'bg-gray-100'}`}>
            {isListening && (
              <div className="absolute inset-0 rounded-full border-4 border-indigo-400 animate-ping opacity-20"></div>
            )}
            <i className={`fas ${isConnecting ? 'fa-circle-notch fa-spin' : 'fa-microphone'} text-3xl ${isListening ? 'text-white' : 'text-gray-300'}`}></i>
          </div>
        </div>

        <h3 className="text-2xl font-black uppercase tracking-tight mb-4">
          {isConnecting ? 'Initializing Link...' : isListening ? 'Listening to your ideas...' : 'Assistant Ready'}
        </h3>
        
        {error ? (
          <p className="text-rose-500 font-bold uppercase text-[10px] tracking-widest bg-rose-50 p-4 rounded-2xl">{error}</p>
        ) : (
          <div className="space-y-6">
            <div className="min-h-[60px] flex flex-col items-center">
              {transcription && (
                <p className="text-gray-400 font-medium italic animate-fade-in">"{transcription}"</p>
              )}
              {aiResponse && (
                <div className="bg-indigo-50 p-6 rounded-3xl mt-4 border border-indigo-100 animate-fade-in max-w-md">
                   <p className="text-sm font-bold text-indigo-900 leading-relaxed">{aiResponse}</p>
                </div>
              )}
            </div>
            {!isConnecting && (
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Say "What should I put on a t-shirt?"</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceAssistant;
