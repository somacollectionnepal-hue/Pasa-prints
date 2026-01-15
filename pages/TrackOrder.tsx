
import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Order } from '../types';
import OrderStatusTracker from '../components/OrderStatusTracker';

interface TrackOrderProps {
  allOrders: Order[];
}

const TrackOrder: React.FC<TrackOrderProps> = ({ allOrders }) => {
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('id') || '');
  const [email, setEmail] = useState('');
  const [foundOrder, setFoundOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [liveLocation, setLiveLocation] = useState(20);

  // Auto-search if ID is in URL
  useEffect(() => {
    const idFromUrl = searchParams.get('id');
    if (idFromUrl) {
      const order = allOrders.find(o => o.id.toUpperCase() === idFromUrl.trim().toUpperCase());
      if (order) setFoundOrder(order);
    }
  }, [searchParams, allOrders]);

  useEffect(() => {
    if (foundOrder?.status === 'Shipped' || foundOrder?.status === 'Delivered') {
      const interval = setInterval(() => {
        setLiveLocation(prev => (prev < 90 ? prev + 0.1 : 90));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [foundOrder]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setError(null);
    setFoundOrder(null);

    setTimeout(() => {
      const order = allOrders.find(
        o => o.id.toUpperCase() === orderId.trim().toUpperCase() && 
             (email === '' || o.customerEmail.toLowerCase() === email.trim().toLowerCase())
      );

      if (order) setFoundOrder(order);
      else setError("Order not found. Please verify ID and Email.");
      setIsSearching(false);
    }, 800);
  };

  const currentSector = useMemo(() => {
    if (!foundOrder) return "";
    if (foundOrder.status === 'Delivered') return "Package Delivered";
    if (foundOrder.status === 'Shipped') return "Regional Hub Transit";
    if (foundOrder.status === 'Printing') return "Studio Production";
    return "Logistics Review";
  }, [foundOrder]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-24 min-h-screen">
      <div className="text-center mb-16">
        <h1 className="text-6xl font-black text-gray-900 mb-4 tracking-tighter">Live Journey</h1>
        <p className="text-gray-500 text-lg font-medium uppercase tracking-widest text-xs">Real-time fulfillment intelligence</p>
      </div>

      {!foundOrder ? (
        <div className="bg-white rounded-[3rem] p-10 md:p-14 shadow-xl border border-gray-100 max-w-2xl mx-auto">
          <form onSubmit={handleTrack} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Reference ID</label>
              <input
                type="text" required placeholder="ORD-XXXXX"
                value={orderId} onChange={(e) => setOrderId(e.target.value)}
                className="w-full px-6 py-5 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-indigo-600 transition-all outline-none font-black text-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Verification Email</label>
              <input
                type="email" required placeholder="you@domain.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-6 py-5 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-indigo-600 transition-all outline-none text-lg font-bold"
              />
            </div>
            <button
              type="submit" disabled={isSearching}
              className="w-full py-6 bg-gray-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-2xl flex items-center justify-center"
            >
              {isSearching ? <i className="fas fa-circle-notch fa-spin mr-3"></i> : <i className="fas fa-satellite-dish mr-4"></i>}
              Sync with Satellite
            </button>
          </form>
          {error && <p className="mt-8 text-rose-500 text-center font-black uppercase text-[10px] tracking-widest animate-fade-in">{error}</p>}
        </div>
      ) : (
        <div className="space-y-8 animate-fade-in">
          <div className="flex justify-between items-center px-4">
             <button onClick={() => setFoundOrder(null)} className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline"><i className="fas fa-arrow-left mr-2"></i> New Search</button>
             <div className="flex items-center space-x-3">
                <span className={`text-[10px] font-black uppercase flex items-center ${foundOrder.status === 'Delivered' ? 'text-emerald-500' : 'text-indigo-500'}`}>
                   <span className={`w-2 h-2 rounded-full mr-2 ${foundOrder.status === 'Delivered' ? 'bg-emerald-500' : 'bg-indigo-500 animate-pulse'}`}></span> 
                   Status: {foundOrder.status}
                </span>
             </div>
          </div>

          <div className="bg-white rounded-[4rem] p-10 md:p-16 shadow-2xl border border-gray-100 relative overflow-hidden">
             <div className="flex flex-col lg:flex-row justify-between items-start mb-16 gap-8">
                <div>
                   <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-2">Tracking Passport</p>
                   <h2 className="text-5xl font-black text-gray-900 tracking-tighter uppercase">{foundOrder.id}</h2>
                   <p className="text-gray-400 font-bold uppercase text-[10px] mt-2">Logistics Carrier: {foundOrder.carrier || 'Global Distribution'}</p>
                   {foundOrder.trackingNumber && <p className="text-[10px] font-black text-indigo-600 uppercase mt-1">Ref: {foundOrder.trackingNumber}</p>}
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Arrival Projection</p>
                   <p className="text-3xl font-black text-gray-900 uppercase">{foundOrder.estimatedDelivery || 'Calculating'}</p>
                </div>
             </div>

             <div className="mb-20">
                <OrderStatusTracker status={foundOrder.status === 'Action Required' ? 'Placed' : foundOrder.status} />
             </div>

             {(foundOrder.status === 'Shipped' || foundOrder.status === 'Delivered') && (
               <div className="mb-16 bg-gray-50 rounded-[3rem] p-12 border border-gray-100 relative h-64 overflow-hidden group">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5"></div>
                  <div className="absolute inset-0 flex items-center px-20">
                     <div className="w-full h-1 bg-gray-200 rounded-full relative">
                        <div 
                          className="absolute top-0 left-0 h-full bg-indigo-500 transition-all duration-1000 ease-out"
                          style={{ width: `${foundOrder.status === 'Delivered' ? 100 : liveLocation}%` }}
                        ></div>
                        <div 
                          className={`absolute -top-3 w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-1000 ease-out z-10 ${foundOrder.status === 'Delivered' ? 'bg-emerald-500' : 'bg-indigo-600 shadow-indigo-200'}`}
                          style={{ left: `${foundOrder.status === 'Delivered' ? 100 : liveLocation}%`, transform: 'translateX(-50%)' }}
                        >
                           <i className={`fas ${foundOrder.status === 'Delivered' ? 'fa-home' : 'fa-truck-fast'}`}></i>
                        </div>
                        <div className="absolute -top-12 left-0 text-[9px] font-black text-gray-400 uppercase tracking-widest">Passa Studio</div>
                        <div className="absolute -top-12 right-0 text-[9px] font-black text-indigo-600 uppercase tracking-widest">Delivery Point</div>
                     </div>
                  </div>
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center space-x-3 bg-white px-6 py-3 rounded-full shadow-lg border">
                     <span className={`w-2 h-2 rounded-full ${foundOrder.status === 'Delivered' ? 'bg-emerald-500' : 'bg-indigo-500 animate-ping'}`}></span>
                     <span className="text-[9px] font-black text-gray-900 uppercase tracking-widest">{currentSector}</span>
                  </div>
               </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                <div className="md:col-span-8 space-y-10">
                   <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-4">Logistics AI Memo</h3>
                   <div className="bg-indigo-900 rounded-[2.5rem] p-10 text-white relative group shadow-2xl overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-10"><i className="fas fa-robot text-8xl"></i></div>
                      <p className="text-xl font-medium leading-relaxed italic opacity-90 relative z-10">
                         {foundOrder.status === 'Delivered' ? 
                           "Destination Reached. Your custom AI creation has been verified as delivered. We hope it exceeds your expectations!" :
                           `Monitoring ${foundOrder.id}. Transit efficiency is at 98%. Current coordinates place your package in the ${currentSector}. Final scanning is projected for completion shortly.`
                         }
                      </p>
                      <div className="mt-8 flex items-center space-x-4 relative z-10">
                         <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center"><i className="fas fa-shield-check text-indigo-300"></i></div>
                         <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Passa Safe-Transit Encryption Enabled</p>
                      </div>
                   </div>
                </div>

                <div className="md:col-span-4 space-y-8">
                   <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-4">Checkpoints</h3>
                   <div className="space-y-6">
                      {foundOrder.history.slice().reverse().map((ev, i) => (
                        <div key={i} className="flex space-x-4 group animate-fade-in">
                           <div className={`w-1 rounded-full ${i === 0 ? 'bg-indigo-500 h-10' : 'bg-gray-100 h-8'}`}></div>
                           <div>
                              <p className="text-[11px] font-black text-gray-900 uppercase tracking-tight">{ev.status}</p>
                              <p className="text-[9px] text-gray-400 font-bold uppercase">{ev.timestamp}</p>
                           </div>
                        </div>
                      ))}
                      {foundOrder.status !== 'Delivered' && (
                        <div className="flex space-x-4 opacity-30">
                           <div className="w-1 rounded-full bg-gray-200 h-8"></div>
                           <div>
                              <p className="text-[11px] font-black text-gray-300 uppercase">Incoming Signal...</p>
                           </div>
                        </div>
                      )}
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackOrder;
