import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ScheduleModal from '../components/ScheduleModal';
import RatingStars from '../components/RatingStars';
import SkillBadge from '../components/SkillBadge';
import { useToast } from '../context/ToastContext';
import { Users, Check, X as XIcon, MessageSquare, Calendar, ArrowUpRight, Clock } from 'lucide-react';
import API from '../services/api';

const Connections = () => {
  const [activeTab, setActiveTab] = useState('connections'); // 'connections' | 'received' | 'sent'
  const [connections, setConnections] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [scheduleTarget, setScheduleTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [connRes, recRes, sentRes] = await Promise.all([
        API.get('/connections/my-connections'),
        API.get('/connections/received'),
        API.get('/connections/sent')
      ]);

      setConnections(connRes.data || []);
      setReceivedRequests(recRes.data || []);
      setSentRequests(sentRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await API.put(`/connections/${id}/accept`);
      showSuccess('Connection accepted! You can now chat and schedule sessions.');
      fetchAll();
    } catch (err) {
      showError('Failed to accept request');
    }
  };

  const handleReject = async (id) => {
    try {
      await API.put(`/connections/${id}/reject`);
      showSuccess('Connection request rejected');
      fetchAll();
    } catch (err) {
      showError('Failed to reject request');
    }
  };

  const handleCancel = async (id) => {
    try {
      await API.put(`/connections/${id}/cancel`);
      showSuccess('Request cancelled');
      fetchAll();
    } catch (err) {
      showError('Failed to cancel request');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar />

      <main className="flex-1 space-y-6 min-w-0">
        
        {/* Header */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">SkillSwap Connections</h1>
              <p className="text-xs text-slate-400">Manage active partners, incoming requests, and pending proposals.</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('connections')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'connections'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
            }`}
          >
            Active Connections ({connections.length})
          </button>
          <button
            onClick={() => setActiveTab('received')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all relative ${
              activeTab === 'received'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
            }`}
          >
            Received Requests ({receivedRequests.length})
            {receivedRequests.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                {receivedRequests.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'sent'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
            }`}
          >
            Sent Proposals ({sentRequests.length})
          </button>
        </div>

        {/* Tab Contents */}
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading connections...</div>
        ) : (
          <>
            {/* Active Connections Tab */}
            {activeTab === 'connections' && (
              connections.length === 0 ? (
                <div className="glass-card p-12 rounded-3xl text-center border border-slate-800">
                  <p className="text-xs text-slate-400">No active connections yet. Explore skills to send swap proposals!</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {connections.map((c) => (
                    <div key={c.connectionId} className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
                      <div className="flex items-start gap-4">
                        <img
                          src={c.partner?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                          alt={c.partner?.name}
                          className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/30"
                        />
                        <div className="min-w-0 flex-1">
                          <Link to={`/profile/${c.partner?._id}`} className="font-bold text-white hover:text-indigo-400 text-sm truncate block">
                            {c.partner?.name}
                          </Link>
                          <p className="text-xs text-slate-400 font-medium">{c.partner?.profession || 'Developer'}</p>
                          <div className="mt-1">
                            <RatingStars rating={c.partner?.rating} />
                          </div>
                        </div>
                      </div>

                      {/* Taught skills */}
                      <div className="space-y-1">
                        <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Teaches:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {c.partner?.skillsToTeach?.map((st, i) => (
                            <SkillBadge key={i} name={st.name} level={st.level} type="teach" />
                          ))}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                        <Link
                          to={`/messages?user=${c.partner?._id}`}
                          className="flex-1 py-2 rounded-xl gradient-bg text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/20"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Chat
                        </Link>
                        <button
                          onClick={() => setScheduleTarget(c.partner)}
                          className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5"
                        >
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          Schedule Session
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* Received Requests Tab */}
            {activeTab === 'received' && (
              receivedRequests.length === 0 ? (
                <div className="glass-card p-12 rounded-3xl text-center border border-slate-800">
                  <p className="text-xs text-slate-400">No pending incoming connection requests.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {receivedRequests.map((req) => (
                    <div key={req._id} className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <img
                          src={req.sender?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                          alt={req.sender?.name}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        <div>
                          <h4 className="text-sm font-bold text-white">{req.sender?.name}</h4>
                          <p className="text-xs text-slate-300 italic mt-1">"{req.message}"</p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-2 font-mono">
                            <span>Offered: {req.skillsOffered?.join(', ')}</span>
                            <span>•</span>
                            <span>Requested: {req.skillsRequested?.join(', ')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full md:w-auto">
                        <button
                          onClick={() => handleAccept(req._id)}
                          className="flex-1 md:flex-initial px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center justify-center gap-1 shadow-md shadow-emerald-500/20"
                        >
                          <Check className="w-4 h-4" /> Accept
                        </button>
                        <button
                          onClick={() => handleReject(req._id)}
                          className="flex-1 md:flex-initial px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-950 hover:text-rose-400 text-xs font-bold text-slate-300 flex items-center justify-center gap-1"
                        >
                          <XIcon className="w-4 h-4" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {/* Sent Proposals Tab */}
            {activeTab === 'sent' && (
              sentRequests.length === 0 ? (
                <div className="glass-card p-12 rounded-3xl text-center border border-slate-800">
                  <p className="text-xs text-slate-400">No sent proposals recorded.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sentRequests.map((req) => (
                    <div key={req._id} className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={req.receiver?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                          alt={req.receiver?.name}
                          className="w-10 h-10 rounded-xl object-cover"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-white">{req.receiver?.name}</h4>
                          <p className="text-[11px] text-slate-400 line-clamp-1">{req.message}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize ${
                          req.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          req.status === 'rejected' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                          'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {req.status}
                        </span>
                        {req.status === 'pending' && (
                          <button
                            onClick={() => handleCancel(req._id)}
                            className="text-xs text-rose-400 hover:underline font-semibold"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </>
        )}

      </main>

      {/* Schedule Modal */}
      {scheduleTarget && (
        <ScheduleModal
          partner={scheduleTarget}
          onClose={() => setScheduleTarget(null)}
          onSuccess={fetchAll}
        />
      )}
    </div>
  );
};

export default Connections;
