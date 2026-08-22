import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Settings as SettingsIcon, Shield, Bell, Lock } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const { showSuccess } = useToast();

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);

  const handleSave = (e) => {
    e.preventDefault();
    showSuccess('Account preferences saved! ⚙️');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar />

      <main className="flex-1 space-y-6 min-w-0">
        
        <div className="glass-panel rounded-3xl p-6 border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <SettingsIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Account Settings</h1>
              <p className="text-xs text-slate-400">Configure notifications, security, and profile preferences.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="glass-card p-6 rounded-2xl border border-slate-800 space-y-6">
          
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Notifications & Alerts
            </h3>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <span className="text-xs font-semibold text-white block">Email Notifications</span>
                <span className="text-[11px] text-slate-400">Receive email updates for new swap requests and session invites.</span>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <span className="text-xs font-semibold text-white block">Chat Sound Alerts</span>
                <span className="text-[11px] text-slate-400">Play sound effect when receiving real-time socket messages.</span>
              </div>
              <input
                type="checkbox"
                checked={soundAlerts}
                onChange={(e) => setSoundAlerts(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl gradient-bg text-xs font-bold text-white shadow-lg shadow-indigo-500/20"
            >
              Save Preferences
            </button>
          </div>

        </form>

      </main>
    </div>
  );
};

export default Settings;
