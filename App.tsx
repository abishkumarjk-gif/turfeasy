
import React, { useState, useMemo, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';
import { Turf, Booking, PlayerStats, RewardPoints, Subscription, OpenGame, SocialPost } from './types';
import { INITIAL_TURFS, INITIAL_REGIONS, PLAYER_STATS, REWARDS, SUBSCRIPTIONS, OPEN_GAMES, INITIAL_SOCIAL_POSTS } from './constants';
import { TurfCard } from './components/TurfCard';
import { BookingModal } from './components/BookingModal';
import { PaymentGateway } from './components/PaymentGateway';
import { TurfMapView } from './components/TurfMapView';
import { TurfFormModal } from './components/TurfFormModal';
import { supabase } from './supabase';

// World-class premium logo design - Dark Mode
const Logo = () => (
  <div className="flex items-center cursor-pointer group select-none">
    <div className="relative h-10 w-10 flex items-center justify-center">
      <div className="absolute inset-0 bg-cyan-500/30 blur-xl rounded-full scale-0 group-hover:scale-150 transition-transform duration-700"></div>
      <div className="absolute inset-0 bg-gradient-to-tr from-cyan-600 to-cyan-400 rounded-xl rotate-6 group-hover:rotate-0 transition-all duration-500 shadow-lg shadow-cyan-500/20"></div>
      <svg viewBox="0 0 100 100" className="relative z-10 w-6 h-6" fill="none" stroke="currentColor">
        <path d="M25 35 H75" stroke="white" strokeWidth="12" strokeLinecap="round" />
        <path d="M50 35 V75" stroke="white" strokeWidth="12" strokeLinecap="round" />
      </svg>
    </div>
    <div className="ml-3 flex flex-col justify-center">
      <div className="flex items-baseline leading-none">
        <span className="text-2xl font-black tracking-tight text-white uppercase">Turf</span>
        <span className="text-2xl font-black tracking-tight text-cyan-400 uppercase italic">Easy</span>
      </div>
      <span className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500">Chennai Pro Hub</span>
    </div>
  </div>
);

type AppTab = 'explore' | 'community' | 'profile' | 'manager';
type AuthMode = 'signin' | 'signup';

interface TurfRow {
  id: string;
  name: string;
  location: string;
  region: string;
  price_per_hour: number;
  rating: number;
  image: string;
  amenities: string[] | null;
  slots: Turf['slots'] | null;
  lat: number;
  lng: number;
  sports: string[] | null;
  demand_level: Turf['demandLevel'] | null;
  peak_price: number | null;
  reviews: Turf['reviews'] | null;
  weather: Turf['weather'] | null;
}

interface BookingRow {
  id: string;
  user_id: string;
  turf_id: string;
  turf_name: string;
  slot_time: string;
  booking_date: string;
  amount: number;
  status: Booking['status'];
}

const toTurfModel = (row: TurfRow): Turf => ({
  id: row.id,
  name: row.name,
  location: row.location,
  region: row.region,
  pricePerHour: row.price_per_hour,
  rating: row.rating,
  image: row.image,
  amenities: row.amenities ?? [],
  slots: row.slots ?? [],
  lat: row.lat,
  lng: row.lng,
  sports: row.sports ?? [],
  demandLevel: row.demand_level ?? 'Medium',
  peakPrice: row.peak_price ?? undefined,
  reviews: row.reviews ?? undefined,
  weather: row.weather ?? undefined
});

const toTurfInsert = (turf: Turf) => ({
  name: turf.name,
  location: turf.location,
  region: turf.region,
  price_per_hour: turf.pricePerHour,
  rating: turf.rating,
  image: turf.image,
  amenities: turf.amenities,
  slots: turf.slots,
  lat: turf.lat,
  lng: turf.lng,
  sports: turf.sports,
  demand_level: turf.demandLevel,
  peak_price: turf.peakPrice ?? null,
  reviews: turf.reviews ?? null,
  weather: turf.weather ?? null
});

const toBookingModel = (row: BookingRow): Booking => ({
  id: row.id,
  turfId: row.turf_id,
  turfName: row.turf_name,
  time: row.slot_time,
  date: row.booking_date,
  amount: row.amount,
  status: row.status
});

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('explore');
  const [turfs, setTurfs] = useState<Turf[]>(INITIAL_TURFS);
  const [regions, setRegions] = useState<string[]>(INITIAL_REGIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All Areas');
  const [selectedSport, setSelectedSport] = useState('All');
  const [selectedTurf, setSelectedTurf] = useState<Turf | null>(null);
  const [checkoutTurf, setCheckoutTurf] = useState<Turf | null>(null);
  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [showAddTurf, setShowAddTurf] = useState(false);
  const [whatsappTemplate, setWhatsappTemplate] = useState<Booking | null>(null);
  const [isAddingArea, setIsAddingArea] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [isDeletingTurfId, setIsDeletingTurfId] = useState<string | null>(null);
  const isAdmin = (user?.app_metadata?.role as string | undefined) === 'admin';

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!isMounted) return;
      if (error) {
        setUser(null);
        setIsAuthLoading(false);
        return;
      }
      setUser(data.user ?? null);
      setIsAuthLoading(false);
    };

    initializeAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setUser(session?.user ?? null);
      setIsAuthLoading(false);
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setRegions(prevRegions => {
      const fromTurfs = turfs.map(turf => turf.region);
      return Array.from(new Set(['All Areas', ...INITIAL_REGIONS, ...prevRegions, ...fromTurfs])).filter(r => r !== 'All Areas');
    });
  }, [turfs]);

  useEffect(() => {
    let isMounted = true;
    if (!user) {
      setBookings([]);
      setTurfs(INITIAL_TURFS);
      setIsDataLoading(false);
      return;
    }

    const loadData = async () => {
      setIsDataLoading(true);

      const [turfsResponse, bookingsResponse] = await Promise.all([
        supabase.from('turfs').select('*').order('created_at', { ascending: false }),
        supabase.from('bookings').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      ]);

      if (!isMounted) return;

      if (turfsResponse.error) {
        setTurfs(INITIAL_TURFS);
        showNotification('Could not load turfs from Supabase. Showing local data.');
      } else if ((turfsResponse.data as TurfRow[] | null)?.length) {
        setTurfs((turfsResponse.data as TurfRow[]).map(toTurfModel));
      } else {
        setTurfs(INITIAL_TURFS);
      }

      if (bookingsResponse.error) {
        setBookings([]);
        showNotification('Could not load bookings from Supabase.');
      } else {
        setBookings(((bookingsResponse.data as BookingRow[] | null) ?? []).map(toBookingModel));
      }

      setIsDataLoading(false);
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const filteredTurfs = useMemo(() => {
    return turfs.filter(t => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = t.name.toLowerCase().includes(query) || t.location.toLowerCase().includes(query);
      const matchesRegion = selectedRegion === 'All Areas' || t.region === selectedRegion;
      const matchesSport = selectedSport === 'All' || t.sports.includes(selectedSport);
      return matchesSearch && matchesRegion && matchesSport;
    });
  }, [turfs, searchQuery, selectedRegion, selectedSport]);

  const handleBookingConfirm = (slot: string) => {
    setActiveSlot(slot);
    setCheckoutTurf(selectedTurf);
    setSelectedTurf(null);
  };

  const handlePaymentSuccess = async () => {
    if (!checkoutTurf || !activeSlot || !user) return;
    const newBooking: Booking = {
      id: `CH-TXN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      turfId: checkoutTurf.id,
      turfName: checkoutTurf.name,
      time: activeSlot,
      date: 'Today',
      amount: checkoutTurf.pricePerHour,
      status: 'confirmed'
    };
    setBookings(prev => [newBooking, ...prev]);
    showNotification('Booking Confirmed!');
    setWhatsappTemplate(newBooking);

    const { error } = await supabase.from('bookings').insert([
      {
        id: newBooking.id,
        user_id: user.id,
        turf_id: newBooking.turfId,
        turf_name: newBooking.turfName,
        slot_time: newBooking.time,
        booking_date: newBooking.date,
        amount: newBooking.amount,
        status: newBooking.status
      }
    ]);

    if (error) {
      showNotification('Booking saved locally. Supabase sync failed.');
    }

    setCheckoutTurf(null);
    setActiveSlot(null);
  };

  const handleAddArea = () => {
    if (newAreaName.trim() && !regions.includes(newAreaName.trim())) {
      setRegions([...regions, newAreaName.trim()]);
      showNotification(`Local area "${newAreaName.trim()}" added.`);
      setNewAreaName('');
      setIsAddingArea(false);
    }
  };

  const handleCreateTurf = async (turf: Turf) => {
    const { data, error } = await supabase.from('turfs').insert([toTurfInsert(turf)]).select('*').single();

    if (error) {
      setTurfs(prev => [turf, ...prev]);
      showNotification('Turf saved locally. Supabase sync failed.');
      setShowAddTurf(false);
      return;
    }

    if (data) {
      setTurfs(prev => [toTurfModel(data as TurfRow), ...prev]);
    } else {
      setTurfs(prev => [turf, ...prev]);
    }
    setShowAddTurf(false);
    showNotification('Turf listed successfully.');
  };

  const handleAuthSubmit = async (
    mode: AuthMode,
    emailInput: string,
    password: string,
    profile?: { name: string; phone: string }
  ) => {
    const email = emailInput.trim().toLowerCase();
    setIsAuthSubmitting(true);
    if (mode === 'signup') {
      const name = profile?.name?.trim();
      const phone = profile?.phone?.trim();
      if (!name || !phone) {
        setIsAuthSubmitting(false);
        throw new Error('Name and phone are required for signup.');
      }
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            phone
          }
        }
      });
      setIsAuthSubmitting(false);
      if (error) throw error;
      return 'Account created. Please verify your email before signing in.';
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setIsAuthSubmitting(false);
    if (error) throw error;
    return null;
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    setShowMenu(false);
    if (error) {
      showNotification('Logout failed. Try again.');
      return;
    }
    showNotification('Logged out successfully.');
  };

  const handleDeleteTurf = async (turfId: string) => {
    if (!isAdmin) return;
    setIsDeletingTurfId(turfId);
    const { error } = await supabase.from('turfs').delete().eq('id', turfId);
    setIsDeletingTurfId(null);
    if (error) {
      showNotification('Delete failed. Admin permission or row may be missing.');
      return;
    }
    setTurfs(prev => prev.filter(t => t.id !== turfId));
    showNotification('Pitch deleted successfully.');
  };

  if (isAuthLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-slate-950 text-slate-200">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onSubmit={handleAuthSubmit} isSubmitting={isAuthSubmitting} />;
  }

  const displayName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    (user?.user_metadata?.name as string | undefined)?.trim() ||
    user?.email?.split('@')[0] ||
    'Player';
  const phone = (user?.user_metadata?.phone as string | undefined)?.trim() || '';

  return (
    <div className="h-full w-full flex flex-col bg-slate-950 text-slate-200 overflow-hidden font-sans selection:bg-cyan-500/30">
      {/* Navbar */}
      <nav className="shrink-0 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between z-50">
        <div onClick={() => setActiveTab('explore')}><Logo /></div>
        <div className="hidden lg:flex flex-1 max-w-lg mx-12">
          <div className="relative w-full group">
            <input 
              type="text" 
              placeholder="Search Chennai turfs..." 
              className="w-full bg-white/5 border border-white/10 px-12 py-3 rounded-2xl text-sm font-bold text-white focus:ring-2 focus:ring-cyan-500/50 focus:bg-white/10 focus:border-cyan-500/50 outline-none transition-all placeholder:text-slate-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
        </div>
        <div className="flex items-center gap-4 relative">
           <button 
             onClick={() => setShowMenu(!showMenu)}
             className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 ${showMenu ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'}`}
           >
             <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
               <path d="M12 13a1 1 0 100-2 1 1 0 000 2zM12 7a1 1 0 100-2 1 1 0 000 2zM12 19a1 1 0 100-2 1 1 0 000 2z" />
             </svg>
           </button>

           {showMenu && (
             <>
               <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
               <div className="absolute top-full right-0 mt-3 w-64 bg-slate-900/95 backdrop-blur-2xl rounded-[2rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200 z-50 p-2">
                 <div className="px-4 py-3 border-b border-white/5 mb-1">
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Menu</p>
                 </div>
                 <button 
                   onClick={() => { setShowAddTurf(true); setShowMenu(false); }}
                   className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-white/5 text-left transition-colors group"
                 >
                   <div className="w-8 h-8 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">
                     +
                   </div>
                   <div>
                      <p className="text-[11px] font-black text-white uppercase tracking-widest">List Pitch</p>
                      <p className="text-[9px] font-bold text-slate-500">Host a venue</p>
                   </div>
                 </button>
                 <button 
                   className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-white/5 text-left transition-colors group"
                 >
                   <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">
                     ?
                   </div>
                   <div>
                      <p className="text-[11px] font-black text-white uppercase tracking-widest">Help & Support</p>
                      <p className="text-[9px] font-bold text-slate-500">Get assistance</p>
                   </div>
                 </button>
                 <button
                   onClick={handleLogout}
                   className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-white/5 text-left transition-colors group"
                 >
                   <div className="w-8 h-8 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">
                     ↩
                   </div>
                   <div>
                     <p className="text-[11px] font-black text-white uppercase tracking-widest">Logout</p>
                     <p className="text-[9px] font-bold text-slate-500">Sign out from app</p>
                   </div>
                 </button>
               </div>
             </>
           )}
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          
          {activeTab === 'explore' && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
              {/* Hero Section */}
              <div className="relative rounded-[2.5rem] overflow-hidden mb-12 min-h-[300px] flex items-center border border-white/10 shadow-2xl group">
                 <div className="absolute inset-0">
                    <img src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=2000&auto=format&fit=crop" className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-[2s]" alt="hero" />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
                 </div>
                 <div className="relative z-10 p-8 md:p-12 max-w-2xl">
                    <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full mb-4 backdrop-blur-md">
                       <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                       </span>
                       <span className="text-[9px] font-black text-cyan-300 uppercase tracking-widest">Live in Chennai</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-none mb-6 italic uppercase drop-shadow-lg">
                      Chennai's <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-200">Pro Hub.</span>
                    </h1>
                    
                    <div className="flex flex-wrap gap-2 mb-8">
                        {['All', 'Football', 'Cricket', 'Badminton'].map(sport => (
                           <button 
                             key={sport}
                             onClick={() => setSelectedSport(sport)}
                             className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${selectedSport === sport ? 'bg-white text-slate-950 border-white' : 'bg-black/30 text-white/70 border-white/20 hover:bg-white/10'}`}
                           >
                              {sport}
                           </button>
                        ))}
                    </div>

                    <button className="bg-cyan-500 text-slate-950 px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20 active:scale-95">
                       Book Now
                    </button>
                 </div>
              </div>

              {/* Filters & Toggles */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-6">
                <div className="flex flex-wrap gap-2 items-center overflow-x-auto no-scrollbar w-full md:w-auto pb-2 md:pb-0">
                  {['All Areas', ...regions].map(region => (
                    <button
                      key={region}
                      onClick={() => setSelectedRegion(region)}
                      className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                        selectedRegion === region
                          ? 'bg-slate-800 text-white border-slate-700 shadow-lg shadow-black/20'
                          : 'bg-transparent border-white/10 text-slate-400 hover:border-white/30'
                      }`}
                    >
                      {region}
                    </button>
                  ))}
                  
                  {!isAddingArea ? (
                    <button onClick={() => setIsAddingArea(true)} className="px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-all">+ Locality</button>
                  ) : (
                    <div className="flex items-center gap-2 animate-in slide-in-from-right-4 duration-300">
                      <input 
                        autoFocus
                        type="text" 
                        placeholder="Local area..." 
                        className="px-4 py-2.5 bg-slate-900 border border-cyan-500/50 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none w-32 text-white"
                        value={newAreaName}
                        onChange={(e) => setNewAreaName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddArea()}
                      />
                      <button onClick={handleAddArea} className="p-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500">✓</button>
                      <button onClick={() => setIsAddingArea(false)} className="p-2 bg-slate-800 text-slate-400 rounded-lg">✕</button>
                    </div>
                  )}
                </div>

                <div className="flex bg-slate-900 p-1 rounded-xl border border-white/5 shadow-sm self-end md:self-auto shrink-0">
                  <button onClick={() => setViewMode('grid')} className={`px-5 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${viewMode === 'grid' ? 'bg-cyan-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>List</button>
                  <button onClick={() => setViewMode('map')} className={`px-5 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${viewMode === 'map' ? 'bg-cyan-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Map</button>
                </div>
              </div>
              
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTurfs.map(t => <TurfCard key={t.id} turf={t} onSelect={setSelectedTurf} />)}
                  {filteredTurfs.length === 0 && (
                    <div className="col-span-full py-32 text-center bg-slate-900/50 rounded-[2rem] border-2 border-dashed border-white/5">
                      <p className="text-slate-600 font-black text-xl uppercase tracking-tighter">No arenas listed in {selectedRegion}.</p>
                    </div>
                  )}
                </div>
              ) : (
                <TurfMapView turfs={filteredTurfs} onSelectTurf={setSelectedTurf} />
              )}
            </div>
          )}

          {activeTab === 'community' && <CommunityView />}
          {activeTab === 'profile' && <ProfileView bookings={bookings} displayName={displayName} email={user.email ?? ''} phone={phone} />}
          {activeTab === 'manager' && (
            <ManagerDashboard
              turfs={turfs}
              isAdmin={isAdmin}
              onDeleteTurf={handleDeleteTurf}
              isDeletingTurfId={isDeletingTurfId}
            />
          )}

        </div>
      </main>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-2xl border-t border-white/5 safe-bottom z-50">
        <div className="max-w-xl mx-auto px-6 py-4 flex items-center justify-between">
          {[
            { id: 'explore', icon: '⚽', label: 'Explore' },
            { id: 'community', icon: '🤝', label: 'Match' },
            { id: 'profile', icon: '👤', label: 'Profile' },
            { id: 'manager', icon: '🛠️', label: 'Manage' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AppTab)}
              className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${activeTab === tab.id ? 'text-cyan-400 scale-110' : 'text-slate-600 hover:text-slate-400'}`}
            >
              <div className={`text-2xl filter ${activeTab === tab.id ? 'drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'grayscale opacity-70'}`}>
                {tab.icon}
              </div>
              <span className="text-[8px] font-black uppercase tracking-widest">{tab.label}</span>
              {activeTab === tab.id && <div className="h-1 w-1 bg-cyan-400 rounded-full shadow-[0_0_8px_cyan]" />}
            </button>
          ))}
        </div>
      </div>

      {/* Modals */}
      {selectedTurf && <BookingModal turf={selectedTurf} onClose={() => setSelectedTurf(null)} onConfirm={handleBookingConfirm} />}
      {checkoutTurf && <PaymentGateway amount={checkoutTurf.pricePerHour} onSuccess={handlePaymentSuccess} onCancel={() => setCheckoutTurf(null)} />}
      {showAddTurf && <TurfFormModal regions={regions} onClose={() => setShowAddTurf(false)} onSubmit={handleCreateTurf} />}
      
      {whatsappTemplate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={() => setWhatsappTemplate(null)} />
          <div className="relative bg-[#075e54] w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-white/10">
            <div className="p-8 text-white flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#075e54] text-2xl font-black">T</div>
              <div>
                <h4 className="font-black text-lg">TurfEasy Chennai</h4>
                <p className="text-[10px] opacity-70 font-bold uppercase tracking-widest">Verified Booking</p>
              </div>
            </div>
            <div className="px-8 py-10 bg-[#0b141a] min-h-[300px]">
              <div className="bg-[#1f2c34] p-6 rounded-2xl shadow-sm text-slate-200 text-sm space-y-3 relative border border-white/5">
                <p className="font-black text-[#00a884] text-base mb-4">Confirmed! 🏟️</p>
                <p className="flex justify-between font-medium text-xs uppercase tracking-wider text-slate-400"><span>ID</span> <span className="font-bold text-white">{whatsappTemplate.id}</span></p>
                <p className="flex justify-between font-medium text-xs uppercase tracking-wider text-slate-400"><span>Arena</span> <span className="font-bold text-white">{whatsappTemplate.turfName}</span></p>
                <p className="flex justify-between font-medium text-xs uppercase tracking-wider text-slate-400"><span>Time</span> <span className="font-bold text-white">{whatsappTemplate.time}</span></p>
                <div className="pt-4 border-t border-white/10 flex items-center justify-between mt-4">
                   <span className="text-[#53bdeb] font-bold text-xs">Get Directions</span>
                   <span className="font-black text-[#00a884] text-xs px-2 py-1 bg-[#00a884]/20 rounded">PAID</span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setWhatsappTemplate(null)}
              className="w-full py-5 bg-[#00a884] text-slate-950 font-black uppercase tracking-widest text-xs hover:bg-[#029a7a]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {notification && (
        <div className="fixed top-32 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-12 duration-500">
          <div className="bg-slate-900 text-white px-8 py-4 rounded-full shadow-2xl flex items-center space-x-4 border border-cyan-500/30 shadow-cyan-500/20 backdrop-blur-xl">
            <div className="w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center text-slate-950 text-xs font-black">✓</div>
            <span className="font-bold text-xs uppercase tracking-widest">{notification}</span>
          </div>
        </div>
      )}

      {isDataLoading && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-[110] flex items-center justify-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-300">Syncing Supabase data...</p>
        </div>
      )}
    </div>
  );
};

// --- Sub-Views ---

const LoginPage = ({
  onSubmit,
  isSubmitting
}: {
  onSubmit: (
    mode: AuthMode,
    email: string,
    password: string,
    profile?: { name: string; phone: string }
  ) => Promise<string | null>;
  isSubmitting: boolean;
}) => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submitAuth = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const responseMessage = await onSubmit(
        mode,
        email,
        password,
        mode === 'signup' ? { name, phone } : undefined
      );
      if (responseMessage) {
        setMessage(responseMessage);
      }
    } catch (authError: any) {
      setError(authError?.message ?? 'Authentication failed. Please try again.');
    }
  };

  return (
    <div className="h-full w-full flex items-center justify-center bg-slate-950 p-6">
      <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
        <div className="mb-8">
          <p className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.4em] mb-2">Supabase Auth</p>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic">
            {mode === 'signin' ? 'Login' : 'Create Account'}
          </h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-2">Access your TurfEasy dashboard</p>
        </div>

        <form onSubmit={submitAuth} className="space-y-4">
          {mode === 'signup' && (
            <>
              <input
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Full Name"
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-cyan-500/60"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Phone Number"
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </>
          )}
          <input
            type="text"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-cyan-500/60"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password (min 6 chars)"
            className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-cyan-500/60"
          />

          {error && <p className="text-[10px] font-black uppercase tracking-wide text-rose-400">{error}</p>}
          {message && <p className="text-[10px] font-black uppercase tracking-wide text-emerald-400">{message}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-cyan-500 text-slate-950 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-cyan-400 transition-colors disabled:bg-slate-700 disabled:text-slate-400"
          >
            {isSubmitting ? 'Please wait...' : mode === 'signin' ? 'Login' : 'Sign Up'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin');
            setError(null);
            setMessage(null);
            setName('');
            setPhone('');
          }}
          className="mt-6 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-cyan-400"
        >
          {mode === 'signin' ? 'Need account? Sign up' : 'Have account? Login'}
        </button>
      </div>
    </div>
  );
};

const CommunityView = () => {
  const [activeView, setActiveView] = useState<'feed' | 'matches'>('feed');
  const [posts, setPosts] = useState<SocialPost[]>(INITIAL_SOCIAL_POSTS);

  const handleAddPost = (content: string) => {
    const newPost: SocialPost = {
      id: Math.random().toString(36).substr(2, 9),
      author: 'Current User',
      authorImage: 'https://i.pravatar.cc/150?u=current_user',
      content,
      likes: 0,
      comments: 0,
      time: 'Just now'
    };
    setPosts([newPost, ...posts]);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase italic">Community Pulse.</h1>
          <p className="text-slate-400 font-bold mt-2">Live from the Chennai sports scene.</p>
        </div>
        <div className="flex bg-slate-900 p-1 rounded-2xl border border-white/5 shadow-sm self-start md:self-auto">
          <button 
            onClick={() => setActiveView('feed')} 
            className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'feed' ? 'bg-cyan-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Social Feed
          </button>
          <button 
            onClick={() => setActiveView('matches')} 
            className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'matches' ? 'bg-cyan-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Open Matches
          </button>
        </div>
      </div>
      
      {/* Live Story Bar */}
      <div className="overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
         <div className="flex gap-4">
             <div className="flex flex-col items-center gap-2">
                 <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-2xl relative cursor-pointer hover:border-cyan-500 transition-colors">
                    +
                    <div className="absolute inset-0 bg-white/5 rounded-full" />
                 </div>
                 <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">My Story</span>
             </div>
             {INITIAL_TURFS.map(turf => (
                 <div key={turf.id} className="flex flex-col items-center gap-2 cursor-pointer group">
                     <div className={`w-16 h-16 rounded-full p-[2px] ${turf.demandLevel === 'High' ? 'bg-gradient-to-tr from-cyan-400 to-blue-600' : 'bg-slate-700'}`}>
                        <div className="w-full h-full rounded-full border-2 border-slate-950 overflow-hidden relative">
                           <img src={turf.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="story" />
                        </div>
                     </div>
                     <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide max-w-[64px] truncate">{turf.name.split(' ')[0]}</span>
                 </div>
             ))}
         </div>
      </div>
      
      {activeView === 'matches' ? (
        <div className="animate-in fade-in slide-in-from-left-4 duration-500 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {OPEN_GAMES.map(game => (
              <div key={game.id} className="bg-slate-900 border border-white/5 p-8 rounded-[2.5rem] hover:border-cyan-500/30 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-cyan-500/10 transition-colors" />
                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-cyan-500 group-hover:text-slate-950 transition-colors duration-500 shadow-lg">⚽</div>
                    <div>
                      <h4 className="font-black text-white text-xl tracking-tight leading-none mb-1">{game.turfName}</h4>
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">{game.date} • {game.time}</p>
                    </div>
                  </div>
                  <span className="bg-white/5 border border-white/10 text-cyan-400 text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">
                    {game.skillLevel}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-8 relative z-10">
                  <div className="flex items-center gap-4">
                     <div className="flex -space-x-3">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="w-10 h-10 bg-slate-800 border-2 border-slate-900 rounded-xl overflow-hidden shadow-lg">
                            <img src={`https://i.pravatar.cc/100?u=${game.id}${i}`} alt="player" />
                          </div>
                        ))}
                        <div className="w-10 h-10 bg-slate-800 border-2 border-slate-900 rounded-xl flex items-center justify-center text-[10px] font-black text-white shadow-lg">+{game.playersJoined - 3}</div>
                     </div>
                     <div className="h-8 w-px bg-white/10" />
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Squad: <span className="text-white">{game.playersJoined}/{game.totalCapacity}</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Entry Fee</p>
                    <p className="text-lg font-black text-white tracking-tighter">₹250 <span className="text-[10px] text-slate-500 font-bold">/ PP</span></p>
                  </div>
                </div>
                <button className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-black text-xs uppercase tracking-[0.3em] hover:bg-cyan-500 hover:text-slate-950 hover:border-cyan-500 transition-all active:scale-95">Join Lobby</button>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-br from-cyan-600 to-cyan-800 p-12 rounded-[3rem] text-white flex flex-col lg:flex-row items-center justify-between gap-12 relative overflow-hidden shadow-2xl shadow-cyan-900/50">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
             <div className="max-w-xl relative z-10 text-center lg:text-left">
                <h3 className="text-3xl font-black uppercase italic tracking-tighter mb-4">Chennai Team Finder</h3>
                <p className="text-cyan-100 text-lg font-medium leading-relaxed">Looking for a professional squad or just need a 5th man? Connect with top-tier talent in the city.</p>
             </div>
             <div className="flex bg-slate-950/20 backdrop-blur-xl p-2 rounded-[2rem] border border-white/10 shadow-xl relative z-10 shrink-0">
                <button className="px-8 py-4 bg-white text-slate-950 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest shadow-xl transition-all active:scale-95">Looking for Squad</button>
                <button className="px-8 py-4 text-cyan-100 text-[10px] font-black uppercase tracking-widest hover:text-white">Join a Team</button>
             </div>
          </div>
        </div>
      ) : (
        <SocialFeed posts={posts} onAddPost={handleAddPost} />
      )}
    </div>
  );
};

const SocialFeed = ({ posts, onAddPost }: { posts: SocialPost[], onAddPost: (content: string) => void }) => {
  const [newPostContent, setNewPostContent] = useState('');

  const handlePost = () => {
    if (!newPostContent.trim()) return;
    onAddPost(newPostContent);
    setNewPostContent('');
  };

  return (
  <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
    <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-white/5 shadow-lg flex items-center gap-4 group">
       <div className="w-12 h-12 bg-slate-800 rounded-full overflow-hidden flex-shrink-0 border border-white/10">
          <img src="https://i.pravatar.cc/150?u=current_user" alt="current user" />
       </div>
       <input 
        type="text" 
        placeholder="Share your game highlight..." 
        className="flex-1 bg-slate-950 border border-white/5 px-6 py-4 rounded-2xl text-xs font-bold focus:border-cyan-500/50 text-white outline-none transition-all placeholder:text-slate-600"
        value={newPostContent}
        onChange={(e) => setNewPostContent(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handlePost()}
       />
       <button 
        onClick={handlePost}
        disabled={!newPostContent.trim()}
        className="bg-cyan-500 text-slate-950 p-4 rounded-2xl shadow-lg shadow-cyan-500/20 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 hover:bg-cyan-400"
       >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
       </button>
    </div>

    {posts.map(post => (
      <div key={post.id} className="bg-slate-900 rounded-[3rem] border border-white/5 overflow-hidden shadow-lg hover:border-cyan-500/30 transition-all duration-500 group relative">
         <div className="p-6">
            <div className="flex items-center justify-between mb-4">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-800 shadow-lg relative">
                     <img src={post.authorImage} alt={post.author} className="w-full h-full object-cover" />
                     <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full"></div>
                  </div>
                  <div>
                     <h4 className="font-black text-white text-sm uppercase tracking-tight leading-none mb-1">{post.author}</h4>
                     {post.turfName && (
                        <p className="text-[10px] text-cyan-400 font-bold flex items-center gap-1">
                           <span className="opacity-70">Played at</span> 
                           <span className="uppercase tracking-wide">{post.turfName}</span>
                        </p>
                     )}
                     <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mt-0.5">{post.time}</p>
                  </div>
               </div>
               <button className="p-2 text-slate-600 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"></path></svg>
               </button>
            </div>
            
            <p className="text-slate-300 text-sm font-medium leading-relaxed mb-4">{post.content}</p>

            {post.isRecruiting && (
               <div className="bg-slate-950/50 border border-white/5 p-4 rounded-2xl mb-4 flex items-center justify-between backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                     <div className="flex -space-x-2">
                        {[1,2].map(i => <div key={i} className="w-6 h-6 rounded-full bg-slate-800 border border-slate-900" />)}
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-white uppercase tracking-wide">Looking for players</p>
                        <p className="text-[9px] text-slate-500 font-bold">{post.spotsOpen || 1} spots remaining</p>
                     </div>
                  </div>
                  <button className="bg-cyan-500 text-slate-950 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-cyan-500/20 active:scale-95 transition-all hover:bg-cyan-400">Join Match</button>
               </div>
            )}
         </div>

         {post.image && (
            <div className="w-full aspect-[4/3] bg-slate-950 relative">
                <img src={post.image} className="w-full h-full object-cover" alt="post content" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-50" />
            </div>
         )}

         <div className="p-6 flex items-center justify-between bg-slate-900 relative z-10">
            <div className="flex items-center gap-6">
               <button className="flex items-center gap-2 group/btn">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 group-hover/btn:bg-rose-500/10 group-hover/btn:text-rose-500 transition-all">
                     <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"></path></svg>
                  </div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover/btn:text-white">{post.likes}</span>
               </button>
               <button className="flex items-center gap-2 group/btn">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 group-hover/btn:bg-cyan-500/10 group-hover/btn:text-cyan-400 transition-all">
                     <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd"></path></svg>
                  </div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover/btn:text-white">{post.comments}</span>
               </button>
            </div>
            <button className="text-[9px] font-black text-slate-500 uppercase tracking-widest hover:text-cyan-400 transition-colors flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path></svg>
                Share
            </button>
         </div>
      </div>
    ))}
  </div>
  );
};

const ProfileView = ({
  bookings,
  displayName,
  email,
  phone
}: {
  bookings: Booking[];
  displayName: string;
  email: string;
  phone: string;
}) => {
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('') || 'P';

  return (
  <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
    <div className="bg-slate-900 p-10 rounded-[3rem] border border-white/5 flex flex-col md:flex-row items-center gap-10 shadow-lg relative overflow-hidden">
       <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full -mr-32 -mt-32 blur-3xl" />
       <div className="relative">
         <div className="w-32 h-32 bg-slate-800 rounded-[2rem] flex items-center justify-center text-4xl text-white font-black shadow-2xl relative border-4 border-slate-700 group">
            {initials}
            <div className="absolute -bottom-3 -right-3 bg-cyan-500 text-slate-900 p-3 rounded-2xl shadow-xl border-4 border-slate-900 animate-bounce">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
            </div>
         </div>
       </div>
       <div className="flex-1 text-center md:text-left">
          <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">{displayName}</h2>
          <div className="flex items-center justify-center md:justify-start gap-4 mb-6">
             <span className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em]">Elite Striker</span>
             <div className="h-4 w-px bg-white/10" />
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">{PLAYER_STATS.skillLevel} Level</span>
          </div>
          <div className="flex flex-col gap-1 mb-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{email}</p>
            {phone && <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{phone}</p>}
          </div>
          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
             {PLAYER_STATS.badges.map(b => (
               <div key={b.name} className={`bg-slate-800 border border-white/5 text-slate-300 px-5 py-2 rounded-xl text-[9px] font-black uppercase flex items-center gap-2 shadow hover:translate-y-[-2px] transition-transform`}>
                 <span className="text-sm">{b.icon}</span> {b.name}
               </div>
             ))}
          </div>
       </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
       <div className="bg-slate-900 border border-white/5 p-10 rounded-[3rem] shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-[100px] group-hover:bg-cyan-500/10 transition-all duration-700" />
          <p className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.4em] mb-6">Rewards Tier</p>
          <div className="flex items-end justify-between mb-8">
             <div>
                <span className="text-6xl font-black tracking-tighter text-white">{REWARDS.currentBalance}</span>
                <span className="text-[10px] font-bold text-slate-500 ml-4 uppercase tracking-widest">Points</span>
             </div>
             <button className="bg-white/10 text-white px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-cyan-500 hover:text-slate-950 transition-all border border-white/5">Redeem</button>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
             <div className="bg-cyan-500 h-full rounded-full shadow-[0_0_15px_rgba(6,182,212,0.5)]" style={{ width: `${REWARDS.nextTierProgress}%` }} />
          </div>
          <p className="text-[8px] text-slate-500 font-bold uppercase mt-4 tracking-[0.3em] text-right">Gold Tier: 65%</p>
       </div>

       <div className="bg-slate-900 border border-white/5 p-10 rounded-[3rem] shadow-lg">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8">Arena Passes</h4>
          <div className="space-y-4">
             {SUBSCRIPTIONS.map(s => (
                <div key={s.id} className="flex items-center justify-between p-5 bg-slate-950 rounded-[2rem] border border-white/5 hover:border-cyan-500/30 transition-colors">
                   <div className="flex items-center gap-5">
                      <span className="text-3xl">{s.icon}</span>
                      <div>
                         <h5 className="text-[11px] font-black text-white uppercase leading-none mb-1">{s.name}</h5>
                         <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Active • 12 Days Left</p>
                      </div>
                   </div>
                   <button className="text-[9px] font-black text-cyan-500 uppercase underline tracking-widest">Renew</button>
                </div>
             ))}
          </div>
       </div>
    </div>

    <div>
       <h3 className="text-2xl font-black text-white mb-8 uppercase tracking-tighter italic">Match Chronicle</h3>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookings.map(b => (
             <div key={b.id} className="bg-slate-900 p-6 rounded-[2.5rem] border border-white/5 flex justify-between items-center shadow-sm hover:border-cyan-500/20 transition-all">
                <div className="flex items-center gap-5">
                   <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-xl shadow-inner">🏆</div>
                   <div>
                      <h4 className="font-black text-white text-base uppercase tracking-tight leading-none mb-1.5">{b.turfName}</h4>
                      <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{b.date} • {b.time}</p>
                   </div>
                </div>
                <div className="text-right">
                   <p className="text-base font-black text-white tracking-tighter">₹{b.amount}</p>
                   <span className="text-[7px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">CONFIRMED</span>
                </div>
             </div>
          ))}
          {bookings.length === 0 && (
             <div className="col-span-full py-16 text-center bg-slate-900/50 rounded-[2.5rem] border-2 border-dashed border-white/5">
                <p className="text-slate-600 font-black uppercase text-xs tracking-widest">No match records in Chennai yet.</p>
             </div>
          )}
       </div>
    </div>
  </div>
  );
};

const ManagerDashboard = ({
  turfs,
  isAdmin,
  onDeleteTurf,
  isDeletingTurfId
}: {
  turfs: Turf[];
  isAdmin: boolean;
  onDeleteTurf: (turfId: string) => void;
  isDeletingTurfId: string | null;
}) => (
  <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase italic">Control.</h1>
        <p className="text-slate-400 font-bold mt-2">Manage your Chennai pitch operations.</p>
      </div>
      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest animate-pulse shadow-lg ${isAdmin ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 shadow-emerald-900/20' : 'bg-rose-500/20 text-rose-400 border border-rose-500/20 shadow-rose-900/20'}`}>
        {isAdmin ? 'Admin View' : 'Manager View'}
      </span>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
       {[
         { label: 'Today Revenue', value: '₹14,500', trend: '+12% vs yesterday', color: 'text-cyan-400' },
         { label: 'Active Slots', value: '18 / 24', trend: 'High Velocity', color: 'text-orange-400' },
         { label: 'City Ranking', value: '#3 in Chennai', trend: 'Top Tier', color: 'text-blue-400' }
       ].map(stat => (
          <div key={stat.label} className="bg-slate-900 p-8 rounded-[2.5rem] border border-white/5 shadow-lg relative group overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700" />
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 relative z-10">{stat.label}</p>
             <h3 className="text-4xl font-black text-white mb-4 tracking-tighter relative z-10">{stat.value}</h3>
             <span className={`text-[9px] font-black uppercase tracking-widest relative z-10 ${stat.color}`}>{stat.trend}</span>
          </div>
       ))}
    </div>

    <div className="bg-slate-900 border border-white/5 p-10 rounded-[3rem] shadow-lg">
       <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
          <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Pricing Engine</h3>
          <div className="flex gap-4">
             <button className="bg-white text-slate-950 px-8 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">Save Changes</button>
             <button className="bg-slate-800 text-slate-400 px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all">History</button>
          </div>
       </div>
       <div className="space-y-6">
          {turfs.map(turf => (
             <div key={turf.id} className="p-6 bg-slate-950 rounded-[2.5rem] border border-white/5 flex flex-col xl:flex-row items-center justify-between gap-8 group transition-all hover:border-cyan-500/30">
                <div className="flex items-center gap-6 w-full xl:w-auto">
                   <div className="w-20 h-20 rounded-[2rem] overflow-hidden shadow-xl relative">
                      <img src={turf.image} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700" alt="venue" />
                   </div>
                   <div>
                      <h4 className="font-black text-white text-lg uppercase tracking-tighter leading-none mb-1.5">{turf.name}</h4>
                      <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{turf.region} Sector</p>
                      <div className="flex gap-2 mt-3">
                         {turf.sports.map(s => <span key={s} className="bg-white/5 px-2 py-0.5 rounded text-[8px] font-black uppercase text-slate-400 border border-white/5">{s}</span>)}
                      </div>
                   </div>
                </div>
                
                <div className="flex flex-wrap gap-4 items-center w-full xl:w-auto justify-between xl:justify-start">
                   <div className="bg-slate-900 p-4 rounded-xl border border-white/5 shadow-sm flex-1 min-w-[120px]">
                      <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Base Hourly</p>
                      <div className="flex items-center">
                         <span className="text-slate-500 font-bold mr-1">₹</span>
                         <input type="number" defaultValue={turf.pricePerHour} className="w-full bg-transparent text-base font-black text-white outline-none" />
                      </div>
                   </div>
                   <div className="bg-slate-900 p-4 rounded-xl border border-white/5 shadow-sm flex-1 min-w-[120px]">
                      <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Peak Multiplier</p>
                      <div className="flex items-center">
                         <span className="text-slate-500 font-bold mr-1">₹</span>
                         <input type="number" defaultValue={turf.peakPrice || (turf.pricePerHour * 1.25)} className="w-full bg-transparent text-base font-black text-cyan-400 outline-none" />
                      </div>
                   </div>
                   <div className="flex flex-col items-center gap-2">
                      <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Auto-Scale</p>
                      <button className={`w-12 h-6 rounded-full transition-all relative ${turf.demandLevel === 'High' ? 'bg-cyan-500 shadow-lg shadow-cyan-500/20' : 'bg-slate-800'}`}>
                         <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${turf.demandLevel === 'High' ? 'left-7' : 'left-1'}`} />
                      </button>
                   </div>
                   {isAdmin && (
                     <button
                       onClick={() => onDeleteTurf(turf.id)}
                       disabled={isDeletingTurfId === turf.id}
                       className="px-4 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 disabled:opacity-50"
                     >
                       {isDeletingTurfId === turf.id ? 'Deleting...' : 'Delete Pitch'}
                     </button>
                   )}
                </div>
             </div>
          ))}
       </div>
    </div>
  </div>
);

export default App;
