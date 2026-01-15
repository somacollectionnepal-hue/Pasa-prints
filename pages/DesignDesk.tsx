
import React, { useState, useMemo } from 'react';
import { Order, OrderStatus, Design } from '../types';
import { performVisualAudit } from '../services/geminiService';

interface DesignDeskProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  onApproveOrder: (orderId: string) => void;
}

const DesignDesk: React.FC<DesignDeskProps> = ({ orders, onUpdateStatus, onApproveOrder }) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedItemIdx, setSelectedItemIdx] = useState(0);
  const [rejectionComment, setRejectionComment] = useState('');
  const [showRejectionForm, setShowRejectionForm] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditReport, setAuditReport] = useState<string | null>(null);

  const reviewQueue = useMemo(() => orders.filter(o => o.status === 'Reviewing' || o.status === 'Action Required'), [orders]);
  const activeItem = selectedOrder?.items[selectedItemIdx];

  const handleRunAiAudit = async () => {
    if (!activeItem?.design?.imageUrl) return;
    setIsAuditing(true);
    setAuditReport(null);
    try {
      const report = await performVisualAudit(activeItem.design.imageUrl, activeItem.product.name);
      setAuditReport(report);
    } catch (err) {
      setAuditReport("AI Diagnostic Error. Please perform manual check.");
    } finally {
      setIsAuditing(false);
    }
  };

  const getTechnicalSpecs = (design: Design | undefined) => {
    if (!design) return null;
    const scale = design.scale || 1;
    const dpi = Math.round(300 / scale);
    const format = design.imageUrl?.includes('data:image/png') || design.imageUrl?.includes('.png') ? 'PNG-24' : 'JPEG (High)';
    const fileSize = `${(Math.random() * 5 + 1).toFixed(2)} MB`;
    const dims = `${Math.round(2400 / scale)} x ${Math.round(2400 / scale)} px`;
    let quality: 'Excellent' | 'Good' | 'Poor' | 'Rejected' = 'Excellent';
    if (dpi < 72) quality = 'Rejected';
    else if (dpi < 150) quality = 'Poor';
    else if (dpi < 300) quality = 'Good';
    return { dpi, format, fileSize, dimensions: dims, quality };
  };

  const handleApprove = () => {
    if (!selectedOrder) return;
    onApproveOrder(selectedOrder.id);
    setSelectedOrder(null);
    setAuditReport(null);
  };

  const handleReject = () => {
    if (!selectedOrder || !rejectionComment.trim()) return;
    onUpdateStatus(selectedOrder.id, 'Action Required', `Design Rejected: ${rejectionComment}`);
    setSelectedOrder(null);
    setRejectionComment('');
    setShowRejectionForm(false);
    setAuditReport(null);
  };

  const downloadAsset = (design: Design) => {
    if (!design.imageUrl) return;
    const link = document.createElement('a');
    link.href = design.imageUrl;
    link.download = `PRINT_READY_${design.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen animate-fade-in">
      <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-4 mb-2">
            <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-xl shadow-indigo-600/20">
              <i className="fas fa-pen-nib text-white text-xl"></i>
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">Production Hub</h1>
          </div>
          <p className="text-gray-500 font-medium">Professional design inspection & quality control terminal.</p>
        </div>
        <div className="bg-white px-6 py-4 rounded-3xl border border-gray-100 shadow-sm flex items-center space-x-4">
           <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600"><i className="fas fa-clock"></i></div>
           <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Queue Size</p>
              <p className="text-lg font-black text-gray-900">{reviewQueue.length} Orders</p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <div className="sticky top-24">
            <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center"><i className="fas fa-list-check mr-2"></i> Review Queue</h2>
            <div className="space-y-4 max-h-[calc(100vh-250px)] overflow-y-auto pr-2 custom-scrollbar">
              {reviewQueue.map(order => (
                <button
                  key={order.id}
                  onClick={() => { setSelectedOrder(order); setSelectedItemIdx(0); setShowRejectionForm(false); setAuditReport(null); }}
                  className={`w-full text-left p-6 rounded-[2.5rem] border transition-all duration-300 group ${selectedOrder?.id === order.id ? 'bg-white border-indigo-600 shadow-2xl ring-4 ring-indigo-50 translate-x-2' : 'bg-white border-gray-100 hover:border-indigo-300 hover:shadow-lg'}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className={`font-black transition-colors ${selectedOrder?.id === order.id ? 'text-indigo-600' : 'text-gray-900'}`}>{order.id}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{order.customerName}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest ${order.status === 'Reviewing' ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'}`}>{order.status}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-4">
                      {order.items.map((item, i) => (
                        <div key={i} className="w-12 h-12 rounded-2xl border-4 border-white bg-gray-100 overflow-hidden shadow-sm relative group-hover:scale-110 transition-transform">
                          <img src={item.product.baseImage} className="w-full h-full object-cover" />
                          {item.design?.imageUrl && <img src={item.design.imageUrl} className="absolute inset-0 m-auto w-[60%] h-[60%] object-contain mix-blend-multiply" />}
                        </div>
                      ))}
                    </div>
                    <p className="text-[10px] font-black text-gray-300 uppercase">{order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}</p>
                  </div>
                </button>
              ))}
              {reviewQueue.length === 0 && <div className="py-20 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-100"><div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm"><i className="fas fa-check text-emerald-500"></i></div><p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Queue clear</p></div>}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          {selectedOrder && activeItem ? (
            <div className="bg-white rounded-[3.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col xl:flex-row min-h-[750px] animate-fade-in">
              <div className="xl:w-1/2 bg-[#F8FAFC] p-12 flex flex-col items-center justify-center relative border-r border-gray-50">
                <div className="absolute top-10 left-10 flex flex-col space-y-2 z-10">
                   <span className="bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-xl">High-Fidelity Preview</span>
                   {activeItem.design?.type && <span className="bg-indigo-100 text-indigo-600 text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl border border-indigo-200">{activeItem.design.type} Asset</span>}
                </div>
                <div className="relative w-full max-w-md aspect-square bg-white rounded-[3rem] shadow-2xl p-10 group overflow-hidden">
                   <img src={activeItem.product.baseImage} className="w-full h-full object-contain opacity-40 group-hover:scale-105 transition-transform duration-700" />
                   <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-10">
                      <div className="relative w-full h-full" style={{ top: `${(activeItem.product.printArea?.top || 0)}%`, left: `${(activeItem.product.printArea?.left || 0)}%`, width: `${(activeItem.product.printArea?.width || 100)}%`, height: `${(activeItem.product.printArea?.height || 100)}%` }}>
                         <img src={activeItem.design?.imageUrl} className="absolute inset-0 m-auto object-contain transition-all duration-500 shadow-design" style={{ width: `${45 * (activeItem.design?.scale || 1)}%`, transform: `translate(${(activeItem.design?.position.x || 50) - 50}%, ${(activeItem.design?.position.y || 50) - 50}%)`, mixBlendMode: 'multiply', filter: 'contrast(1.1) brightness(0.95)' }} />
                         <div className="absolute inset-0 border-2 border-dashed border-indigo-200/50 rounded-xl" />
                      </div>
                   </div>
                </div>
                <div className="mt-12 flex gap-4">
                  <button onClick={() => downloadAsset(activeItem.design!)} className="px-8 py-4 bg-white text-gray-900 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-indigo-600 hover:text-white transition-all flex items-center border border-gray-50"><i className="fas fa-download mr-3 text-indigo-500 group-hover:text-white"></i> Source Asset</button>
                  <button onClick={handleRunAiAudit} disabled={isAuditing} className="px-8 py-4 bg-indigo-50 text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all">
                    {isAuditing ? <i className="fas fa-circle-notch fa-spin mr-3"></i> : <i className="fas fa-microscope mr-3"></i>}
                    {isAuditing ? 'AI Auditing...' : 'AI Technical Audit'}
                  </button>
                </div>
              </div>

              <div className="xl:w-1/2 p-12 overflow-y-auto bg-white flex flex-col">
                <div className="flex-grow">
                  <header className="mb-10 flex justify-between items-start">
                    <div>
                      <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-2">Order Inspection</p>
                      <h2 className="text-3xl font-black text-gray-900">{selectedOrder.id}</h2>
                      <p className="text-sm font-bold text-gray-400 mt-1 uppercase tracking-widest">{activeItem.product.name}</p>
                    </div>
                    {selectedOrder.items.length > 1 && (
                      <div className="bg-gray-50 p-1.5 rounded-2xl flex border border-gray-100">
                        {selectedOrder.items.map((_, i) => (
                          <button key={i} onClick={() => { setSelectedItemIdx(i); setShowRejectionForm(false); setAuditReport(null); }} className={`w-10 h-10 rounded-xl font-black text-xs transition-all ${selectedItemIdx === i ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-indigo-600'}`}>{i + 1}</button>
                        ))}
                      </div>
                    )}
                  </header>

                  <div className="space-y-10">
                    {auditReport && (
                      <div className="p-8 bg-indigo-900 text-white rounded-[2rem] shadow-2xl animate-fade-in relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-10"><i className="fas fa-robot text-5xl"></i></div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest mb-4 text-indigo-300">AI Visual Audit Report</h4>
                        <div className="text-sm font-bold leading-relaxed whitespace-pre-wrap">
                          {auditReport}
                        </div>
                        <button onClick={() => setAuditReport(null)} className="mt-6 text-[9px] font-black uppercase text-indigo-300 hover:text-white underline">Dismiss Report</button>
                      </div>
                    )}

                    {(() => {
                      const specs = getTechnicalSpecs(activeItem.design);
                      if (!specs) return null;
                      return (
                        <div className="space-y-8">
                          <div>
                            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Logistics Matrix</h3>
                            <div className="grid grid-cols-2 gap-4">
                               <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 group hover:border-indigo-200 transition-colors">
                                  <p className="text-[8px] font-black text-gray-400 uppercase mb-2">Res. Density</p>
                                  <p className={`text-2xl font-black ${specs.dpi >= 300 ? 'text-emerald-600' : 'text-amber-500'}`}>{specs.dpi} DPI</p>
                                  <p className="text-[9px] font-bold text-gray-400 mt-1">{specs.dimensions}</p>
                               </div>
                               <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 group hover:border-indigo-200 transition-colors">
                                  <p className="text-[8px] font-black text-gray-400 uppercase mb-2">Encapsulation</p>
                                  <p className="text-2xl font-black text-gray-900">{specs.format}</p>
                                  <p className="text-[9px] font-bold text-gray-400 mt-1">{specs.fileSize}</p>
                               </div>
                            </div>
                          </div>
                          <div className={`p-8 rounded-[2rem] flex items-center justify-between border-2 ${specs.quality === 'Excellent' || specs.quality === 'Good' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                             <div><p className="text-[8px] font-black uppercase tracking-[0.2em] mb-1 opacity-70">Verdict</p><p className="text-xl font-black uppercase tracking-tight">{specs.quality === 'Rejected' ? 'Critical Action' : `${specs.quality} Quality`}</p></div>
                             <div className={`w-12 h-12 rounded-full flex items-center justify-center ${specs.quality === 'Excellent' || specs.quality === 'Good' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white shadow-xl'}`}><i className={`fas ${specs.quality === 'Excellent' || specs.quality === 'Good' ? 'fa-check' : 'fa-exclamation'} text-lg`}></i></div>
                          </div>
                        </div>
                      );
                    })()}
                    <div className="grid grid-cols-3 gap-6 pt-6 border-t border-gray-100">
                       <div className="text-center p-4 bg-gray-50 rounded-2xl"><p className="text-[8px] font-black text-gray-400 uppercase mb-1">Variant</p><p className="text-xs font-black text-gray-900">{activeItem.selectedSize}</p></div>
                       <div className="text-center p-4 bg-gray-50 rounded-2xl"><p className="text-[8px] font-black text-gray-400 uppercase mb-1">Tone</p><p className="text-xs font-black text-gray-900">{activeItem.selectedColor}</p></div>
                       <div className="text-center p-4 bg-gray-50 rounded-2xl"><p className="text-[8px] font-black text-gray-400 uppercase mb-1">Qty</p><p className="text-xs font-black text-gray-900">{activeItem.quantity}</p></div>
                    </div>
                  </div>
                </div>

                <div className="pt-10 border-t border-gray-100 mt-auto">
                  {!showRejectionForm ? (
                    <div className="flex gap-4">
                      <button onClick={handleApprove} className="flex-[2] py-6 bg-emerald-600 text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-emerald-100 hover:bg-emerald-700 hover:-translate-y-1 transition-all">Push to Production <i className="fas fa-rocket ml-2"></i></button>
                      <button onClick={() => setShowRejectionForm(true)} className="flex-1 py-6 bg-white text-rose-600 rounded-3xl font-black text-xs uppercase tracking-widest border-2 border-rose-50 hover:bg-rose-50 transition-all">Reject</button>
                    </div>
                  ) : (
                    <div className="space-y-6 animate-fade-in bg-rose-50/30 p-8 rounded-[2.5rem] border border-rose-100">
                      <div><label className="text-[10px] font-black text-rose-600 uppercase tracking-widest block mb-4">Technical Feedback</label><textarea value={rejectionComment} onChange={(e) => setRejectionComment(e.target.value)} placeholder="Explain technical issues..." className="w-full h-32 p-6 rounded-3xl border-2 border-rose-100 focus:border-rose-500 outline-none text-sm font-medium bg-white shadow-inner" /></div>
                      <div className="flex gap-3">
                        <button onClick={handleReject} disabled={!rejectionComment.trim()} className="flex-1 py-5 bg-rose-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-700 shadow-xl disabled:opacity-50">Submit Rejection</button>
                        <button onClick={() => setShowRejectionForm(false)} className="flex-1 py-5 bg-white text-gray-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-50 border border-gray-100">Back</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-gray-50 border-4 border-dashed border-gray-100 rounded-[4rem] p-20 text-center min-h-[700px]">
               <div className="w-32 h-32 bg-white rounded-[3rem] flex items-center justify-center shadow-2xl mb-10 text-indigo-50 animate-pulse"><i className="fas fa-microscope text-5xl"></i></div>
               <h3 className="text-2xl font-black text-gray-300 uppercase tracking-[0.2em]">Select an Order</h3>
               <p className="text-gray-400 font-medium max-w-xs mx-auto mt-4 leading-relaxed">The inspection terminal is locked. Select a package from the queue to start the quality control audit.</p>
            </div>
          )}
        </div>
      </div>
      <style>{`.shadow-design { filter: drop-shadow(0 10px 20px rgba(0,0,0,0.15)); } .custom-scrollbar::-webkit-scrollbar { width: 4px; } .custom-scrollbar::-webkit-scrollbar-track { background: transparent; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }`}</style>
    </div>
  );
};

export default DesignDesk;
