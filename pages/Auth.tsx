
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
}

type AuthMode = 'Login' | 'Register' | 'ResetRequest' | 'ResetComplete';

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<AuthMode>('Login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSocialLoading, setIsSocialLoading] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showGooglePopup, setShowGooglePopup] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (mode === 'ResetRequest') {
      setTimeout(() => {
        setMode('ResetComplete');
        setIsSubmitting(false);
      }, 1500);
      return;
    }

    if (mode === 'ResetComplete') {
      setTimeout(() => {
        setMode('Login');
        setIsSubmitting(false);
      }, 1000);
      return;
    }

    setTimeout(() => {
      const isAdmin = email.toLowerCase() === 'admin@passaprints.com';
      const mockUser: User = {
        id: isAdmin ? 'admin-1' : Math.random().toString(36).substr(2, 9),
        email: email,
        name: isAdmin ? 'System Admin' : (mode === 'Login' ? email.split('@')[0] : name),
        role: isAdmin ? 'super_admin' : 'user',
      };
      
      onLogin(mockUser);
      setIsSubmitting(false);
      navigate(isAdmin ? '/admin' : '/');
    }, 1000);
  };

  const handleSocialLoginStart = (provider: 'Google' | 'Apple') => {
    setIsSocialLoading(provider);
    if (provider === 'Google') {
      setShowGooglePopup(true);
    } else {
      setTimeout(() => completeSocialLogin(provider), 1200);
    }
  };

  const completeSocialLogin = (provider: string) => {
    const mockSocialUser: User = {
      id: `social-${Math.random().toString(36).substr(2, 9)}`,
      email: `user@${provider.toLowerCase()}.com`,
      name: `User ${provider}`,
      role: 'user',
    };
    onLogin(mockSocialUser);
    setIsSocialLoading(null);
    setShowGooglePopup(false);
    navigate('/');
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-20 bg-[#F8F9FC]">
      {showGooglePopup && (
        <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl animate-fade-in overflow-hidden">
             <div className="p-8 text-center">
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-12 h-12 mx-auto mb-6" />
                <h3 className="text-xl font-bold mb-2">Sign in with Google</h3>
                <p className="text-sm text-gray-500 mb-8">Choose an account to continue to Passa Prints Studio</p>
                <div className="space-y-3">
                   <button onClick={() => completeSocialLogin('Google')} className="w-full flex items-center p-3 border rounded-xl hover:bg-gray-50 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold mr-3">D</div>
                      <div className="text-left">
                        <p className="text-sm font-bold">Demo User</p>
                        <p className="text-xs text-gray-400">demo.user@gmail.com</p>
                      </div>
                   </button>
                   <button onClick={() => setShowGooglePopup(false)} className="w-full py-3 text-xs font-bold text-gray-400 uppercase tracking-widest">Cancel</button>
                </div>
             </div>
          </div>
        </div>
      )}

      <div className="max-w-lg w-full">
        <div className="bg-white rounded-[3.5rem] p-8 md:p-14 shadow-2xl shadow-indigo-100/50 border border-gray-100">
          
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-600 text-white rounded-[2rem] mb-8 shadow-2xl shadow-indigo-200">
              <i className={`fas ${mode === 'ResetRequest' || mode === 'ResetComplete' ? 'fa-key' : 'fa-fingerprint'} text-3xl`}></i>
            </div>
            <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tighter">
              {mode === 'Login' && 'Welcome Back'}
              {mode === 'Register' && 'Create Identity'}
              {mode === 'ResetRequest' && 'Recover Vault'}
              {mode === 'ResetComplete' && 'Check Inbox'}
            </h1>
            <p className="text-gray-400 font-medium text-sm">
              {mode === 'Login' && 'Access your custom vault and orders.'}
              {mode === 'Register' && 'Start your creative journey with Passa Prints.'}
              {mode === 'ResetRequest' && 'Enter your email to receive a recovery link.'}
              {mode === 'ResetComplete' && `A recovery link has been sent to ${email}.`}
            </p>
          </div>

          {mode === 'ResetComplete' ? (
            <div className="space-y-6">
               <button onClick={() => setMode('Login')} className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-widest text-xs">Back to Login</button>
               <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">Didn't receive it? <button onClick={() => setMode('ResetRequest')} className="text-indigo-600">Resend</button></p>
            </div>
          ) : (
            <>
              {(mode === 'Login' || mode === 'Register') && (
                <>
                  <div className="space-y-4 mb-10">
                    <button onClick={() => handleSocialLoginStart('Google')} disabled={!!isSocialLoading} className="w-full py-4 px-6 bg-white border-2 border-gray-100 rounded-2xl flex items-center justify-center space-x-4 hover:border-indigo-600 transition-all disabled:opacity-50">
                      {isSocialLoading === 'Google' ? <i className="fas fa-circle-notch fa-spin text-indigo-600"></i> : <><img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" /><span className="text-xs font-black uppercase tracking-widest text-gray-700">Continue with Google</span></>}
                    </button>
                    <button onClick={() => handleSocialLoginStart('Apple')} disabled={!!isSocialLoading} className="w-full py-4 px-6 bg-gray-900 border-2 border-gray-900 rounded-2xl flex items-center justify-center space-x-4 hover:bg-black transition-all disabled:opacity-50">
                      {isSocialLoading === 'Apple' ? <i className="fas fa-circle-notch fa-spin text-white"></i> : <><i className="fab fa-apple text-white text-xl"></i><span className="text-xs font-black uppercase tracking-widest text-white">Continue with Apple</span></>}
                    </button>
                  </div>
                  <div className="relative mb-10">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
                    <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.3em]"><span className="bg-white px-6 text-gray-300">Or use email</span></div>
                  </div>
                </>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {mode === 'Register' && (
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Full Name</label>
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white transition-all outline-none text-sm font-bold" placeholder="e.g. Alex Passa" />
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Email Address</label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white transition-all outline-none text-sm font-bold" placeholder="you@domain.com" />
                </div>
                {(mode === 'Login' || mode === 'Register') && (
                  <div>
                    <div className="flex justify-between items-center mb-3 ml-1">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Password</label>
                       {mode === 'Login' && <button type="button" onClick={() => setMode('ResetRequest')} className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Forgot?</button>}
                    </div>
                    <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white transition-all outline-none text-sm font-bold" placeholder="••••••••" />
                  </div>
                )}

                <button type="submit" disabled={isSubmitting} className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-100 mt-6">
                  {isSubmitting ? <i className="fas fa-circle-notch fa-spin"></i> : (
                    mode === 'Login' ? 'Identity Verified' : 
                    mode === 'Register' ? 'Confirm Registration' : 'Send Recovery Link'
                  )}
                </button>
              </form>
            </>
          )}

          <div className="mt-12 pt-10 border-t border-gray-50 text-center">
            {mode === 'ResetRequest' ? (
              <button onClick={() => setMode('Login')} className="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em] hover:text-indigo-600 transition-all">Nevermind, take me back</button>
            ) : mode === 'Login' ? (
              <button onClick={() => setMode('Register')} className="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em] hover:text-indigo-600 transition-all">New to the studio? Join Now</button>
            ) : (
              <button onClick={() => setMode('Login')} className="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em] hover:text-indigo-600 transition-all">Already an architect? Login Here</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
