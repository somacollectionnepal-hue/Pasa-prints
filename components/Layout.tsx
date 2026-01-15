
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  cartCount: number;
  user: User | null;
  onLogout: () => void;
  announcement?: string | null;
}

const Layout: React.FC<LayoutProps> = ({ children, cartCount, user, onLogout, announcement }) => {
  const location = useLocation();
  const [tickerIndex, setTickerIndex] = useState(0);

  const activities = [
    "Someone in London just ordered a 'Cyberpunk' Hoodie",
    "New AI design generated in Tokyo: 'Neon Samurai'",
    "5 items just passed quality inspection in Berlin",
    "Customer from New York saved a minimalist design",
    "Limited edition Eco-Tote now trending in Paris",
    "AI Designer 'Nexus' just updated the art model",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % activities.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activities.length]);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/catalog', label: 'Catalog' },
    { path: '/design', label: 'AI Studio' },
    { path: '/track', label: 'Track Order' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-gray-900 py-1.5 overflow-hidden border-b border-white/5 no-print">
        <div className="flex items-center justify-center space-x-4 animate-fade-in" key={tickerIndex}>
           <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
           <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">{activities[tickerIndex]}</span>
        </div>
      </div>
      
      {announcement && (
        <div className="bg-indigo-600 py-2 text-center text-white text-[10px] font-black uppercase tracking-widest animate-fade-in">
           {announcement}
        </div>
      )}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <i className="fas fa-print text-white text-xl"></i>
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">Passa <span className="text-indigo-600">prints</span></span>
            </Link>

            <nav className="hidden md:flex space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === link.path ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user && ['super_admin', 'order_manager', 'designer'].includes(user.role) && (
                <div className="flex space-x-6 border-l border-gray-200 pl-6 ml-4">
                   <Link to="/admin" className={`text-sm font-bold transition-colors ${location.pathname.startsWith('/admin') ? 'text-indigo-600' : 'text-indigo-500 hover:text-indigo-600'}`}>
                    <i className="fas fa-crown mr-1"></i> Admin Panel
                   </Link>
                </div>
              )}
            </nav>

            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                   <Link to="/account" className="flex items-center space-x-2 text-sm font-semibold text-gray-700 hover:text-indigo-600 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 border border-indigo-200 uppercase">
                      {user.name.charAt(0)}
                    </div>
                    <span className="hidden sm:inline">My Account</span>
                  </Link>
                  <button onClick={onLogout} className="text-gray-400 hover:text-red-500 text-sm" title="Logout">
                    <i className="fas fa-sign-out-alt"></i>
                  </button>
                </div>
              ) : (
                <Link to="/auth" className="text-sm font-bold text-gray-900 px-4 py-2 hover:bg-gray-100 rounded-xl transition-colors">
                  Login
                </Link>
              )}
              <div className="w-px h-6 bg-gray-200 mx-2"></div>
              <Link to="/cart" className="relative p-2 text-gray-500 hover:text-gray-900 transition-colors">
                <i className="fas fa-shopping-bag text-xl"></i>
                {cartCount > 0 && <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">{cartCount}</span>}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow">{children}</main>

      <footer className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-400">
           &copy; 2024 Passa prints POD Services. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Layout;
