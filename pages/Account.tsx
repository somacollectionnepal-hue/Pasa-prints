
import React, { useState } from 'react';
import { Order, User, OrderStatus, Design, CartItem, NotificationRecord } from '../types';
import OrderStatusTracker from '../components/OrderStatusTracker';
import { useNavigate, Link } from 'react-router-dom';

const statusColors: Record<OrderStatus, string> = {
  Placed: 'bg-blue-100 text-blue-700',
  Reviewing: 'bg-amber-100 text-amber-700',
  Processing: 'bg-indigo-100 text-indigo-700',
  Printing: 'bg-purple-100 text-purple-700',
  Shipped: 'bg-orange-100 text-orange-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700',
  'Action Required': 'bg-rose-100 text-rose-700',
};

interface AccountProps {
  user: User;
  orders: Order[];
  onAddToCart: (item: CartItem) => void;
  onUpdateUser: (updatedUser: User) => void;
}

const Account: React.FC<AccountProps> = ({ user, orders, onAddToCart, onUpdateUser }) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'vault' | 'profile'>('orders');
  const [detailTab, setDetailTab] = useState<'items' | 'notifications'>('items');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const navigate = useNavigate();

  // Profile Edit States
  const [editName, setEditName] = useState(user.name);
  const [editPhone, setEditPhone] = useState(user.phone || '');
  const [editAddress, setEditAddress] = useState(user.address || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  // Password Edit States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setTimeout(() => {
      onUpdateUser({
        ...user,
        name: editName,
        phone: editPhone,
        address: editAddress
      });
      setIsUpdatingProfile(false);
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 3000);
    }, 1000);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setIsUpdatingPassword(true);
    setTimeout(() => {
      setIsUpdatingPassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      alert("Password updated successfully!");
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
      {invoiceOrder && (
        <div className="fixed inset-0 z-[200] bg-gray-900/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto no-print cursor-pointer" onClick={() => setInvoiceOrder(null)}>
          <div className="max-w-4xl w-full cursor-default" onClick={e => e.stopPropagation()}>
            <div className="bg-white p-12 md:p-16 rounded-[2.5rem] shadow-2xl text-gray-900">
               <div className="flex justify-between items-start mb-10 border-b pb-8">
                  <h2 className="text-3xl font-black uppercase tracking-tight">Tax Invoice</h2>
                  <div className="text-right">
                     <p className="text-[10px] font-black uppercase text-gray-400">Order ID</p>
                     <p className="font-bold">{invoiceOrder.id}</p>
                  </div>
               </div>
               <div className="space-y-4 mb-10">
                  <p className="font-black text-gray-400 text-[10px] uppercase tracking-widest">Manifest Items</p>
                  {invoiceOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between border-b border-gray-50 py-3">
                       <span className="text-sm font-bold text-gray-700">{item.product.name} ({item.selectedSize}) x {item.quantity}</span>
                       <span className="text-sm font-black">${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
               </div>
               <div className="flex justify-between items-center bg-gray-50 p-6 rounded-3xl">
                  <span className="text-sm font-black uppercase">Grand Total</span>
                  <span className="text-2xl font-black text-indigo-600">${invoiceOrder.total.toFixed(2)}</span>
               </div>
               <button onClick={() => setInvoiceOrder(null)} className="mt-10 w-full py-5 bg-gray-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-black transition-all">Close Terminal</button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 no-print">
        <div>
          <h1 className="text-5xl font-black text-gray-900 mb-2 tracking-tighter">My Studio</h1>
          <p className="text-gray-500 font-medium">Identity: <span className="text-indigo-600 font-bold">{user.name}</span></p>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-[1.5rem] border border-gray-200">
          {[
            { id: 'orders', icon: 'fa-receipt', label: 'Orders' },
            { id: 'vault', icon: 'fa-box-open', label: 'Vault' },
            { id: 'profile', icon: 'fa-user-gear', label: 'Profile' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center ${activeTab === tab.id ? 'bg-white shadow-xl text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <i className={`fas ${tab.icon} mr-3 text-xs`}></i>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-fade-in no-print">
          <div className="lg:col-span-4 space-y-4">
            {orders.length > 0 ? orders.map(order => (
              <div key={order.id} onClick={() => { setSelectedOrder(order); setDetailTab('items'); }} className={`p-8 rounded-[2.5rem] border transition-all cursor-pointer group ${selectedOrder?.id === order.id ? 'border-indigo-600 bg-white shadow-2xl ring-4 ring-indigo-50 translate-x-2' : 'border-gray-100 bg-white hover:border-indigo-200'}`}>
                <div className="flex justify-between items-start mb-4"><h3 className="font-black text-gray-900 text-lg group-hover:text-indigo-600 transition-colors">{order.id}</h3><span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${statusColors[order.status]}`}>{order.status}</span></div>
                <div className="flex justify-between items-end"><div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{order.date} • {order.items.length} Items</div><p className="text-xl font-black text-indigo-600">${order.total.toFixed(2)}</p></div>
              </div>
            )) : (
              <div className="p-20 text-center border-4 border-dashed rounded-[3rem] border-gray-100">
                <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No orders yet</p>
                <Link to="/catalog" className="text-indigo-600 font-black text-[10px] uppercase mt-4 block hover:underline">Start Designing &rarr;</Link>
              </div>
            )}
          </div>
          <div className="lg:col-span-8">
            {selectedOrder ? (
              <div className="bg-white rounded-[3.5rem] border border-gray-100 shadow-2xl p-10 md:p-14 animate-fade-in sticky top-24">
                <div className="flex flex-col md:flex-row justify-between mb-8 pb-8 border-b border-gray-50 gap-6">
                  <div>
                    <h4 className="text-3xl font-black mb-1 tracking-tighter uppercase">{selectedOrder.id}</h4>
                    <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Est. Arrival: {selectedOrder.estimatedDelivery || 'Calculating...'}</p>
                    {selectedOrder.trackingNumber && <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Logistics: {selectedOrder.carrier} • {selectedOrder.trackingNumber}</p>}
                  </div>
                  <div className="flex gap-3 h-fit">
                    <button onClick={() => setInvoiceOrder(selectedOrder)} className="px-6 py-3 bg-gray-50 text-gray-900 border border-gray-100 rounded-2xl text-[10px] font-black uppercase hover:bg-white transition-all">Receipt <i className="fas fa-file-invoice ml-2"></i></button>
                    {selectedOrder.status === 'Shipped' && <Link to={`/track?id=${selectedOrder.id}`} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase hover:bg-indigo-700 transition-all shadow-lg">Live Map</Link>}
                  </div>
                </div>
                
                <OrderStatusTracker status={selectedOrder.status === 'Action Required' ? 'Placed' : selectedOrder.status} />
                
                <div className="flex border-b border-gray-50 mb-8">
                   <button onClick={() => setDetailTab('items')} className={`px-6 py-4 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${detailTab === 'items' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400'}`}>Shipment Contents</button>
                   <button onClick={() => setDetailTab('notifications')} className={`px-6 py-4 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${detailTab === 'notifications' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400'}`}>
                      Alert History 
                      {selectedOrder.notifications.length > 0 && <span className="ml-2 bg-indigo-600 text-white px-1.5 py-0.5 rounded-md text-[8px]">{selectedOrder.notifications.length}</span>}
                   </button>
                </div>

                {detailTab === 'items' ? (
                  <div className="space-y-4">
                    {selectedOrder.items.map((item, i) => (
                      <div key={i} className="flex items-center space-x-6 p-5 bg-gray-50 rounded-[2rem] border border-gray-100 group">
                         <div className="w-20 h-20 rounded-2xl overflow-hidden border border-white shadow-sm bg-white shrink-0">
                           <img src={item.product.baseImage} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                         </div>
                         <div className="flex-grow">
                           <p className="text-sm font-black uppercase tracking-tight">{item.product.name}</p>
                           <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.selectedColor} • {item.selectedSize} • Qty {item.quantity}</p>
                         </div>
                         <p className="text-sm font-black text-indigo-600">${(item.product.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedOrder.notifications.length > 0 ? [...selectedOrder.notifications].reverse().map(notif => (
                      <div key={notif.id} className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                         <div className="flex justify-between items-start mb-3">
                           <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{notif.type} Confirmation</p>
                           <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{notif.timestamp}</p>
                         </div>
                         <p className="text-xs font-black text-gray-900 mb-1">{notif.subject}</p>
                         <p className="text-[11px] text-gray-500 font-medium leading-relaxed">{notif.content}</p>
                      </div>
                    )) : (
                      <div className="py-20 text-center text-gray-300 font-black uppercase text-[10px] tracking-widest">No alerts logged for this shipment.</div>
                    )}
                  </div>
                )}
              </div>
            ) : <div className="h-full flex flex-col items-center justify-center bg-gray-50 border-4 border-dashed border-gray-100 rounded-[3.5rem] p-12 min-h-[500px]"><p className="text-gray-300 font-black uppercase tracking-[0.3em] text-sm text-center">Select an active order entry</p></div>}
          </div>
        </div>
      )}

      {activeTab === 'vault' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 animate-fade-in no-print">
           {user.savedDesigns?.length ? user.savedDesigns.map(design => (
             <div key={design.id} className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group shadow-sm hover:shadow-2xl transition-all">
                <div className="aspect-square p-10 bg-gray-50 relative">{design.imageUrl && <img src={design.imageUrl} className="w-full h-full object-contain mix-blend-multiply" />}</div>
                <div className="p-6 flex justify-between items-center bg-white"><p className="text-[10px] font-black text-gray-300 uppercase truncate">{design.prompt || 'Custom'}</p><Link to={`/catalog`} className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-black text-[10px] uppercase hover:bg-indigo-600 hover:text-white transition-all">Apply</Link></div>
             </div>
           )) : <p className="col-span-4 text-center py-40 text-gray-300 font-black uppercase tracking-[0.3em]">Your Design Vault is Empty</p>}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-fade-in">
           <div className="lg:col-span-7 space-y-8">
              <div className="bg-white rounded-[3.5rem] p-10 md:p-14 border shadow-sm space-y-10">
                 <div className="flex items-center space-x-6 border-b pb-10">
                    <div className="w-20 h-20 rounded-3xl bg-indigo-600 flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-indigo-200">
                       {user.name.charAt(0)}
                    </div>
                    <div>
                       <h2 className="text-2xl font-black tracking-tight uppercase">Identity Hub</h2>
                       <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Public profile and contact details</p>
                    </div>
                 </div>
                 
                 <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                          <input value={editName} onChange={e => setEditName(e.target.value)} className="w-full p-5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold" />
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email (Read-only)</label>
                          <input value={user.email} disabled className="w-full p-5 bg-gray-100 border border-gray-100 rounded-2xl font-bold text-gray-400 cursor-not-allowed" />
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                          <input value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+1 (555) 000-0000" className="w-full p-5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold" />
                       </div>
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Shipping Address</label>
                       <textarea value={editAddress} onChange={e => setEditAddress(e.target.value)} placeholder="Full street address, city, and zip..." className="w-full h-32 p-5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold resize-none" />
                    </div>
                    
                    <button type="submit" disabled={isUpdatingProfile} className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-indigo-700 transition-all disabled:opacity-50">
                       {isUpdatingProfile ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : null}
                       {isUpdatingProfile ? 'Syncing Changes...' : 'Save Studio Profile'}
                    </button>
                    {updateSuccess && <p className="text-center text-emerald-500 text-[10px] font-black uppercase animate-fade-in"><i className="fas fa-check-circle mr-2"></i> Changes Persisted Successfully</p>}
                 </form>
              </div>
           </div>

           <div className="lg:col-span-5">
              <div className="bg-gray-900 rounded-[3.5rem] p-10 md:p-14 text-white shadow-2xl space-y-10">
                 <h3 className="text-xl font-black uppercase tracking-tight flex items-center">
                    <i className="fas fa-shield-halved text-indigo-400 mr-4"></i>
                    Security Protocol
                 </h3>
                 <p className="text-xs text-indigo-200/50 font-medium leading-relaxed">Ensure your custom vault is protected by updating your security credentials regularly.</p>
                 
                 <form onSubmit={handleUpdatePassword} className="space-y-6">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-indigo-300 uppercase tracking-widest ml-1">Current Password</label>
                       <input type="password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold" />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-indigo-300 uppercase tracking-widest ml-1">New Security Phrase</label>
                       <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold" />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-indigo-300 uppercase tracking-widest ml-1">Confirm Phrase</label>
                       <input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold" />
                    </div>
                    {passwordError && <p className="text-rose-500 text-[9px] font-black uppercase tracking-widest">{passwordError}</p>}
                    <button type="submit" disabled={isUpdatingPassword} className="w-full py-6 bg-white text-gray-900 rounded-3xl font-black uppercase tracking-widest text-xs hover:bg-indigo-50 transition-all disabled:opacity-50">
                       {isUpdatingPassword ? 'Verifying...' : 'Update Security Phrase'}
                    </button>
                 </form>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Account;
