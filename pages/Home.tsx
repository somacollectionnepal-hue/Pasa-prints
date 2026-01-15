
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product, CMSContent } from '../types';
import ProductCard from '../components/ProductCard';

interface HomeProps {
  products: Product[];
  cms: CMSContent;
}

const Home: React.FC<HomeProps> = ({ products, cms }) => {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(cms.promoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-fade-in">
      <section className="relative pt-24 pb-40 overflow-hidden bg-white">
        {/* Dynamic Hero Background */}
        {cms.heroImageUrl && (
          <div className="absolute inset-0 z-0">
            <img 
              src={cms.heroImageUrl} 
              className="w-full h-full object-cover opacity-10 group-hover:scale-105 transition-transform duration-1000" 
              alt="Hero Backdrop" 
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/40 to-white"></div>
          </div>
        )}
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest mb-8">
            <i className="fas fa-sparkles"></i>
            <span>AI-Driven Print on Demand</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-gray-900 mb-8 tracking-tighter leading-none">
            {cms.heroTitle.split('. ').map((part, i, arr) => (
               <React.Fragment key={i}>
                  {part}{i < arr.length - 1 ? '.' : ''} <br/>
               </React.Fragment>
            ))}
          </h1>
          <p className="text-xl text-gray-500 mb-14 max-w-2xl mx-auto leading-relaxed font-medium">
            {cms.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link to="/design" className="w-full sm:w-auto px-12 py-6 bg-indigo-600 text-white text-lg font-black uppercase tracking-widest rounded-3xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-100 hover:-translate-y-1">
              AI Studio <i className="fas fa-wand-magic-sparkles ml-2"></i>
            </Link>
            <Link to="/catalog" className="w-full sm:w-auto px-12 py-6 bg-white text-gray-900 text-lg font-black uppercase tracking-widest rounded-3xl border-2 border-gray-100 hover:border-gray-300 transition-all hover:-translate-y-1">
              Browse All
            </Link>
          </div>
        </div>
      </section>

      {/* Sale Banner Section */}
      {cms.isPromoActive && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
          <div className="relative rounded-[4rem] overflow-hidden bg-indigo-600 py-20 px-8 md:px-20 flex flex-col lg:flex-row items-center justify-between text-white group shadow-2xl shadow-indigo-100">
            {cms.promoBannerUrl && (
              <div className="absolute inset-0 z-0">
                <img src={cms.promoBannerUrl} className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000" alt="Promo Background" />
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-900 via-indigo-900/40 to-transparent"></div>
              </div>
            )}
            
            <div className="relative z-10 text-center lg:text-left mb-12 lg:mb-0 max-w-2xl">
              <span className="inline-block bg-white/20 backdrop-blur-md px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-[0.3em] mb-6">Limited Flash Offer</span>
              <h2 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 leading-none">{cms.discountPercentage}% OFF <br/>EVERYTHING</h2>
              <p className="text-indigo-100 font-bold text-xl opacity-90">Design your unique creation and save big during our drop.</p>
            </div>

            <div className="relative z-10 bg-white/10 backdrop-blur-2xl border border-white/20 p-10 rounded-[3.5rem] flex flex-col items-center w-full lg:w-auto">
              <p className="text-[11px] font-black uppercase tracking-[0.3em] mb-6 opacity-70">Unlock with Code</p>
              <div className="flex items-center space-x-6 bg-white text-indigo-600 px-10 py-6 rounded-3xl font-mono text-3xl font-black shadow-2xl mb-6 group-hover:scale-105 transition-all">
                <span>{cms.promoCode}</span>
                <button onClick={copyCode} className="hover:text-indigo-900 transition-colors" title="Copy Code">
                  <i className={`fas ${copied ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
                </button>
              </div>
              <Link to="/catalog" className="text-white text-xs font-black uppercase tracking-[0.3em] hover:underline flex items-center">
                Shop the drop <i className="fas fa-arrow-right ml-2 text-[10px]"></i>
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="py-24 bg-gray-50/50 rounded-[5rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="flex justify-between items-end mb-16">
              <div>
                 <h2 className="text-5xl font-black text-gray-900 tracking-tight uppercase">Base Canvas</h2>
                 <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mt-3">Select a premium product and unleash your creativity.</p>
              </div>
              <Link to="/catalog" className="hidden sm:block text-[11px] font-black text-indigo-600 uppercase tracking-widest hover:underline">View All Collections &rarr;</Link>
           </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} cms={cms} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
