
import React, { useState, useEffect, useMemo } from 'react';
import { Order, OrderStatus, Product, User, CMSContent, UserRole } from '../types';
import DesignDesk from './DesignDesk';
import { SIZES } from '../constants';

interface AdminProps {
  orders: Order[];
  products: Product[];
  users: User[];
  cms: CMSContent;
  currentUser: User;
  onUpdateStatus: (orderId: string, status: OrderStatus, note?: string, tracking?: string, carrier?: string) => void;
  onUpdateProducts: (products: Product[]) => void;
  onUpdateUsers: (users: User[]) => void;
  onApproveOrder: (orderId: string) => void;
  onUpdateCMS: (cms: CMSContent) => void;
}

type AdminModule = 'Dashboard' | 'DesignDesk' | 'Orders' | 'Products' | 'Customers' | 'CMS' | 'Reports';

const Admin: React.FC<AdminProps> = ({ 
  orders, products, users, cms, currentUser,
  onUpdateStatus, onUpdateProducts, onUpdateUsers, onApproveOrder, onUpdateCMS 
}) => {
  const [activeModule, setActiveModule] = useState<AdminModule>('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Staging States
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [localCMS, setLocalCMS] = useState<CMSContent>(cms);

  useEffect(() => { setLocalCMS(cms); }, [cms]);

  // Logistics Form States
  const [logisticsStatus, setLogisticsStatus] = useState<OrderStatus>('Processing');
  const [trackingId, setTrackingId] = useState('');
  const [carrier, setCarrier] = useState('');

  // Dashboard Metrics
  const metrics = useMemo(() => {
    const totalSales = orders.reduce((acc, o) => acc + (o.total || 0), 0);
    const pendingOrders = orders.filter(o => o.status === 'Placed' || o.status === 'Reviewing').length;
    const failedDesigns = orders.filter(o => o.status === 'Action Required').length;
    return { totalSales, pendingOrders, failedDesigns };
  }, [orders]);

  // --- ACTIONS ---

  const handleExport = (type: string) => {
    const count = type === 'Sales' ? orders.length : type === 'Customers' ? users.length : products.length;
    alert(`Success: ${type} export generated with ${count} records. Download ready.`);
  };

  const applyLogisticsUpdate = () => {
    if (selectedOrderId) {
      onUpdateStatus(selectedOrderId, logisticsStatus, 'Manual logistics override', trackingId, carrier);
      setSelectedOrderId(null);
    }
  };

  const handleToggleVisibility = (productId: string) => {
    const updated = products.map(p => p.id === productId ? { ...p, isActive: !p.isActive } : p);
    onUpdateProducts(updated);
  };

  const handleToggleStock = (productId: string) => {
    const updated = products.map(p => p.id === productId ? { ...p, isOutOfStock: !p.isOutOfStock } : p);
    onUpdateProducts(updated);
  };

  const saveProductMetadata = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const updated = products.map(p => p.id === editingProduct.id ? editingProduct : p);
    onUpdateProducts(updated);
    setEditingProduct(null);
    alert("Product metadata synced successfully.");
  };

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm("Are you sure you want to delete this product? This cannot be undone.")) {
      const updated = products.filter(p => p.id !== productId);
      onUpdateProducts(updated);
    }
  };

  // Fixed: Argument of type 'EventTarget & Element' is not assignable to parameter of type 'HTMLFormElement'.
  const handleCreateProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: formData.get('name') as string,
      price: parseFloat(formData.get('price') as string),
      category: formData.get('category') as any,
      description: formData.get('description') as string,
      baseImage: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=800',
      colors: ['White', 'Black'],
      sizes: ['S', 'M', 'L', 'XL'],
      reviews: [],
      isActive: true,
      isOutOfStock: false,
      printArea: { width: 40, height: 40, top: 20, left: 30 }
    };
    onUpdateProducts([newProduct, ...products]);
    setIsAddingProduct(false);
    alert("New product asset created.");
  };

  const updateProductSizes = (size: string) => {
    if (!editingProduct) return;
    const current = editingProduct.sizes || [];
    const updatedSizes = current.includes(size) 
      ? current.filter(s => s !== size)
      : [...current, size];
    setEditingProduct({ ...editingProduct, sizes: updatedSizes });
  };

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    const updated = users.map(u => u.id === userId ? { ...u, role: newRole } : u);
    onUpdateUsers(updated);
    alert(`User updated to role: ${newRole.toUpperCase()}`);
  };

  const handlePublishMarketing = () => {
    onUpdateCMS(localCMS);
    alert("Campaign assets published to storefront.");
  };

  // --- FILTERS ---
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#F8F9FC]">
      {/* Side Navigation */}
      <aside className="w-full lg:w-72 bg-gray-900 text-white p-6 flex flex-col no-print border-r border-gray-800 shrink-0">
        <div className="flex items-center space-x-3 mb-12 px-2">
          <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20"><i className="fas fa-print text-white text-lg"></i></div>
          <span className="font-black uppercase tracking-tighter text-lg">Passa<span className="text-indigo-500">Admin</span></span>
        </div>
        <nav className="space-y-1.5 flex-grow">
          {[
            { id: 'Dashboard', icon: 'fa-chart-line' },
            { id: 'DesignDesk', icon: 'fa-pen-nib', label: 'Design Desk' },
            { id: 'Orders', icon: 'fa-truck-fast', label: 'Logistics' },
            { id: 'Products', icon: 'fa-box-open', label: 'Products' },
            { id: 'Customers', icon: 'fa-users', label: 'Customers' },
            { id: 'CMS', icon: 'fa-bullhorn', label: 'Marketing' },
            { id: 'Reports', icon: 'fa-file-contract', label: 'Intelligence' }
          ].map(m => (
            <button
              key={m.id}
              onClick={() => { setActiveModule(m.id as AdminModule); setSearchQuery(''); }}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-xs font-black transition-all ${activeModule === m.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              <div className="flex items-center space-x-3"><i className={`fas ${m.icon} w-5`}></i><span>{m.label || m.id}</span></div>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-grow p-8 lg:p-12 overflow-y-auto h-screen">
        {activeModule === 'Dashboard' && (
          <div className="animate-fade-in space-y-10">
            <header>
              <h2 className="text-4xl font-black text-gray-900 tracking-tight">Executive Dashboard</h2>
              <p className="text-gray-500 font-medium">Business health and real-time operations overview.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-10 rounded-[2.5rem] border shadow-sm">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Gross Revenue</p>
                <p className="text-4xl font-black text-indigo-600">${metrics.totalSales.toLocaleString()}</p>
                <div className="mt-4 flex items-center text-emerald-500 text-[10px] font-bold">
                  <i className="fas fa-arrow-up mr-1"></i> 12% vs last month
                </div>
              </div>
              <div className="bg-white p-10 rounded-[2.5rem] border shadow-sm">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Active Queue</p>
                <p className="text-4xl font-black text-gray-900">{metrics.pendingOrders}</p>
                <div className="mt-4 flex items-center text-amber-500 text-[10px] font-bold">
                  <i className="fas fa-clock mr-1"></i> Priority required
                </div>
              </div>
              <div className="bg-white p-10 rounded-[2.5rem] border shadow-sm">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Design Failures</p>
                <p className="text-4xl font-black text-rose-500">{metrics.failedDesigns}</p>
                <div className="mt-4 flex items-center text-rose-500 text-[10px] font-bold">
                  <i className="fas fa-exclamation-triangle mr-1"></i> Needs intervention
                </div>
              </div>
            </div>

            <div className="bg-gray-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 opacity-10"><i className="fas fa-shield-halved text-9xl"></i></div>
               <h3 className="text-2xl font-black uppercase mb-4 tracking-tight">System Status: Optimal</h3>
               <p className="text-indigo-200/60 max-w-lg mb-8 italic">AI Design engines are running at peak efficiency. No bottlenecks detected in the print pipeline.</p>
               <button onClick={() => handleExport('System')} className="bg-indigo-600 hover:bg-indigo-700 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Download Audit Trail</button>
            </div>
          </div>
        )}

        {activeModule === 'Products' && (
          <div className="animate-fade-in space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
               <div>
                  <h2 className="text-4xl font-black text-gray-900 tracking-tight">Product Catalog</h2>
                  <p className="text-gray-500 font-medium">Control inventory levels, descriptions, and storefront visibility.</p>
               </div>
               <div className="flex gap-4 w-full md:w-auto">
                 <button onClick={() => setIsAddingProduct(true)} className="px-6 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest whitespace-nowrap shadow-lg">Add New Asset</button>
                 <input 
                    type="text" 
                    placeholder="Search by name..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="bg-white border p-4 rounded-2xl w-full md:w-72 text-sm outline-none shadow-sm focus:ring-2 focus:ring-indigo-600"
                 />
               </div>
            </header>

            <div className="bg-white rounded-[3.5rem] border shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-[10px] font-black uppercase text-gray-400">
                  <tr>
                    <th className="px-10 py-6">Identity</th>
                    <th className="px-10 py-6">Price</th>
                    <th className="px-10 py-6">Inventory</th>
                    <th className="px-10 py-6">Visibility</th>
                    <th className="px-10 py-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredProducts.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-all">
                      <td className="px-10 py-6 flex items-center space-x-4">
                        <img src={p.baseImage} className="w-12 h-12 rounded-xl object-cover border" />
                        <div>
                          <p className="font-bold text-gray-900">{p.name}</p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-widest">{p.category}</p>
                        </div>
                      </td>
                      <td className="px-10 py-6 font-black text-indigo-600">${p.price}</td>
                      <td className="px-10 py-6">
                        <button 
                          onClick={() => handleToggleStock(p.id)}
                          className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all ${!p.isOutOfStock ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}
                        >
                          {!p.isOutOfStock ? 'In Stock' : 'Out of Stock'}
                        </button>
                      </td>
                      <td className="px-10 py-6">
                        <button 
                          onClick={() => handleToggleVisibility(p.id)}
                          className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all ${p.isActive ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-100 text-gray-400'}`}
                        >
                          {p.isActive ? 'Active' : 'Hidden'}
                        </button>
                      </td>
                      <td className="px-10 py-6 text-right space-x-4">
                        <button onClick={() => setEditingProduct(p)} className="text-[10px] font-black uppercase text-indigo-600 hover:underline">Edit</button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="text-[10px] font-black uppercase text-rose-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Create Product Modal */}
            {isAddingProduct && (
              <div className="fixed inset-0 z-[200] bg-gray-900/60 backdrop-blur-md flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-2xl rounded-[4rem] p-12 shadow-3xl animate-fade-in relative">
                  <button onClick={() => setIsAddingProduct(false)} className="absolute top-10 right-10 text-gray-300 hover:text-gray-900"><i className="fas fa-times-circle text-3xl"></i></button>
                  <h3 className="text-3xl font-black uppercase tracking-tight mb-8">Deploy New Asset</h3>
                  <form onSubmit={handleCreateProduct} className="space-y-6">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Name</label>
                      <input name="name" required className="w-full p-4 bg-gray-50 border rounded-2xl font-bold" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Price ($)</label>
                        <input name="price" type="number" step="0.01" required className="w-full p-4 bg-gray-50 border rounded-2xl font-bold" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Category</label>
                        <select name="category" className="w-full p-4 bg-gray-50 border rounded-2xl font-bold">
                          <option>Apparel</option>
                          <option>Home</option>
                          <option>Accessories</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Description</label>
                      <textarea name="description" required className="w-full h-32 p-4 bg-gray-50 border rounded-2xl font-bold resize-none" />
                    </div>
                    <button type="submit" className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl">Launch Asset</button>
                  </form>
                </div>
              </div>
            )}

            {/* Product Edit Modal */}
            {editingProduct && (
              <div className="fixed inset-0 z-[200] bg-gray-900/60 backdrop-blur-md flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-4xl rounded-[4rem] p-12 shadow-3xl animate-fade-in relative overflow-y-auto max-h-[90vh]">
                  <button onClick={() => setEditingProduct(null)} className="absolute top-10 right-10 text-gray-300 hover:text-gray-900 transition-colors">
                    <i className="fas fa-times-circle text-3xl"></i>
                  </button>
                  <h3 className="text-3xl font-black uppercase tracking-tight mb-8">Metadata Terminal: {editingProduct.name}</h3>
                  
                  <form onSubmit={saveProductMetadata} className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Internal Title</label>
                        <input 
                          value={editingProduct.name} 
                          onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                          className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-bold"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Base Cost ($)</label>
                            <input 
                              type="number" step="0.01"
                              value={editingProduct.price} 
                              onChange={e => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})}
                              className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-black text-indigo-600"
                            />
                         </div>
                         <div>
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Category</label>
                            <select 
                              value={editingProduct.category}
                              onChange={e => setEditingProduct({...editingProduct, category: e.target.value as any})}
                              className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-bold"
                            >
                               <option value="Apparel">Apparel</option>
                               <option value="Home">Home</option>
                               <option value="Accessories">Accessories</option>
                            </select>
                         </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Marketplace Description</label>
                        <textarea 
                          value={editingProduct.description} 
                          onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                          className="w-full h-40 p-5 bg-gray-50 rounded-2xl border outline-none text-sm font-medium resize-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-8">
                       <div>
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-4">Size Grid Availability</label>
                          <div className="flex flex-wrap gap-2">
                             {['S', 'M', 'L', 'XL', '2XL', 'One Size', 'Standard'].map(s => (
                               <button 
                                 key={s} type="button"
                                 onClick={() => updateProductSizes(s)}
                                 className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border transition-all ${editingProduct.sizes?.includes(s) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-100 text-gray-400'}`}
                               >
                                 {s}
                               </button>
                             ))}
                          </div>
                       </div>

                       <div className="grid grid-cols-2 gap-4">
                          <div className={`p-6 rounded-[2rem] border transition-all ${editingProduct.isActive ? 'bg-indigo-50 border-indigo-100' : 'bg-gray-50 border-gray-100'}`}>
                             <p className="text-[9px] font-black text-gray-400 uppercase mb-3">Public Listing</p>
                             <button 
                                type="button"
                                onClick={() => setEditingProduct({...editingProduct, isActive: !editingProduct.isActive})}
                                className={`w-full py-3 rounded-xl text-[10px] font-black uppercase ${editingProduct.isActive ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}
                             >
                                {editingProduct.isActive ? 'Visible' : 'Hidden'}
                             </button>
                          </div>
                          <div className={`p-6 rounded-[2rem] border transition-all ${!editingProduct.isOutOfStock ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                             <p className="text-[9px] font-black text-gray-400 uppercase mb-3">Inventory State</p>
                             <button 
                                type="button"
                                onClick={() => setEditingProduct({...editingProduct, isOutOfStock: !editingProduct.isOutOfStock})}
                                className={`w-full py-3 rounded-xl text-[10px] font-black uppercase ${!editingProduct.isOutOfStock ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}
                             >
                                {!editingProduct.isOutOfStock ? 'In Stock' : 'Out of Stock'}
                             </button>
                          </div>
                       </div>

                       <button type="submit" className="w-full py-6 bg-gray-900 text-white rounded-3xl font-black uppercase tracking-[0.2em] text-xs shadow-2xl hover:bg-black transition-all">Save Catalog Record</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {activeModule === 'Customers' && (
           <div className="animate-fade-in space-y-8">
              <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                 <div>
                    <h2 className="text-4xl font-black text-gray-900 tracking-tight">Customer Intelligence</h2>
                    <p className="text-gray-500 font-medium">Manage user identities and platform permissions.</p>
                 </div>
                 <input 
                    type="text" 
                    placeholder="Search by name or email..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="bg-white border p-4 rounded-2xl w-full md:w-72 text-sm outline-none shadow-sm focus:ring-2 focus:ring-indigo-600"
                 />
              </header>

              <div className="bg-white rounded-[3.5rem] border shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-[10px] font-black uppercase text-gray-400">
                    <tr><th className="px-10 py-6">Customer</th><th className="px-10 py-6">Role</th><th className="px-10 py-6">Total Spend</th><th className="px-10 py-6 text-right">Access Control</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredUsers.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50/50 transition-all">
                        <td className="px-10 py-6">
                           <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center font-black text-indigo-600">{u.name.charAt(0)}</div>
                              <div>
                                 <p className="font-bold text-gray-900">{u.name}</p>
                                 <p className="text-[10px] text-gray-400 font-medium">{u.email}</p>
                              </div>
                           </div>
                        </td>
                        <td className="px-10 py-6">
                           <span className="bg-gray-100 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest text-gray-500">{u.role}</span>
                        </td>
                        <td className="px-10 py-6 font-black text-indigo-600">${u.totalSpent?.toLocaleString() || '0.00'}</td>
                        <td className="px-10 py-6 text-right">
                           <select 
                             className="bg-gray-50 border-none p-2 rounded-xl text-[10px] font-black uppercase outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
                             value={u.role}
                             onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                           >
                              <option value="user">User</option>
                              <option value="designer">Designer</option>
                              <option value="support">Support</option>
                              <option value="order_manager">Manager</option>
                              <option value="super_admin">Super Admin</option>
                           </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
           </div>
        )}

        {activeModule === 'CMS' && (
           <div className="animate-fade-in space-y-10">
              <header className="flex justify-between items-end">
                 <div>
                    <h2 className="text-4xl font-black text-gray-900 tracking-tight">Marketing Studio</h2>
                    <p className="text-gray-500 font-medium">Global storefront appearance and campaign controls.</p>
                 </div>
                 <button onClick={handlePublishMarketing} className="px-10 py-5 bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-indigo-700 transition-all">Commit to Live Store</button>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                 <div className="lg:col-span-7 space-y-8">
                    <div className="bg-white p-12 rounded-[3.5rem] border shadow-sm space-y-10">
                       <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest border-b pb-6">Brand Voice Sandbox</h3>
                       <div className="space-y-6">
                          <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Primary Hero Title</label>
                            <input 
                              value={localCMS.heroTitle} 
                              onChange={e => setLocalCMS({...localCMS, heroTitle: e.target.value})}
                              className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-bold text-gray-900"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Active Announcement</label>
                            <div className="flex gap-4">
                              <input 
                                value={localCMS.announcement} 
                                onChange={e => setLocalCMS({...localCMS, announcement: e.target.value})}
                                className="flex-grow p-4 bg-gray-50 rounded-2xl border outline-none font-bold"
                              />
                              <button 
                                onClick={() => setLocalCMS({...localCMS, isAnnouncementActive: !localCMS.isAnnouncementActive})}
                                className={`px-6 py-4 rounded-2xl font-black uppercase text-[10px] border transition-all ${localCMS.isAnnouncementActive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}
                              >
                                {localCMS.isAnnouncementActive ? 'ON' : 'OFF'}
                              </button>
                            </div>
                          </div>
                       </div>
                    </div>

                    <div className="bg-white p-12 rounded-[3.5rem] border shadow-sm space-y-10">
                       <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest border-b pb-6">Flash Campaign Engine</h3>
                       <div className="grid grid-cols-2 gap-6">
                          <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Global Promo Code</label>
                            <input 
                              value={localCMS.promoCode} 
                              onChange={e => setLocalCMS({...localCMS, promoCode: e.target.value.toUpperCase()})}
                              className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-black text-indigo-600"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Global Discount (%)</label>
                            <input 
                              type="number"
                              value={localCMS.discountPercentage} 
                              onChange={e => setLocalCMS({...localCMS, discountPercentage: parseInt(e.target.value)})}
                              className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-black"
                            />
                          </div>
                       </div>
                       <button 
                        onClick={() => setLocalCMS({...localCMS, isPromoActive: !localCMS.isPromoActive})}
                        className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl transition-all ${localCMS.isPromoActive ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'}`}
                       >
                         {localCMS.isPromoActive ? 'Deactivate Active Campaign' : 'Launch Global Campaign'}
                       </button>
                    </div>
                 </div>

                 <div className="lg:col-span-5">
                    <div className="bg-gray-900 rounded-[3.5rem] p-12 text-white shadow-3xl sticky top-12 overflow-hidden relative">
                       <div className="absolute top-0 right-0 p-8 opacity-5"><i className="fas fa-eye text-9xl"></i></div>
                       <h4 className="text-xl font-black uppercase mb-8 flex items-center"><i className="fas fa-satellite-dish mr-4 text-indigo-400"></i> Storefront Preview</h4>
                       <div className="p-10 bg-white/5 rounded-[3rem] border border-white/10 space-y-6">
                          {localCMS.isAnnouncementActive && <div className="bg-indigo-600 text-[8px] p-2 text-center rounded-lg font-black uppercase tracking-widest">{localCMS.announcement}</div>}
                          <h5 className="text-3xl font-black tracking-tighter leading-none uppercase">{localCMS.heroTitle}</h5>
                          <div className="pt-6 mt-6 border-t border-white/5">
                             <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-2">Conversion Signal</p>
                             <div className="flex justify-between items-center bg-white/10 p-5 rounded-2xl border border-white/5">
                                <span className="text-lg font-black text-indigo-400">{localCMS.promoCode}</span>
                                <span className="text-xs font-bold text-white">-{localCMS.discountPercentage}%</span>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        )}

        {activeModule === 'Reports' && (
           <div className="animate-fade-in space-y-12">
              <header>
                 <h2 className="text-4xl font-black text-gray-900 tracking-tight">Financial Intelligence</h2>
                 <p className="text-gray-500 font-medium">Comprehensive audit trails and revenue reconciliation.</p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                 <div className="bg-white p-12 rounded-[3.5rem] border shadow-sm">
                    <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-10">Revenue Velocity (Daily)</h3>
                    <div className="flex items-end space-x-2 h-48">
                       {[30, 70, 45, 90, 60, 100, 80].map((h, i) => (
                         <div key={i} className="flex-grow bg-indigo-500/20 hover:bg-indigo-600 rounded-t-xl transition-all cursor-help relative group" style={{ height: `${h}%` }}>
                            <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-3 py-1.5 rounded-xl text-[9px] font-black opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                               Volume: ${Math.floor(metrics.totalSales / 7 * (i+1))}
                            </div>
                         </div>
                       ))}
                    </div>
                    <div className="flex justify-between mt-6 text-[10px] font-black text-gray-300 uppercase">
                       <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                    </div>
                 </div>

                 <div className="bg-white p-12 rounded-[3.5rem] border shadow-sm space-y-10">
                    <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Operational Health</h3>
                    <div className="space-y-6">
                       <div>
                          <div className="flex justify-between mb-2">
                             <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Logistics Precision</span>
                             <span className="text-[10px] font-black text-indigo-600">98.4%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-50 rounded-full overflow-hidden border">
                             <div className="w-[98.4%] h-full bg-indigo-600"></div>
                          </div>
                       </div>
                       <div>
                          <div className="flex justify-between mb-2">
                             <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Print Fidelity</span>
                             <span className="text-[10px] font-black text-indigo-600">99.1%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-50 rounded-full overflow-hidden border">
                             <div className="w-[99.1%] h-full bg-indigo-600"></div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="bg-white p-12 rounded-[3.5rem] border shadow-sm">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Master Transaction Ledger</h3>
                    <button onClick={() => handleExport('Audit')} className="px-6 py-3 bg-gray-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-gray-200">Export Full Ledger</button>
                 </div>
                 <div className="space-y-4">
                    {orders.length > 0 ? orders.map(o => (
                       <div key={o.id} className="flex justify-between items-center p-6 bg-gray-50 rounded-[2rem] border border-gray-100 transition-all hover:bg-white hover:shadow-xl">
                          <div>
                             <p className="font-black text-gray-900 uppercase">{o.id}</p>
                             <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{o.customerEmail} • {o.date}</p>
                          </div>
                          <div className="text-right">
                             <p className="text-xl font-black text-indigo-600">${o.total}</p>
                             <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Authorized</p>
                          </div>
                       </div>
                    )) : <p className="text-center py-20 text-gray-300 font-black uppercase text-[10px] tracking-widest">No transaction records found.</p>}
                 </div>
              </div>
           </div>
        )}

        {activeModule === 'DesignDesk' && <DesignDesk orders={orders} onUpdateStatus={onUpdateStatus} onApproveOrder={onApproveOrder} />}
        {activeModule === 'Orders' && (
          <div className="animate-fade-in space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
               <div>
                  <h2 className="text-4xl font-black text-gray-900 tracking-tight">Logistics Terminal</h2>
                  <p className="text-gray-500 font-medium">Live control of the fulfillment pipeline.</p>
               </div>
               <input 
                  type="text" 
                  placeholder="Filter by Order ID..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-white border p-4 rounded-2xl w-full md:w-72 text-sm outline-none shadow-sm focus:ring-2 focus:ring-indigo-600"
               />
            </header>
            <div className="bg-white rounded-[3.5rem] border shadow-sm overflow-hidden">
               <table className="w-full text-left">
                  <thead className="bg-gray-50 text-[10px] font-black uppercase text-gray-400">
                     <tr><th className="px-10 py-6">Reference</th><th className="px-10 py-6">Status</th><th className="px-10 py-6">Customer</th><th className="px-10 py-6 text-right">Logistics</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                     {orders.filter(o => o.id.includes(searchQuery.toUpperCase())).map(o => (
                        <tr key={o.id} className="hover:bg-gray-50/50 transition-all">
                           <td className="px-10 py-6 font-black text-gray-900">{o.id}</td>
                           <td className="px-10 py-6"><span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase ${o.status === 'Shipped' ? 'bg-orange-50 text-orange-600' : 'bg-gray-100 text-gray-500'}`}>{o.status}</span></td>
                           <td className="px-10 py-6 font-bold text-xs">{o.customerEmail}</td>
                           <td className="px-10 py-6 text-right"><button onClick={() => { setSelectedOrderId(o.id); setLogisticsStatus(o.status); setTrackingId(o.trackingNumber || ''); }} className="text-[10px] font-black uppercase text-indigo-600 hover:underline">Manage Shipment</button></td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
            {selectedOrderId && (
              <div className="fixed inset-0 z-[100] bg-gray-900/60 backdrop-blur-md flex items-center justify-center p-4">
                 <div className="bg-white w-full max-w-lg rounded-[3.5rem] p-12 shadow-3xl animate-fade-in relative">
                    <button onClick={() => setSelectedOrderId(null)} className="absolute top-10 right-10 text-gray-300 hover:text-gray-900"><i className="fas fa-times-circle text-2xl"></i></button>
                    <h3 className="text-2xl font-black uppercase mb-10">Shipment Intelligence: {selectedOrderId}</h3>
                    <div className="space-y-6">
                       <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-3">Deployment Status</label><select value={logisticsStatus} onChange={(e: any) => setLogisticsStatus(e.target.value)} className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-bold"><option value="Processing">Processing</option><option value="Printing">Printing</option><option value="Shipped">Shipped</option><option value="Delivered">Delivered</option></select></div>
                       <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-3">Carrier</label><input value={carrier} onChange={e => setCarrier(e.target.value)} placeholder="FedEx" className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-bold" /></div>
                       <div><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-3">Tracking Reference</label><input value={trackingId} onChange={e => setTrackingId(e.target.value)} placeholder="TRK-990022" className="w-full p-4 bg-gray-50 rounded-2xl border outline-none font-bold" /></div>
                       <button onClick={applyLogisticsUpdate} className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black uppercase text-xs shadow-2xl hover:bg-indigo-700 transition-all">Update Signal</button>
                    </div>
                 </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
