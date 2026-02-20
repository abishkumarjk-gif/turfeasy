
import React, { useState, useMemo } from 'react';
import { Turf } from '../types';

interface TurfMapViewProps {
  turfs: Turf[];
  onSelectTurf: (turf: Turf) => void;
}

export const TurfMapView: React.FC<TurfMapViewProps> = ({ turfs, onSelectTurf }) => {
  const [activeTurf, setActiveTurf] = useState<Turf | null>(null);

  // Focus on Chennai Area
  const bounds = {
    minLat: 12.8,
    maxLat: 13.2,
    minLng: 80.0,
    maxLng: 80.4
  };

  const pins = useMemo(() => {
    return turfs.map(turf => {
      const x = ((turf.lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100;
      const y = 100 - ((turf.lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 100;
      return { ...turf, x, y };
    });
  }, [turfs]);

  return (
    <div className="relative w-full h-[650px] bg-white rounded-[4rem] overflow-hidden border-8 border-white shadow-2xl animate-in fade-in zoom-in-95 duration-700">
      <div className="absolute inset-0 turf-pattern opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-slate-900/5" />
      
      {/* City Markers */}
      <div className="absolute top-[15%] left-[60%] text-[11px] font-black text-slate-200 uppercase tracking-[0.4em] pointer-events-none">Chennai Core</div>
      <div className="absolute bottom-[20%] left-[40%] text-[11px] font-black text-slate-200 uppercase tracking-[0.4em] pointer-events-none">OMR Tech Corridor</div>
      <div className="absolute top-[50%] left-[10%] text-[11px] font-black text-slate-200 uppercase tracking-[0.4em] pointer-events-none -rotate-90">Kanchipuram Border</div>
      <div className="absolute top-[40%] right-[5%] text-[11px] font-black text-slate-200 uppercase tracking-[0.4em] pointer-events-none rotate-90">Bay of Bengal</div>

      {/* Coastline visual hint */}
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-cyan-500/5 border-l border-cyan-500/10 backdrop-blur-sm" />

      {pins.map(pin => (
        <div 
          key={pin.id}
          className="absolute transition-all duration-700 z-10"
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
        >
          <button 
            onClick={() => setActiveTurf(pin)}
            className={`group relative flex flex-col items-center -translate-x-1/2 -translate-y-1/2 transform transition-all duration-500 ${activeTurf?.id === pin.id ? 'scale-125 z-50' : 'hover:scale-110'}`}
          >
            <div className={`absolute -top-14 whitespace-nowrap bg-slate-950 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(0,0,0,0.3)] border border-white/10 transition-all ${activeTurf?.id === pin.id ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-75 pointer-events-none'}`}>
              {pin.name}
            </div>
            
            <div className={`w-10 h-10 rounded-[1.2rem] border-4 border-white shadow-2xl flex items-center justify-center transition-all duration-500 ${activeTurf?.id === pin.id ? 'bg-cyan-500 rotate-45' : 'bg-slate-900 group-hover:bg-cyan-600'}`}>
              <div className={`w-2 h-2 bg-white rounded-full ${activeTurf?.id === pin.id ? 'animate-none' : 'animate-ping'}`} />
            </div>
            
            <div className={`w-1 h-3 bg-white/60 -mt-1 rounded-full ${activeTurf?.id === pin.id ? 'h-6' : ''} transition-all`} />
          </button>
        </div>
      ))}

      {activeTurf && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-full max-w-sm px-6 z-50 animate-in slide-in-from-bottom-12 duration-700">
          <div className="bg-white/80 backdrop-blur-3xl rounded-[3rem] p-8 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.3)] border border-white/40 flex items-center group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full -mr-12 -mt-12" />
            <img src={activeTurf.image} className="w-24 h-24 rounded-[2rem] object-cover mr-6 shadow-2xl border-2 border-white" alt={activeTurf.name} />
            <div className="flex-1 relative z-10">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-black text-slate-950 text-xl leading-none italic uppercase tracking-tighter">{activeTurf.name}</h4>
                <button onClick={() => setActiveTurf(null)} className="text-slate-400 hover:text-rose-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">{activeTurf.region} Hub</p>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-black text-slate-950 tracking-tighter">₹{activeTurf.pricePerHour}</span>
                  <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">/HR</span>
                </div>
                <button 
                  onClick={() => onSelectTurf(activeTurf)}
                  className="bg-slate-950 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-cyan-600 transition-all shadow-xl active:scale-95"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="absolute top-10 left-10 bg-slate-950/90 backdrop-blur-xl px-8 py-4 rounded-3xl border border-white/10 shadow-2xl z-0">
        <p className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.4em] flex items-center">
          <span className="w-3 h-3 bg-cyan-500 rounded-full mr-4 shadow-[0_0_15px_rgba(6,182,212,0.8)]" />
          Chennai City Grid
        </p>
      </div>
    </div>
  );
};
