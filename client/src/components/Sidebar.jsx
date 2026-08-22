import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Compass, 
  Sparkles, 
  Users, 
  MessageSquare, 
  Calendar, 
  Star, 
  User, 
  Settings, 
  ShieldCheck 
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Explore Skills', path: '/explore', icon: Compass },
    { name: 'Smart Matches', path: '/matches', icon: Sparkles, badge: 'AI' },
    { name: 'Connections', path: '/connections', icon: Users },
    { name: 'Messages', path: '/messages', icon: MessageSquare },
    { name: 'Learning Sessions', path: '/sessions', icon: Calendar },
    { name: 'Reviews & Feedback', path: '/reviews', icon: Star },
    { name: 'My Profile', path: `/profile/${user._id}`, icon: User },
    { name: 'Account Settings', path: '/settings', icon: Settings },
  ];

  if (user.role === 'admin') {
    links.push({ name: 'Admin Panel', path: '/admin', icon: ShieldCheck, admin: true });
  }

  return (
    <aside className="w-64 glass-panel rounded-2xl p-4 hidden md:block shrink-0 h-[calc(100vh-6rem)] sticky top-20 border border-slate-800">
      <div className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : link.admin ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{link.name}</span>
              </div>
              {link.badge && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {link.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* User Stats Card in Sidebar */}
      <div className="mt-8 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="font-semibold text-slate-300">My Swap Stats</span>
          <span className="text-amber-400 font-bold">⭐ {user.rating?.toFixed(1) || '5.0'}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
          <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800">
            <span className="block text-indigo-400 font-bold">{user.skillsToTeach?.length || 0}</span>
            <span className="text-slate-400 text-[10px]">Teaches</span>
          </div>
          <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800">
            <span className="block text-emerald-400 font-bold">{user.skillsToLearn?.length || 0}</span>
            <span className="text-slate-400 text-[10px]">Learns</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
