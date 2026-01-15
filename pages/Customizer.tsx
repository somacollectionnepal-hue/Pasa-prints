
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { DESIGN_STYLES, SIZES } from '../constants';
import { Product, Design, CartItem, User, TextOverlay } from '../types';
import { generateDesignImage, refinePrompt } from '../services/geminiService';
import VoiceAssistant from '../components/VoiceAssistant';

interface CustomizerProps {
  products: Product[];
  user: User | null;
  onAddToCart: (item: CartItem) => void;
  onSaveDesign: (design: Design) => void;
}

const Customizer: React.FC<CustomizerProps> = ({ products, user, onAddToCart, onSaveDesign }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const productId = searchParams.get('productId');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedStyle, setSelectedStyle] = useState(DESIGN_STYLES[0].id);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [design, setDesign] = useState<Design | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'ai' | 'upload' | 'text'>('ai');
  const [isOutOfRange, setIsOutOfRange] = useState(false);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);

  useEffect(() => {
    const selectedProduct = products.find(p => p.id === productId) || products[0];
    setProduct(selectedProduct);
    setSelectedColor(selectedProduct.colors[0]);
    if (selectedProduct.sizes && selectedProduct.sizes.length > 0) {
      setSelectedSize(selectedProduct.sizes[0]);
    } else {
      setSelectedSize('M');
    }

    if (selectedProduct.isOutOfStock) {
      setError("Note: This product base is currently out of stock. You can design it, but you cannot add it to your bag.");
    } else {
      setError(null);
    }
  }, [productId, products]);

  const calculateDPI = (scale: number): Design['dpiStatus'] => {
    if (scale < 0.6) return 'Excellent';
    if (scale < 1.1) return 'Good';
    return 'Poor';
  };

  const checkBounds = useCallback((d: Design | null, p: Product | null): boolean => {
    if (!d || !p?.printArea) return false;
    const { left, top, width, height } = p.printArea;
    
    if (d.type === 'AI' || d.type === 'Upload') {
      const imgWidth = 45 * d.scale; 
      const halfW = imgWidth / 2;
      const halfH = imgWidth / 2; 
      
      const outX = (d.position.x - halfW < left) || (d.position.x + halfW > left + width);
      const outY = (d.position.y - halfH < top) || (d.position.y + halfH > top + height);
      return outX || outY;
    }
    
    if (d.textOverlay) {
      const textX = d.textOverlay.position.x;
      const textY = d.textOverlay.position.y;
      
      const outX = (textX < left) || (textX > left + width);
      const outY = (textY < top) || (textY > top + height);
      return outX || outY;
    }

    return false;
  }, []);

  useEffect(() => {
    setIsOutOfRange(checkBounds(design, product));
  }, [design, product, checkBounds]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setDesign({
          id: `up-${Date.now()}`,
          imageUrl,
          scale: 0.5,
          position: { x: 50, y: 50 },
          dpiStatus: 'Excellent',
          type: 'Upload'
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const styleObj = DESIGN_STYLES.find(s => s.id === selectedStyle);
      const enhancedPrompt = await refinePrompt(prompt);
      const imageUrl = await generateDesignImage(enhancedPrompt, styleObj?.prompt);
      if (imageUrl) {
        setDesign({
          id: `ai-${Date.now()}`,
          imageUrl,
          prompt: enhancedPrompt,
          scale: 0.8,
          position: { x: 50, y: 50 },
          dpiStatus: calculateDPI(0.8),
          type: 'AI'
        });
      } else {
        setError("Generation timed out. Please try again.");
      }
    } catch (err) {
      setError("An error occurred during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  const updateDesign = (updates: Partial<Design>) => {
    if (!design) {
      if (updates.textOverlay) {
        setDesign({
          id: `txt-${Date.now()}`,
          scale: 1,
          position: { x: 50, y: 50 },
          type: 'TextOnly',
          ...updates
        });
      }
      return;
    }
    const newDesign = { ...design, ...updates };
    if (updates.scale !== undefined) {
      newDesign.dpiStatus = calculateDPI(updates.scale);
    }
    setDesign(newDesign);
  };

  const updateTextOverlay = (updates: Partial<TextOverlay>) => {
    const baseText: TextOverlay = design?.textOverlay || {
      content: 'YOUR TEXT HERE',
      color: '#000000',
      font: 'Inter',
      fontSize: 24,
      position: { x: 50, y: 70 }
    };
    updateDesign({ textOverlay: { ...baseText, ...updates } });
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (product.isOutOfStock) {
      alert("This item is out of stock and cannot be added to the bag.");
      return;
    }
    if (isOutOfRange) {
      alert("Design Out of Bounds: Please ensure your artwork is within the dashed 'Safe Zone' before adding to cart.");
      return;
    }
    const cartItem: CartItem = {
      cartId: Math.random().toString(36).substr(2, 9),
      product,
      selectedColor,
      selectedSize,
      design: design || undefined,
      quantity: 1
    };
    onAddToCart(cartItem);
    navigate('/cart');
  };

  const fonts = [
    { name: 'Modern', value: 'Inter' },
    { name: 'Elegant', value: 'Serif' },
    { name: 'Coding', value: 'Mono' },
    { name: 'Script', value: 'Cursive' }
  ];

  if (!product) return <div className="p-20 text-center font-bold text-gray-400 uppercase tracking-widest">Loading Studio...</div>;

  const availableSizes = product.sizes && product.sizes.length > 0 ? product.sizes : SIZES;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <VoiceAssistant 
        isActive={showVoiceAssistant} 
        onClose={() => setShowVoiceAssistant(false)} 
        onSuggestPrompt={(p) => { setPrompt(p); setShowVoiceAssistant(false); }}
      />
      
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-96 order-2 lg:order-1 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold mb-6 flex items-center">
              <i className="fas fa-tshirt text-indigo-600 mr-2"></i> Product Options
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Choose Color</label>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      title={color}
                      className={`w-8 h-8 rounded-full border-2 transition-all transform hover:scale-110 ${selectedColor === color ? 'border-indigo-600 ring-2 ring-indigo-100' : 'border-gray-100'}`}
                      style={{ backgroundColor: color.toLowerCase().replace(' ', '') }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Select Size</label>
                <div className="grid grid-cols-5 gap-2">
                  {availableSizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 text-xs font-black rounded-lg transition-all border ${selectedSize === size ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-gray-400 border-gray-100 hover:border-indigo-200 hover:text-indigo-600'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-xl font-bold flex items-center">
                 <i className="fas fa-magic text-indigo-600 mr-2"></i> Design Studio
               </h2>
               <button 
                 onClick={() => setShowVoiceAssistant(true)}
                 className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                 title="AI Voice Assistant"
               >
                 <i className="fas fa-microphone"></i>
               </button>
            </div>
            
            <div className="flex border-b border-gray-100 mb-6">
              {(['ai', 'upload', 'text'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="space-y-6">
              {activeTab === 'ai' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Design Prompt</label>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g. A futuristic robot playing guitar"
                      className="w-full h-24 p-4 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-indigo-600 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Art Style</label>
                    <div className="grid grid-cols-2 gap-2">
                      {DESIGN_STYLES.map(style => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedStyle(style.id)}
                          className={`flex items-center space-x-2 p-3 rounded-xl border transition-all ${selectedStyle === style.id ? 'bg-indigo-50 border-indigo-600 text-indigo-600' : 'bg-white border-gray-100 text-gray-500 hover:border-indigo-200'}`}
                        >
                          <i className={`fas ${style.icon} text-xs`}></i>
                          <span className="text-[10px] font-bold uppercase">{style.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                    className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-100 disabled:opacity-50"
                  >
                    {isGenerating ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-wand-magic-sparkles mr-2"></i>}
                    {isGenerating ? 'Generating...' : 'Generate Art'}
                  </button>
                  {error && <p className="text-rose-500 text-[10px] font-black uppercase text-center mt-2">{error}</p>}
                </div>
              )}

              {activeTab === 'upload' && (
                <div className="space-y-4">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 rounded-3xl p-10 text-center cursor-pointer hover:border-indigo-600 transition-colors bg-gray-50"
                  >
                    <i className="fas fa-cloud-upload-alt text-3xl text-gray-300 mb-4"></i>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Click to upload image</p>
                    <p className="text-[10px] text-gray-400 mt-2">PNG or JPEG (max 10MB)</p>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                  </div>
                </div>
              )}

              {activeTab === 'text' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Text Content</label>
                    <input
                      type="text"
                      value={design?.textOverlay?.content || ''}
                      onChange={(e) => updateTextOverlay({ content: e.target.value })}
                      placeholder="ENTER TEXT HERE"
                      className="w-full p-4 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-indigo-600 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Font Style</label>
                    <div className="grid grid-cols-2 gap-2">
                      {fonts.map(f => (
                        <button
                          key={f.value}
                          onClick={() => updateTextOverlay({ font: f.value as any })}
                          className={`p-3 rounded-xl border transition-all ${design?.textOverlay?.font === f.value ? 'bg-indigo-50 border-indigo-600 text-indigo-600' : 'bg-white border-gray-100 text-gray-500'}`}
                        >
                          <span className="text-[10px] font-bold uppercase">{f.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Text Color</label>
                    <input 
                      type="color" 
                      value={design?.textOverlay?.color || '#000000'}
                      onChange={(e) => updateTextOverlay({ color: e.target.value })}
                      className="w-full h-10 rounded-xl cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {design && (
                <div className="pt-6 border-t border-gray-100 space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Adjust Scale</label>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${design.dpiStatus === 'Excellent' ? 'bg-emerald-100 text-emerald-600' : design.dpiStatus === 'Good' ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'}`}>
                      {design.dpiStatus} Quality
                    </span>
                  </div>
                  <input
                    type="range" min="0.2" max="2" step="0.1"
                    value={design.scale}
                    onChange={(e) => updateDesign({ scale: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-grow order-1 lg:order-2">
          <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm p-12 lg:p-20 relative overflow-hidden group">
            <div className="absolute top-8 left-8 flex space-x-2 z-10">
              <span className="bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-lg">Live Preview</span>
              {isOutOfRange && (
                <span className="bg-rose-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-lg animate-pulse">
                  <i className="fas fa-exclamation-triangle mr-1"></i> Out of Bounds
                </span>
              )}
              {product.isOutOfStock && (
                <span className="bg-rose-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-lg">
                  <i className="fas fa-box mr-1"></i> Out of Stock
                </span>
              )}
            </div>

            <div className="relative aspect-square max-w-2xl mx-auto">
              <img src={product.baseImage} className={`w-full h-full object-contain ${product.isOutOfStock ? 'grayscale opacity-50' : ''}`} alt="Mockup Base" />
              
              {product.printArea && (
                <div 
                  className={`absolute border-2 border-dashed transition-colors pointer-events-none ${isOutOfRange ? 'border-rose-500 bg-rose-500/5' : 'border-indigo-200 bg-indigo-50/5'}`}
                  style={{
                    top: `${product.printArea.top}%`,
                    left: `${product.printArea.left}%`,
                    width: `${product.printArea.width}%`,
                    height: `${product.printArea.height}%`
                  }}
                />
              )}

              {design && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  {design.imageUrl && (
                    <img
                      src={design.imageUrl}
                      className="object-contain transition-transform duration-300"
                      style={{ 
                        width: `${45 * design.scale}%`,
                        transform: `translate(${(design.position.x - 50)}%, ${(design.position.y - 50)}%)`,
                        mixBlendMode: 'multiply',
                        filter: 'contrast(1.05) brightness(0.95)'
                      }}
                    />
                  )}
                  {design.textOverlay && (
                    <div 
                      className="absolute text-center whitespace-pre-wrap select-none"
                      style={{
                        left: `${design.textOverlay.position.x}%`,
                        top: `${design.textOverlay.position.y}%`,
                        transform: 'translate(-50%, -50%)',
                        color: design.textOverlay.color,
                        fontSize: `${design.textOverlay.fontSize * 0.8}px`,
                        fontFamily: design.textOverlay.font === 'Cursive' ? 'cursive' : design.textOverlay.font === 'Mono' ? 'monospace' : design.textOverlay.font === 'Serif' ? 'serif' : 'Inter, sans-serif',
                        fontWeight: 900,
                        maxWidth: '80%',
                        lineHeight: 1
                      }}
                    >
                      {design.textOverlay.content}
                    </div>
                  )}
                </div>
              )}
            </div>

            {design && (
              <div className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-12 p-8 bg-gray-50 rounded-3xl border border-gray-100">
                <div className="space-y-4 w-full sm:w-48">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block text-center">Horizontal Offset</label>
                  <input
                    type="range" min="0" max="100"
                    value={design.type === 'TextOnly' ? design.textOverlay?.position.x : design.position.x}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (design.type === 'TextOnly') updateTextOverlay({ position: { ...design.textOverlay!.position, x: val } });
                      else updateDesign({ position: { ...design.position, x: val } });
                    }}
                    className="w-full h-1.5 bg-white rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
                <div className="space-y-4 w-full sm:w-48">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block text-center">Vertical Offset</label>
                  <input
                    type="range" min="0" max="100"
                    value={design.type === 'TextOnly' ? design.textOverlay?.position.y : design.position.y}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (design.type === 'TextOnly') updateTextOverlay({ position: { ...design.textOverlay!.position, y: val } });
                      else updateDesign({ position: { ...design.position, y: val } });
                    }}
                    className="w-full h-1.5 bg-white rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex gap-4">
             <button
               onClick={handleAddToCart}
               disabled={product.isOutOfStock}
               className={`flex-grow py-6 rounded-[2rem] font-black text-xl transition-all shadow-2xl flex items-center justify-center group ${product.isOutOfStock ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'}`}
             >
               {product.isOutOfStock ? 'Item Out of Stock' : <>Add to Bag <i className="fas fa-shopping-bag ml-3 text-lg group-hover:scale-110 transition-transform"></i></>}
             </button>
             {user && design && (
               <button
                 onClick={() => { onSaveDesign(design); alert("Design saved to your vault!"); }}
                 className="px-10 py-6 bg-white text-gray-900 rounded-[2rem] border-2 border-gray-100 font-black text-xl hover:border-indigo-600 transition-all flex items-center justify-center"
               >
                 <i className="far fa-heart"></i>
               </button>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Customizer;
