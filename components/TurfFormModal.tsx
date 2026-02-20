
import React, { useState } from 'react';
import { Turf } from '../types';

interface TurfFormModalProps {
  onClose: () => void;
  onSubmit: (turf: Turf) => void;
  regions: string[];
}

export const TurfFormModal: React.FC<TurfFormModalProps> = ({ onClose, onSubmit, regions }) => {
  const [isNewRegion, setIsNewRegion] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    region: regions[0] || 'Chennai',
    newRegion: '',
    pricePerHour: '1200',
    lat: '13.0827',
    lng: '80.2707',
    image: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=800&auto=format&fit=crop',
    amenities: ['Floodlights'],
    sports: ['Football']
  });

  const availableAmenities = ['FIFA Grade Turf', 'Floodlights', 'Changing Rooms', 'Indoor Facility', 'Refreshments', 'Valet Parking', 'Dugouts', 'Water Station'];
  const availableSports = ['Football', 'Cricket', 'Badminton', 'Tennis', 'Squash'];

  const toggleAmenity = (am: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(am) 
        ? prev.amenities.filter(a => a !== am) 
        : [...prev.amenities, am]
    }));
  };

  const toggleSport = (sport: string) => {
    setFormData(prev => ({
      ...prev,
      sports: prev.sports.includes(sport)
        ? prev.sports.filter(s => s !== sport)
        : [...prev.sports, sport]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalRegion = isNewRegion ? formData.newRegion : formData.region;
    
    const newTurf: Turf = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name,
      location: formData.location,
      region: finalRegion,
      pricePerHour: parseInt(formData.pricePerHour),
      rating: 5.0,
      image: formData.image,
      amenities: formData.amenities,
      lat: parseFloat(formData.lat),
      lng: parseFloat(formData.lng),
      sports: formData.sports,
      demandLevel: 'Medium',
      slots: [
        // Fix: Use status: 'available' instead of available: true
        { time: '05:00 PM', status: 'available' },
        { time: '06:00 PM', status: 'available' },
        { time: '07:00 PM', status: 'available' },
        { time: '08:00 PM', status: 'available', isPeak: true },
        { time: '09:00 PM', status: 'available', isPeak: true },
      ]
    };
    onSubmit(newTurf);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" onClick={onClose} />
      <div className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="bg-slate-950 p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
          <h2 className="text-2xl font-black tracking-tight uppercase italic">Registry Entry</h2>
          <p className="text-cyan-400 text-[10px] font-black uppercase tracking-[0.3em] mt-1">Onboarding New Pitch Infrastructure</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 lg:p-10 max-h-[70vh] overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Venue Designation</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Kozhikode Elite Arena"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-cyan-500 outline-none font-bold"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Geographic Address</label>
              <input 
                required
                type="text" 
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
                placeholder="e.g. 12/A, Mavoor Road Sector"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-cyan-500 outline-none font-bold"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Region Sector</label>
                <button 
                  type="button" 
                  onClick={() => setIsNewRegion(!isNewRegion)}
                  className="text-[9px] font-black text-cyan-600 uppercase underline"
                >
                  {isNewRegion ? 'Pick Existing' : 'New Region?'}
                </button>
              </div>
              {isNewRegion ? (
                <input 
                  required
                  type="text"
                  value={formData.newRegion}
                  onChange={e => setFormData({...formData, newRegion: e.target.value})}
                  placeholder="Enter New City Name"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-cyan-500 outline-none font-bold"
                />
              ) : (
                <select 
                  value={formData.region}
                  onChange={e => setFormData({...formData, region: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-cyan-500 outline-none font-bold appearance-none"
                >
                  {regions.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Credits / Hour (₹)</label>
              <input 
                required
                type="number" 
                value={formData.pricePerHour}
                onChange={e => setFormData({...formData, pricePerHour: e.target.value})}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-cyan-500 outline-none font-bold"
              />
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Supported Disciplines</label>
            <div className="flex flex-wrap gap-2">
              {availableSports.map(sport => (
                <button
                  key={sport}
                  type="button"
                  onClick={() => toggleSport(sport)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                    formData.sports.includes(sport)
                      ? 'bg-cyan-600 text-white shadow-lg'
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {sport}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-10">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Utility Infrastructure</label>
            <div className="flex flex-wrap gap-2">
              {availableAmenities.map(am => (
                <button
                  key={am}
                  type="button"
                  onClick={() => toggleAmenity(am)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                    formData.amenities.includes(am)
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {am}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-50 hover:text-rose-500 transition-all"
            >
              Abort
            </button>
            <button 
              type="submit"
              className="flex-1 py-4 bg-slate-950 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-cyan-600 transition-all shadow-xl active:scale-95"
            >
              Authorize Listing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
