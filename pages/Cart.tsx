
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartItem, Order, User, CMSContent } from '../types';

interface CartProps {
  items: CartItem[];
  cms: CMSContent;
  onRemoveItem: (cartId: string) => void;
  onUpdateQuantity: (cartId: string, delta: number) => void;
  onPlaceOrder: (order: Order) => void;
  isAuthenticated: boolean;
  user: User | null;
}

const Cart: React.FC<CartProps> = ({ items, cms, onRemoveItem, onUpdateQuantity, onPlaceOrder, isAuthenticated, user }) => {
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<'NONE' | 'GLOBAL' | 'SPECIFIC'>('NONE');
  const [promoError, setPromoError] = useState('');

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  
  // LOGIC: GLOBAL DISCOUNT
  const globalDiscountRate = (cms.isPromoActive || appliedPromo === 'GLOBAL') 
    ? (cms.discountPercentage / 100) 
    : 0;

  // LOGIC: SPECIFIC PRODUCT DISCOUNT
  const specificDiscountRate = (appliedPromo === 'SPECIFIC' && cms.isSpecificPromoActive)
    ? ((cms.specificPromoDiscount || 0) / 100)
    : 0;

  const discountAmount = items.reduce((acc, item) => {
    let itemPriceTotal = item.product.price * item.quantity;
    let itemDiscount = 0;
    if (globalDiscountRate > 0) itemDiscount += itemPriceTotal * globalDiscountRate;
    if (specificDiscountRate > 0 && item.product.id === cms.specificProductId) {
      itemDiscount += itemPriceTotal * specificDiscountRate;
    }
    return acc + itemDiscount;
  }, 0);
  
  const shipping = items.length > 0 ? 5.99 : 0;
  const total = Math.max(0, subtotal - discountAmount + shipping);

  const handleApplyPromo = () => {
    const input = promoInput.trim().toUpperCase();
    setPromoError('');
    if (input === cms.promoCode?.toUpperCase()) {
      setAppliedPromo('GLOBAL');
      setPromoInput('');
    } else if (cms.isSpecificPromoActive && cms.specificPromoCode && input === cms.specificPromoCode.toUpperCase()) {
      const hasTargetProduct = items.some(i => i.product.id === cms.specificProductId);
      if (hasTargetProduct) {
        setAppliedPromo('SPECIFIC');
        setPromoInput('');
      } else {
        setPromoError(`This code only applies to the "${cms.specificProductId}" product.`);
      }
    } else {
      setPromoError('Invalid code. Please check for typos and try again.');
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo('NONE');
    setPromoError('');
  };

  const handleCheckout = () => {
    if (!isAuthenticated || !user) {
      navigate('/auth');
      return;
    }
    setIsCheckingOut(true);
    setTimeout(() => {
      const discountLabel = appliedPromo === 'SPECIFIC' 
        ? `Product Promo (${cms.specificPromoDiscount}%)` 
        : (globalDiscountRate > 0 ? `Global Discount (${cms.discountPercentage}%)` : undefined);

      const newOrder: Order = {
        id: `ORD-${Math.floor(Math.random() * 90000) + 10000}`,
        date: new Date().toISOString().split('T')[0],
        customerEmail: user.email,
        customerName: user.name,
        items: [...items],
        subtotal: subtotal,
        shipping: shipping,
        discountAmount: discountAmount,
        discountLabel: discountLabel,
        total: total,
        status: 'Placed',
        paymentStatus: 'Paid',
        trackingNumber: `TRACK-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        history: [{ status: 'Placed', timestamp: new Date().toLocaleString() }],
        notifications: []
      };
      onPlaceOrder(newOrder);
      setIsCheckingOut(false);
      navigate('/account');
    }, 2000);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8">
           <i className="fas fa-shopping-bag text-gray-300 text-4xl"></i>
        </div>
        <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>
        <p className="text-gray-500 mb-10">Seems like you haven't created any AI designs yet.</p>
        <Link to="/catalog" className="inline-flex items-center justify-center px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-colors shadow-lg">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-end mb-10">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">Your Cart</h1>
        <Link to="/catalog" className="text-xs font-black text-indigo-600 uppercase hover:underline">Continue Shopping</Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-6">
          {items.map((item) => {
            const isTargetedBySpecific = appliedPromo === 'SPECIFIC' && item.product.id === cms.specificProductId;
            const isTargetedByGlobal = cms.isPromoActive || appliedPromo === 'GLOBAL';
            return (
              <div key={item.cartId} className={`flex flex-col sm:flex-row bg-white rounded-[2.5rem] border p-8 shadow-sm transition-all hover:shadow-xl ${isTargetedBySpecific ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-gray-100'}`}>
                <div className="relative w-full sm:w-48 aspect-square bg-gray-50 rounded-3xl overflow-hidden mb-6 sm:mb-0 border border-gray-100 group">
                  <img src={item.product.baseImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt={item.product.name} />
                  {item.design && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4">
                      {item.design.imageUrl && (
                        <img src={item.design.imageUrl} className="object-contain" style={{ width: `${45 * (item.design.scale || 1)}%`, transform: `translate(${(item.design.position?.x || 50) - 50}%, ${(item.design.position?.y || 50) - 50}%)`, mixBlendMode: 'multiply' }} alt="Design Overlay" />
                      )}
                    </div>
                  )}
                </div>
                <div className="sm:ml-10 flex-grow flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{item.product.name}</h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {isTargetedByGlobal && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase rounded-lg border border-emerald-100">Sale Applied</span>}
                        {isTargetedBySpecific && <span className="px-2 py-0.5 bg-indigo-600 text-white text-[9px] font-black uppercase rounded-lg">Exclusive Promo Active</span>}
                      </div>
                    </div>
                    <button onClick={() => onRemoveItem(item.cartId)} className="text-gray-300 hover:text-rose-500 transition-colors p-2 text-xl"><i className="fas fa-trash-can"></i></button>
                  </div>
                  <div className="grid grid-cols-2 gap-6 mb-8 text-xs font-bold text-gray-500 uppercase tracking-widest">
                    <p>Color: <span className="text-gray-900">{item.selectedColor}</span></p>
                    {item.selectedSize && <p>Size: <span className="text-gray-900">{item.selectedSize}</span></p>}
                  </div>
                  <div className="mt-auto flex justify-between items-center">
                    <div className="flex items-center bg-gray-50 rounded-2xl px-3 py-1.5 border border-gray-100">
                      <button onClick={() => onUpdateQuantity(item.cartId, -1)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-indigo-600 disabled:opacity-20" disabled={item.quantity <= 1}><i className="fas fa-minus text-xs"></i></button>
                      <span className="w-12 text-center font-black text-gray-900 text-lg">{item.quantity}</span>
                      <button onClick={() => onUpdateQuantity(item.cartId, 1)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-indigo-600"><i className="fas fa-plus text-xs"></i></button>
                    </div>
                    <div className="text-right">
                       {(isTargetedByGlobal || isTargetedBySpecific) ? (
                         <>
                           <p className="text-sm text-gray-300 line-through font-black mb-1">${(item.product.price * item.quantity).toFixed(2)}</p>
                           <p className="text-2xl font-black text-indigo-600 tracking-tighter">
                             ${( (item.product.price * item.quantity) - ( (item.product.price * item.quantity) * ( (isTargetedByGlobal ? globalDiscountRate : 0) + (isTargetedBySpecific ? specificDiscountRate : 0) ) ) ).toFixed(2)}
                           </p>
                         </>
                       ) : (
                         <p className="text-2xl font-black text-gray-900 tracking-tighter">${(item.product.price * item.quantity).toFixed(2)}</p>
                       )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="lg:col-span-4">
          <div className="bg-white rounded-[3rem] border border-gray-100 p-10 shadow-sm sticky top-24">
            <h3 className="text-xl font-black mb-8 uppercase tracking-widest text-gray-900">Checkout</h3>
            <div className="mb-10 p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-3">Redeem Offer</label>
              {appliedPromo === 'NONE' ? (
                <div className="flex space-x-2">
                  <input type="text" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="ENTER CODE" className="flex-grow bg-white border-2 border-transparent focus:border-indigo-600 rounded-2xl px-5 py-3 text-xs font-black uppercase tracking-widest outline-none transition-all" />
                  <button onClick={handleApplyPromo} disabled={!promoInput.trim()} className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-all disabled:opacity-30">Apply</button>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-white p-4 rounded-2xl border-2 border-emerald-500 animate-fade-in">
                   <div className="flex items-center space-x-3 text-emerald-600">
                      <i className="fas fa-ticket text-lg"></i>
                      <span className="text-[10px] font-black uppercase">{appliedPromo === 'GLOBAL' ? 'Global Sale Active' : 'Product Promo Ready'}</span>
                   </div>
                   <button onClick={handleRemovePromo} className="text-rose-500 hover:text-rose-700 p-2"><i className="fas fa-times-circle"></i></button>
                </div>
              )}
              {promoError && <p className="text-[9px] text-rose-500 font-black mt-3 uppercase tracking-widest leading-relaxed">{promoError}</p>}
            </div>
            <div className="space-y-5 mb-10 pb-10 border-b border-gray-50">
              <div className="flex justify-between text-gray-400 font-bold uppercase text-[11px] tracking-widest">
                <span>Subtotal</span>
                <span className="text-gray-900">${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-rose-500 font-black uppercase text-[11px] tracking-widest">
                  <span>Bundled Savings</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-400 font-bold uppercase text-[11px] tracking-widest">
                <span>Shipping</span>
                <span className="text-gray-900">${shipping.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex justify-between items-end mb-10">
               <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Total Amount</span>
               <span className="text-4xl font-black text-indigo-600 tracking-tighter">${total.toFixed(2)}</span>
            </div>
            <button onClick={handleCheckout} disabled={isCheckingOut} className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-100 disabled:opacity-50 flex items-center justify-center">
              {isCheckingOut ? <><i className="fas fa-circle-notch fa-spin mr-3"></i>Verifying...</> : <>{isAuthenticated ? 'Place Order' : 'Login to Finalize'} <i className="fas fa-shield-check ml-3"></i></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
