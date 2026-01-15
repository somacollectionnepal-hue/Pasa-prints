import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Product, CMSContent } from '../types';
import { SIZES } from '../constants';

interface ProductCardProps {
  product: Product;
  cms?: CMSContent;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, cms }) => {
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  const isSale = cms?.isPromoActive;
  const salePrice = isSale ? (product.price * (1 - cms.discountPercentage / 100)).toFixed(2) : null;

  const avgRating = product.reviews.length > 0 
    ? (product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length).toFixed(1)
    : null;

  const productUrl = `${window.location.origin}/#/product/${product.id}`;

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(productUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setShowShare(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const availableSizes = product.sizes || SIZES;

  return (
    <div className={`group relative bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 flex flex-col h-full ${product.isOutOfStock ? 'opacity-80' : ''}`}>
      {/* Badges Overlay */}
      <div className="absolute top-5 left-5 z-20 flex flex-col space-y-2">
        {product.isOutOfStock ? (
          <span className="bg-rose-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-xl">
            Out of Stock
          </span>
        ) : (
          <span className="bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-xl">
            In Stock
          </span>
        )}
        {isSale && !product.isOutOfStock && (
          <span className="bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-xl">
            -{cms.discountPercentage}% OFF
          </span>
        )}
      </div>

      {/* Share Button */}
      <div className="absolute top-4 right-4 z-20" ref={shareRef}>
        <button 
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowShare(!showShare); }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
            showShare ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white/90 backdrop-blur text-gray-600 hover:bg-white hover:text-indigo-600 shadow-sm'
          }`}
        >
          <i className={`fas ${showShare ? 'fa-times' : 'fa-share-nodes'} text-sm`}></i>
        </button>

        {showShare && (
          <div className="absolute top-12 right-0 w-48 bg-white rounded-2xl shadow-2xl border border-gray-100 p-3 animate-fade-in origin-top-right z-30">
            <button
              onClick={handleCopy}
              className="w-full flex items-center space-x-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-colors text-left"
            >
              <i className={`fas ${copied ? 'fa-check text-emerald-500' : 'fa-link text-gray-400'} w-4 text-center text-xs`}></i>
              <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">{copied ? 'Link Copied!' : 'Copy Link'}</span>
            </button>
            <button
              onClick={() => window.open(`https://twitter.com/intent/tweet?text=Check out this ${product.name}!&url=${encodeURIComponent(productUrl)}`, '_blank')}
              className="w-full flex items-center space-x-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-colors text-left"
            >
              <i className="fab fa-twitter text-sky-500 w-4 text-center text-xs"></i>
              <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">Twitter</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Image Link */}
      <Link to={`/product/${product.id}`} className="block aspect-[4/5] bg-gray-50 overflow-hidden relative">
        <img
          src={product.baseImage}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${product.isOutOfStock ? 'grayscale' : ''}`}
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
      </Link>
      
      {/* Content Body */}
      <div className="p-8 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-4">
          <Link to={`/product/${product.id}`} className="font-black text-gray-900 hover:text-indigo-600 transition-colors text-lg uppercase tracking-tighter leading-tight flex-grow pr-4">
            {product.name}
          </Link>
          <div className="text-right">
            {isSale ? (
              <div className="flex flex-col items-end">
                <span className="text-indigo-600 font-black text-xl tracking-tight">${salePrice}</span>
                <span className="text-xs text-gray-300 line-through font-bold">${product.price}</span>
              </div>
            ) : (
              <span className="text-indigo-600 font-black text-xl tracking-tight">${product.price}</span>
            )}
          </div>
        </div>
        
        <p className="text-xs text-gray-400 line-clamp-2 mb-6 font-medium leading-relaxed">
           {product.description}
        </p>

        <div className="mt-auto space-y-6 pt-6 border-t border-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <div className="flex text-amber-400 text-[10px] space-x-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className={`fas fa-star ${Number(avgRating || 0) >= star ? '' : 'text-gray-100'}`}></i>
                ))}
              </div>
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] ml-2">
                {product.reviews.length > 0 ? avgRating : 'NEW'}
              </span>
            </div>
            <span className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.3em]">{product.category}</span>
          </div>

          <div className="flex flex-col space-y-3">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Available Sizes</p>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map(size => (
                <span key={size} className="text-[10px] font-black px-3 py-1 bg-gray-50 text-gray-500 rounded-lg border border-gray-100 uppercase transition-all hover:bg-white hover:border-indigo-200">
                  {size}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2">
            {product.isOutOfStock ? (
              <button disabled className="w-full py-5 bg-gray-100 text-gray-300 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest cursor-not-allowed border border-gray-200">
                Out of Stock
              </button>
            ) : (
              <Link
                to={`/design?productId=${product.id}`}
                className="block w-full text-center py-5 bg-gray-900 text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-gray-200"
              >
                Customize Product <i className="fas fa-magic ml-2"></i>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;