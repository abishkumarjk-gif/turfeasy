
import React from 'react';
import { Turf } from '../types';

interface TurfCardProps {
  turf: Turf;
  onSelect: (turf: Turf) => void;
}

export const TurfCard: React.FC<TurfCardProps> = ({ turf, onSelect }) => {
  const handleDirections = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${turf.lat},${turf.lng}`, '_blank');
  };

  // Fix: Property 'available' does not exist on type 'TimeSlot'. Use 'status === "available"'
  const availableCount = turf.slots.filter(s => s.status === 'available').length;
  const isLive = turf.demandLevel === 'High' || turf.demandLevel === 'Medium';

  return (
    <div 
      className="bg-slate-900 rounded-[2.5rem] shadow-lg active:scale-[0.98] transition-all duration-500 overflow-hidden border border-white/5 cursor-pointer group flex flex-col h-full hover:border-cyan-500/30 hover:shadow-cyan-900/20"
      onClick={() => onSelect(turf)}
    >
      <div className="relative h-60 overflow-hidden">
        <img 
          src={turf.image} 
          alt={turf.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out opacity-80 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80" />
        
        {isLive && (
            <div className="absolute top-5 left-5">
                <div className="bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2 shadow-xl">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span className="text-[9px] font-black text-white uppercase tracking-widest">LIVE</span>
                </div>
            </div>
        )}

        <div className="absolute top-5 right-5 flex flex-col space-y-2">
          <div className="bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-[9px] font-black flex items-center shadow-2xl border border-white/10 text-white">
            <span className="text-yellow-400 mr-1 text-xs">★</span> {turf.rating}
          </div>
        </div>

        <div className="absolute bottom-4 left-5 right-5 flex justify-between items-end">
          <div className="flex gap-1.5">
            {turf.sports.slice(0, 2).map(sport => (
               <span key={sport} className="bg-white/10 backdrop-blur px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest text-white border border-white/10">
                 {sport === 'Football' ? '⚽' : sport === 'Cricket' ? '🏏' : sport === 'Badminton' ? '🏸' : '🎯'} {sport}
               </span>
            ))}
          </div>
          {turf.distance !== undefined && (
             <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[8px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest">
               {turf.distance.toFixed(1)} KM
             </span>
          )}
        </div>
      </div>
      
      <div className="p-7 flex flex-col flex-1 relative">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-black text-white group-hover:text-cyan-400 transition-colors tracking-tighter uppercase leading-tight">{turf.name}</h3>
        </div>
        <p className="text-slate-500 text-[9px] mb-6 flex items-center font-bold uppercase tracking-widest">
          <svg className="w-3 h-3 mr-1.5 text-cyan-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"></path></svg>
          {turf.location}
        </p>
        
        <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-5">
          <div>
            <div className="flex items-baseline">
               <span className="text-xl font-black text-white tracking-tighter">₹{turf.pricePerHour}</span>
               <span className="text-slate-500 text-[9px] font-black ml-1 uppercase tracking-widest">/ HR</span>
            </div>
            <p className={`text-[7px] font-black uppercase tracking-[0.3em] leading-none mt-1 ${turf.demandLevel === 'High' ? 'text-rose-400' : 'text-emerald-400'}`}>
              {turf.demandLevel === 'High' ? 'Peak Pricing' : 'Economy Rate'}
            </p>
          </div>
          <button className="bg-white text-slate-950 px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-lg hover:bg-cyan-500 hover:text-white hover:scale-105 active:scale-95 transition-all">
            Book
          </button>
        </div>
      </div>
    </div>
  );
};
