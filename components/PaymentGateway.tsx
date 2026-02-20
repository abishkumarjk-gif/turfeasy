
import React, { useState } from 'react';

interface PaymentGatewayProps {
  amount: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export const PaymentGateway: React.FC<PaymentGatewayProps> = ({ amount, onSuccess, onCancel }) => {
  const [method, setMethod] = useState<'upi' | 'card' | 'venue'>('upi');
  const [selectedUpi, setSelectedUpi] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePay = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSuccess();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl" onClick={onCancel} />
      <div className="relative bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-12 duration-500 border border-white/10">
        <div className="bg-cyan-600 p-10 text-white text-center">
          <h2 className="text-3xl font-black italic uppercase tracking-tighter">SECURE PAY</h2>
          <p className="text-cyan-200 text-[10px] font-black uppercase tracking-[0.4em] mt-1">Encrypted Payment Protocol</p>
          <div className="mt-8">
            <span className="text-5xl font-black tracking-tighter">₹{amount}</span>
            <span className="text-[10px] font-bold text-white/60 ml-3 uppercase">Total Due</span>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Method Tabs */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5">
            {['upi', 'card', 'venue'].map(m => (
              <button 
                key={m}
                onClick={() => setMethod(m as any)}
                className={`flex-1 py-3 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${method === m ? 'bg-slate-800 text-cyan-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {m === 'venue' ? 'On Site' : m}
              </button>
            ))}
          </div>

          {method === 'upi' && (
            <div className="grid grid-cols-3 gap-4 animate-in fade-in duration-300">
              {[
                { id: 'gpay', name: 'GPay', icon: '🔵' },
                { id: 'phonepe', name: 'PhonePe', icon: '🟣' },
                { id: 'paytm', name: 'Paytm', icon: '🔵' }
              ].map(upi => (
                <button
                  key={upi.id}
                  onClick={() => setSelectedUpi(upi.id)}
                  className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${selectedUpi === upi.id ? 'border-cyan-500 bg-cyan-500/10 shadow-lg' : 'border-slate-800 hover:border-cyan-500/30 bg-slate-950'}`}
                >
                  <span className="text-2xl mb-2 grayscale opacity-70">{upi.icon}</span>
                  <span className="text-[8px] font-black uppercase text-slate-300">{upi.name}</span>
                </button>
              ))}
            </div>
          )}

          {method === 'card' && (
            <div className="space-y-4 animate-in fade-in duration-300">
               <input type="text" placeholder="Card Number" className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold text-white outline-none focus:border-cyan-500/50" />
               <div className="flex gap-4">
                  <input type="text" placeholder="MM/YY" className="w-1/2 px-5 py-4 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold text-white outline-none focus:border-cyan-500/50" />
                  <input type="text" placeholder="CVV" className="w-1/2 px-5 py-4 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold text-white outline-none focus:border-cyan-500/50" />
               </div>
            </div>
          )}

          {method === 'venue' && (
            <div className="text-center py-6 animate-in fade-in duration-300">
               <p className="text-[11px] font-black text-white uppercase">Pay At Venue Protocol</p>
               <p className="text-[9px] text-slate-500 font-bold uppercase mt-2 italic leading-relaxed">Booking will be held for 15 mins. <br/>Kindly pay at the reception counter.</p>
            </div>
          )}

          <button
            onClick={handlePay}
            disabled={loading || (method === 'upi' && !selectedUpi)}
            className="w-full py-5 bg-white text-slate-950 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-cyan-500 hover:text-white transition-all shadow-xl disabled:bg-slate-800 disabled:text-slate-600 active:scale-95"
          >
            {loading ? 'Processing...' : method === 'venue' ? 'Reserve Now' : 'Authorize Payment'}
          </button>
          
          <div className="flex items-center justify-center gap-2 opacity-20 grayscale invert">
             <img src="https://upload.wikimedia.org/wikipedia/commons/2/24/Visa.svg" className="h-3" alt="visa" />
             <img src="https://upload.wikimedia.org/wikipedia/commons/4/41/Visa_Debit_logo.svg" className="h-3" alt="debit" />
             <div className="h-4 w-px bg-slate-400" />
             <span className="text-[8px] font-black">PCI DSS COMPLIANT</span>
          </div>
        </div>
      </div>
    </div>
  );
};
