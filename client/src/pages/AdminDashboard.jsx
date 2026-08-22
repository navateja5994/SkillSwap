import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ShieldCheck, Users, BookOpen, Calendar, Trash2, Award, Star } from 'lucide-react';
import API from '../services/api';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [stats, setStats] = useState({});
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statRes, userRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/users')
      ]);

      setStats(statRes.data || {});
      setUsersList(userRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user from SkillSwap?')) return;

    try {
      await API.delete(`/admin/users/${id}`);
      showSuccess('User account removed by admin');
      fetchAdminData();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to remove user');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        <Sidebar />
        <div className="flex-1 p-12 text-center text-rose-400 font-bold">
          Access Denied. Admin privilege required.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar />

      <main className="flex-1 space-y-6 min-w-0">
        
        {/* Header */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">SkillSwap Administration Control</h1>
              <p className="text-xs text-slate-300">System metrics overview, active user moderation, and platform statistics.</p>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Total Registered Users</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-indigo-400 font-mono">{stats.totalUsers || 0}</span>
              <Users className="w-5 h-5 text-indigo-500/40" />
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Total Skills Tagged</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-emerald-400 font-mono">{stats.totalSkills || 0}</span>
              <BookOpen className="w-5 h-5 text-emerald-500/40" />
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Scheduled Sessions</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-purple-400 font-mono">{stats.totalSessions || 0}</span>
              <Calendar className="w-5 h-5 text-purple-500/40" />
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Successful Connections</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-amber-400 font-mono">{stats.totalConnections || 0}</span>
              <Award className="w-5 h-5 text-amber-500/40" />
            </div>
          </div>
        </div>

        {/* User Management Table */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800">
          <h3 className="text-sm font-bold text-white mb-4">Registered Users Management</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Rating</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {usersList.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="p-3 flex items-center gap-2">
                      <img
                        src={u.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                        alt={u.name}
                        className="w-7 h-7 rounded-lg object-cover"
                      />
                      <div>
                        <span className="font-bold text-white block">{u.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">@{u.username}</span>
                      </div>
                    </td>
                    <td className="p-3 text-slate-300 font-mono">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                        u.role === 'admin' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-amber-400">⭐ {u.rating?.toFixed(1) || '5.0'}</td>
                    <td className="p-3">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-1.5 rounded-lg bg-rose-950/60 text-rose-400 hover:bg-rose-900 border border-rose-500/30 transition-colors"
                          title="Remove user"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;
