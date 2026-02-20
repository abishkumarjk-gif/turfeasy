
import React, { useState } from 'react';
import { Turf, AddOn } from '../types';
import { ADD_ONS } from '../constants';

interface BookingModalProps {
  turf: Turf;
  onClose: () => void;
  onConfirm: (slot: string, selectedAddOns: string[], isHosting: boolean) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ turf, onClose, onConfirm }) => {
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isHosting, setIsHosting] = useState(false);
  const [activeTab, setActiveTab] = useState<'reserve' | 'reviews'>('reserve');

  const updateQuantity = (id: string, delta: number) => {
    setQuantities(prev => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta)
    }));
  };

  const calculateTotal = () => {
    let total = turf.pricePerHour;
    const currentSlot = turf.slots.find(s => s.time === selectedSlot);
    if (currentSlot?.isPeak && turf.peakPrice) total = turf.peakPrice;
    
    Object.entries(quantities).forEach(([id, q]) => {
      const addon = ADD_ONS.find(a => a.id === id);
      if (addon && typeof q === 'number') total += addon.price * q;
    });
    return total;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={onClose} />
      <div className="relative bg-slate-900 w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 border border-white/5">
        <div className="flex flex-col lg:flex-row h-full max-h-[90vh]">
          {/* Left Panel */}
          <div className="lg:w-5/12 bg-slate-950 relative overflow-hidden">
            <img src={turf.image} className="absolute inset-0 w-full h-full object-cover opacity-50" alt="turf" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
            <div className="absolute bottom-10 left-10 right-10">
              <span className="text-cyan-400 font-black text-[10px] uppercase tracking-[0.4em] mb-2 block">Live Pitch Registry</span>
              <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter mb-4">{turf.name}</h3>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-white">
                  <span className="text-yellow-400 text-lg">★</span>
                  <span className="font-black text-sm">{turf.rating}</span>
                </div>
                <div className="h-6 w-px bg-white/20" />
                <span className="text-white/60 font-bold text-xs uppercase tracking-widest">{turf.region}</span>
              </div>
            </div>
          </div>

          {/* Right Panel */}
          <div className="lg:w-7/12 flex flex-col p-8 lg:p-10 overflow-y-auto no-scrollbar text-white">
            <div className="flex justify-between items-center mb-10">
              <div className="flex bg-slate-800 p-1 rounded-2xl border border-white/5">
                <button onClick={() => setActiveTab('reserve')} className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase transition-all ${activeTab === 'reserve' ? 'bg-cyan-500 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}>Reserve</button>
                <button onClick={() => setActiveTab('reviews')} className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase transition-all ${activeTab === 'reviews' ? 'bg-cyan-500 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}>Reviews</button>
              </div>
              <button onClick={onClose} className="p-3 bg-slate-800 text-slate-400 hover:bg-rose-500/20 hover:text-rose-500 rounded-2xl transition-all border border-white/5">✕</button>
            </div>

            {activeTab === 'reserve' ? (
              <div className="space-y-10 animate-in fade-in duration-500">
                {/* Real-time Slots */}
                <div>
                   <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-4">
                     Time Selection
                     <div className="flex gap-4 normal-case font-bold tracking-normal opacity-100">
                        <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> <span className="text-[8px] text-slate-500">Available</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500" /> <span className="text-[8px] text-slate-500">Filling Fast</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-rose-500" /> <span className="text-[8px] text-slate-500">Booked</span></div>
                     </div>
                   </h4>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {turf.slots.map(slot => (
                        <button
                          key={slot.time}
                          disabled={slot.status === 'booked'}
                          onClick={() => setSelectedSlot(slot.time)}
                          className={`relative py-4 rounded-xl text-[10px] font-black transition-all border flex flex-col items-center justify-center ${
                            selectedSlot === slot.time
                              ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg scale-105 z-10'
                              : slot.status === 'booked'
                                ? 'bg-slate-950/50 text-slate-700 border-slate-800 cursor-not-allowed'
                                : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-cyan-500/50 hover:bg-slate-700'
                          }`}
                        >
                          {slot.time}
                          {slot.status !== 'booked' && (
                             <div className={`mt-2 w-1.5 h-1.5 rounded-full ${slot.status === 'available' ? 'bg-emerald-500' : 'bg-yellow-500'}`} />
                          )}
                          {slot.isPeak && slot.status !== 'booked' && (
                            <span className="absolute -top-2 bg-rose-500 text-[6px] text-white px-1.5 py-0.5 rounded-full font-black tracking-wider">PEAK</span>
                          )}
                        </button>
                      ))}
                   </div>
                </div>

                {/* Equipment Add-ons */}
                <div>
                   <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6">Equipment & Gear</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {ADD_ONS.map(addon => (
                        <div key={addon.id} className="p-4 bg-slate-800 rounded-2xl border border-white/5 flex items-center justify-between">
                           <div className="flex items-center gap-4">
                              <span className="text-3xl">{addon.icon}</span>
                              <div>
                                 <h5 className="text-[10px] font-black text-white uppercase">{addon.name}</h5>
                                 <p className="text-[9px] font-black text-cyan-400">₹{addon.price}</p>
                              </div>
                           </div>
                           <div className="flex items-center gap-3 bg-slate-900 p-2 rounded-xl border border-white/5">
                              <button onClick={() => updateQuantity(addon.id, -1)} className="w-7 h-7 rounded-lg text-slate-400 hover:bg-slate-800 font-bold">-</button>
                              <span className="w-4 text-center font-black text-xs text-white">{quantities[addon.id] || 0}</span>
                              <button onClick={() => updateQuantity(addon.id, 1)} className="w-7 h-7 rounded-lg text-slate-400 hover:bg-slate-800 font-bold">+</button>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                {/* Footer Logic */}
                <div className="mt-auto pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Checkout Total</span>
                    <h2 className="text-5xl font-black text-white tracking-tighter">₹{calculateTotal()}</h2>
                  </div>
                  <button
                    disabled={!selectedSlot}
                    onClick={() => selectedSlot && onConfirm(selectedSlot, Object.keys(quantities).filter(id => quantities[id] > 0), isHosting)}
                    className="w-full md:w-auto bg-cyan-500 text-slate-950 px-12 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:bg-cyan-400 transition-all shadow-xl shadow-cyan-500/20 disabled:bg-slate-800 disabled:text-slate-600 disabled:shadow-none active:scale-95"
                  >
                    Authorize Access
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className="grid grid-cols-2 gap-4 mb-8">
                   {[
                     { l: 'Quality', v: 4.8 }, { l: 'Lighting', v: 5.0 },
                     { l: 'Cleanliness', v: 4.5 }, { l: 'Safety', v: 4.9 }
                   ].map(cat => (
                     <div key={cat.l} className="bg-slate-800 p-4 rounded-2xl border border-white/5">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">{cat.l}</p>
                        <div className="flex items-center gap-3">
                           <div className="flex-1 bg-slate-700 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-cyan-500 h-full" style={{ width: `${cat.v * 20}%` }} />
                           </div>
                           <span className="text-[10px] font-black text-white">{cat.v}</span>
                        </div>
                     </div>
                   ))}
                </div>
                {turf.reviews?.map(r => (
                  <div key={r.id} className="p-6 bg-slate-800 rounded-2xl border border-white/5">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 bg-slate-950 rounded-full flex items-center justify-center text-white font-black text-xs border border-white/10">{r.userName.charAt(0)}</div>
                           <div>
                              <p className="text-[10px] font-black text-white uppercase">{r.userName}</p>
                              <p className="text-[8px] text-yellow-500">★★★★★</p>
                           </div>
                        </div>
                        <span className="text-[8px] font-black text-slate-500 uppercase">{r.date}</span>
                     </div>
                     <p className="text-xs text-slate-300 font-medium leading-relaxed">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
