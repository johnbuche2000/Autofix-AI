import React from 'react';
import { User, Vehicle } from '../types';
import { User as UserIcon, Bell, Shield, HelpCircle, LogOut, ChevronRight, Settings } from 'lucide-react';

interface Props {
  user: User | null;
  vehicle: Vehicle | null;
  onLogout: () => void;
}

const Account: React.FC<Props> = ({ user, vehicle, onLogout }) => {
  return (
    <div className="flex flex-col h-full bg-dark-bg p-4 overflow-y-auto no-scrollbar pb-24 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-2">Account & Settings</h1>
        <p className="text-slate-400 text-sm">Manage your profile and preferences.</p>
      </div>

      {/* Profile Card */}
      <div className="bg-dark-card border border-slate-700 rounded-2xl p-6 mb-6 flex items-center gap-4">
        <div className="w-16 h-16 bg-gradient-to-br from-brand-500 to-brand-700 rounded-full flex items-center justify-center text-xl font-bold text-white shadow-lg">
          {user?.name.charAt(0) || 'U'}
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">{user?.name || 'Guest User'}</h2>
          <p className="text-sm text-slate-400">{user?.email || 'guest@example.com'}</p>
          <span className="inline-block mt-2 text-xs bg-brand-900/40 text-brand-400 px-2 py-0.5 rounded border border-brand-500/20">
            Premium Member
          </span>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 pl-2">Preferences</h3>
          <div className="bg-dark-card border border-slate-700 rounded-xl overflow-hidden divide-y divide-slate-700">
            <button className="w-full flex items-center justify-between p-4 hover:bg-slate-800 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="bg-slate-800 p-2 rounded-lg group-hover:bg-brand-900/20 transition-colors">
                  <Bell className="w-5 h-5 text-slate-400 group-hover:text-brand-500" />
                </div>
                <div className="text-left">
                  <span className="block text-sm font-medium text-slate-200">Notifications</span>
                  <span className="block text-xs text-slate-500">Service reminders & updates</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
            
            <button className="w-full flex items-center justify-between p-4 hover:bg-slate-800 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="bg-slate-800 p-2 rounded-lg group-hover:bg-brand-900/20 transition-colors">
                  <Settings className="w-5 h-5 text-slate-400 group-hover:text-brand-500" />
                </div>
                <div className="text-left">
                  <span className="block text-sm font-medium text-slate-200">App Settings</span>
                  <span className="block text-xs text-slate-500">Units, Theme, Language</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 pl-2">Support</h3>
          <div className="bg-dark-card border border-slate-700 rounded-xl overflow-hidden divide-y divide-slate-700">
             <button className="w-full flex items-center justify-between p-4 hover:bg-slate-800 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="bg-slate-800 p-2 rounded-lg group-hover:bg-brand-900/20 transition-colors">
                  <Shield className="w-5 h-5 text-slate-400 group-hover:text-brand-500" />
                </div>
                <div className="text-left">
                  <span className="block text-sm font-medium text-slate-200">Privacy & Security</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-slate-800 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="bg-slate-800 p-2 rounded-lg group-hover:bg-brand-900/20 transition-colors">
                  <HelpCircle className="w-5 h-5 text-slate-400 group-hover:text-brand-500" />
                </div>
                <div className="text-left">
                  <span className="block text-sm font-medium text-slate-200">Help & Support</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </section>

        <button 
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-xl border border-red-900/30 bg-red-950/10 text-red-500 hover:bg-red-950/20 transition-colors font-medium text-sm"
        >
          <LogOut className="w-5 h-5" /> Sign Out
        </button>

        <div className="text-center pt-4">
             <p className="text-xs text-slate-600">Version 1.2.0 • Build 8432</p>
        </div>
      </div>
    </div>
  );
};

export default Account;