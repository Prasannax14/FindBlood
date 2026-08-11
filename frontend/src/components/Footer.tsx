import React from 'react';
import { Heart, ShieldCheck, MapPin, AlertCircle } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand & Tagline */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blood-600 flex items-center justify-center text-white">
                <Heart className="w-5 h-5 fill-white" />
              </div>
              <span className="font-extrabold text-xl text-white">Find<span className="text-blood-500">Blood</span></span>
            </div>
            <p className="text-sm font-semibold text-slate-400">
              Find blood. Save lives.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              A dedicated Tamil Nadu platform connecting blood donors, seekers, hospitals, and blood banks during normal and emergency requirements.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Quick Actions</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('find-blood')} className="hover:text-blood-400 transition-colors">Search Available Donors</button>
              </li>
              <li>
                <button onClick={() => onNavigate('create-request')} className="hover:text-blood-400 transition-colors">Post a Blood Request</button>
              </li>
              <li>
                <button onClick={() => onNavigate('create-request')} className="text-blood-400 font-bold hover:underline flex items-center gap-1">
                  <span>🆘 Emergency Request</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('landing')} className="hover:text-blood-400 transition-colors">How FindBlood Works</button>
              </li>
            </ul>
          </div>

          {/* Col 3: Tamil Nadu Coverage */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blood-500" />
              Coverage Area
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Serving all 38 districts across Tamil Nadu including Chennai, Coimbatore, Salem, Madurai, Tiruchirappalli, Erode, Tiruppur, and Vellore.
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified TN Hospital Network
              </span>
            </div>
          </div>

          {/* Col 4: Important Medical Disclaimer */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              Medical Disclaimer
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              FindBlood is a communication and matching platform. It does not provide medical advice or evaluate blood donation eligibility. Donors must be evaluated according to medical guidelines by qualified professionals.
            </p>
          </div>

        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} FindBlood Tamil Nadu. Built for public welfare.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-400">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400">Terms of Service</a>
            <a href="#" className="hover:text-slate-400">Hospital Partnerships</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
