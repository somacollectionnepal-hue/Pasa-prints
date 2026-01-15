import React, { useState, useRef, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Product, Review, CMSContent } from '../types';
import { SIZES } from '../constants';

interface ProductDetailProps {
  products: Product[];
  cms: CMSContent;
  onAddReview: (productId: string, review: Review) => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ products, cms, onAddReview }) => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const product = products.find(p => p.id === productId);

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setShowShare(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <h2 className="text-3xl font-black uppercase tracking-tighter mb-6">Product Not Found</h2>
        <Link to="/catalog" className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest inline-block shadow-xl shadow-indigo-100">Return to Catalog</Link>
      </div>
    );
  }

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const review: Review = {
      id: Math.random().toString(36).substr(2, 9),
      userName: 'Verified Buyer',
      rating: newRating,
      comment: newComment,
      date: new Date().toISOString().split('T')[0]
    };

    onAddReview(product.id, review);
    setNewComment('');
    setNewRating(5);
  };

  const productUrl = `${window.location.origin}/#/product/${product.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(productUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const avgRating = product.reviews.length > 0 
    ? (product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length).toFixed(1)
    : '5.0';

  const isSale = cms.isPromoActive;
  const salePrice = isSale && product ? (product.price * (1 - cms.discountPercentage / 100)).toFixed(2) : null;
  const availableSizes = product.sizes || SIZES;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in">
      {/* Navigation Map */}
      <nav className="flex mb-16 text-[11px] font-black uppercase tracking-[0.3em] text-gray-400">
        <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
        <span className="mx-5 opacity-20">/</span>
        <Link to="/catalog" className="hover:text-indigo-600 transition-colors">Catalog</Link>
        <span className="mx-5 opacity-20">/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 mb-32">
        {/* Visual Showcase */}
        <div className="bg-white rounded-[4rem] overflow-hidden border border-gray-100 shadow-2xl p-12 lg:p-24 relative group">
           {product.isOutOfStock ? (
             <div className="absolute top-12 left-12 z-20">
               <span className="bg-rose-600 text-white text-[11px] font-black uppercase tracking-widest px-8 py-4 rounded-3xl shadow-2xl">Currently Sold Out</span>
             </div>
           ) : isSale && (
             <div className="absolute top-12 left-12 z-20">
                <span className="bg-emerald-500 text-white text-[11px] font-black uppercase tracking-widest px-8 py-4 rounded-3xl shadow-2xl">Sale: {cms.discountPercentage}% OFF</span>
             </div>
           )}
           <img 
             src={product.baseImage} 
             alt={product.name} 
             className={`w-full h-full object-contain transition-all duration-1000 ease-out group-hover:scale-110 ${product.isOutOfStock ? 'grayscale opacity-30' : ''}`}
           />
        </div>

        {/* Narrative & Interaction */}
        <div className="flex flex-col justify-center">
          <div className="mb-12">
            <div className="flex items-center space-x-4 mb-4">
              <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${product.isOutOfStock ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                {product.isOutOfStock ? 'Out of Stock' : 'Stock Availability: Ready to Ship'}
              </span>
              <span className="text-gray-200">|</span>
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{product.category}</span>
            </div>
            <h1 className="text-7xl font-black text-gray-900 mb-8 tracking-tighter leading-none uppercase">{product.name}</h1>
            <div className="flex items-center space-x-8">
              <div className="flex text-amber-400 space-x-1 text-lg">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className={`fas fa-star ${Number(avgRating) >= star ? '' : 'text-gray-200'}`}></i>
                ))}
              </div>
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest border-l border-gray-100 pl-8">
                Verified: {avgRating} Rating ({product.reviews.length} Feedbacks)
              </span>
            </div>
          </div>

          <div className="mb-14 flex items-baseline space-x-8">
            {isSale ? (
              <>
                <p className="text-6xl font-black text-rose-600 tracking-tight">${salePrice}</p>
                <p className="text-3xl font-bold text-gray-200 line-through tracking-tight">${product.price}</p>
              </>
            ) : (
              <p className="text-6xl font-black text-indigo-600 tracking-tight">${product.price}</p>
            )}
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">Tax Included</span>
          </div>
          
          <div className="space-y-6 mb-14">
            <h4 className="text-[11px] font-black text-gray-900 uppercase tracking-widest border-b border-gray-50 pb-4">Product Description</h4>
            <p className="text-xl text-gray-500 font-medium leading-relaxed max-w-xl">
              {product.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-12 mb-14">
            <div>
              <span className="text-[11px] font-black text-gray-900 uppercase tracking-widest block mb-6">Available Tones</span>
              <div className="flex flex-wrap gap-4">
                {product.colors.map(c => (
                  <div 
                    key={c}
                    className="w-12 h-12 rounded-full border-4 border-white shadow-xl ring-1 ring-gray-100 transition-transform hover:scale-110 cursor-pointer"
                    style={{ backgroundColor: c.toLowerCase().replace(' ', '') }}
                    title={c}
                  />
                ))}
              </div>
            </div>
            <div>
              <span className="text-[11px] font-black text-gray-900 uppercase tracking-widest block mb-6">Size Catalog</span>
              <div className="flex flex-wrap gap-3">
                {availableSizes.map(s => (
                  <span key={s} className="px-5 py-3 bg-gray-50 border border-gray-200 text-gray-900 text-xs font-black rounded-2xl uppercase tracking-widest transition-all hover:bg-white hover:border-indigo-600 cursor-default">{s}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-6">
            {product.isOutOfStock ? (
              <button disabled className="flex-grow py-7 bg-gray-100 text-gray-400 rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-sm cursor-not-allowed border border-gray-200">
                Waitlist Only <i className="fas fa-clock ml-3"></i>
              </button>
            ) : (
              <Link
                to={`/design?productId=${product.id}`}
                className="flex-grow py-7 bg-indigo-600 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-sm text-center hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-100 hover:-translate-y-1"
              >
                Customize Product <i className="fas fa-magic ml-3"></i>
              </Link>
            )}
            
            <div className="relative" ref={shareRef}>
              <button 
                onClick={() => setShowShare(!showShare)}
                className={`px-10 py-7 border-2 rounded-[2.5rem] font-black transition-all flex items-center justify-center h-full ${
                  showShare ? 'bg-indigo-50 border-indigo-600 text-indigo-600' : 'bg-white border-gray-100 text-gray-900 hover:border-indigo-600 hover:-translate-y-1'
                }`}
              >
                <i className={`fas ${showShare ? 'fa-times' : 'fa-share-nodes'} text-xl`}></i>
              </button>
              {showShare && (
                <div className="absolute bottom-full mb-8 right-0 w-64 bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 p-5 animate-fade-in z-50">
                   <button onClick={handleCopy} className="w-full text-left px-5 py-4 text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 rounded-2xl transition-colors mb-2">
                      <i className={`fas ${copied ? 'fa-check text-emerald-500' : 'fa-link mr-3'}`}></i> {copied ? 'Copied' : 'Copy URL'}
                   </button>
                   <button onClick={() => window.open(`https://twitter.com/intent/tweet?text=Check out this ${product.name}!&url=${encodeURIComponent(productUrl)}`, '_blank')} className="w-full text-left px-5 py-4 text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 rounded-2xl transition-colors">
                      <i className="fab fa-twitter mr-3 text-sky-500"></i> Twitter
                   </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Social Proof & Feedback */}
      <div className="border-t border-gray-100 pt-24">
         <div className="mb-20">
            <h2 className="text-5xl font-black text-gray-900 uppercase tracking-tighter">Community Feedback</h2>
            <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-xs mt-3">Verified reviews from custom design creators</p>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
            <div className="lg:col-span-4">
               <div className="bg-gray-900 rounded-[4rem] p-12 text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                     <i className="fas fa-quote-right text-9xl"></i>
                  </div>
                  <h3 className="text-2xl font-black mb-10 uppercase tracking-tight">Post Your Experience</h3>
                  <form onSubmit={handleReviewSubmit} className="space-y-10 relative z-10">
                     <div>
                        <span className="block text-[11px] font-black uppercase tracking-widest mb-6 opacity-50">Score Selection</span>
                        <div className="flex space-x-3 text-3xl">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setNewRating(star)}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              className="focus:outline-none transition-transform hover:scale-125"
                            >
                              <i className={`fas fa-star ${(hoverRating || newRating) >= star ? 'text-amber-400' : 'text-white/10'}`}></i>
                            </button>
                          ))}
                        </div>
                     </div>
                     <div className="space-y-4">
                        <span className="block text-[11px] font-black uppercase tracking-widest opacity-50">Your Commentary</span>
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Tell us about the print quality and fit..."
                          className="w-full bg-white/5 border border-white/10 rounded-[2.5rem] p-8 text-sm placeholder:text-white/20 focus:ring-2 focus:ring-indigo-500 outline-none h-48 resize-none transition-all"
                          required
                        />
                     </div>
                     <button type="submit" className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20">
                        Submit Log
                     </button>
                  </form>
               </div>
            </div>

            <div className="lg:col-span-8 space-y-10">
               {product.reviews.map(review => (
                 <div key={review.id} className="bg-white p-12 rounded-[4rem] border border-gray-100 shadow-sm group hover:shadow-xl transition-all duration-500">
                    <div className="flex justify-between items-start mb-8">
                       <div className="flex items-center space-x-6">
                          <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-xl shadow-inner">
                             {review.userName.charAt(0)}
                          </div>
                          <div>
                             <h4 className="font-black text-gray-900 uppercase text-lg tracking-tight">{review.userName}</h4>
                             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{review.date}</p>
                          </div>
                       </div>
                       <div className="flex text-amber-400 text-sm space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <i key={star} className={`fas fa-star ${review.rating >= star ? '' : 'text-gray-200'}`}></i>
                          ))}
                       </div>
                    </div>
                    <p className="text-gray-500 leading-relaxed font-medium text-xl italic pl-2 border-l-4 border-indigo-50">"{review.comment}"</p>
                 </div>
               ))}
               {product.reviews.length === 0 && (
                 <div className="text-center py-32 bg-gray-50 rounded-[4rem] border-4 border-dashed border-gray-100">
                    <i className="far fa-comments text-5xl text-gray-200 mb-6"></i>
                    <p className="text-gray-400 font-bold uppercase tracking-[0.3em] text-sm">No design feedback logged yet.</p>
                 </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
};

export default ProductDetail;