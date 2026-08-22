import React, { useState } from 'react';
import { X, Send, Sparkles, CheckCircle2 } from 'lucide-react';
import API from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const ConnectModal = ({ targetUser, onClose, onSuccess }) => {
  const { user: currentUser } = useAuth();
  const { showSuccess, showError } = useToast();
  
  const [selectedTeach, setSelectedTeach] = useState(
    currentUser?.skillsToTeach?.[0]?.name || ''
  );
  const [selectedLearn, setSelectedLearn] = useState(
    targetUser?.skillsToTeach?.[0]?.name || ''
  );
  const [message, setMessage] = useState(
    `Hi ${targetUser?.name || 'there'},\n\nI noticed you teach ${targetUser?.skillsToTeach?.[0]?.name || 'skills'} and I would love to learn from you. I can teach you ${currentUser?.skillsToTeach?.[0]?.name || 'web development'} in exchange.\n\nLet's SkillSwap!`
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await API.post('/connections', {
        receiverId: targetUser._id,
        message,
        skillsOffered: [selectedTeach],
        skillsRequested: [selectedLearn]
      });

      showSuccess(`Connection request sent to ${targetUser.name}! 🚀`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to send connection request');
    } finally {
      setLoading(false);
    }
  };

  if (!targetUser) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-700/80 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-xl hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl gradient-bg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Send SkillSwap Request</h3>
            <p className="text-xs text-slate-400">Propose a knowledge exchange with {targetUser.name}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Skill Selection Grid */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
            <div>
              <label className="block text-[11px] font-semibold text-emerald-400 mb-1">
                You Teach:
              </label>
              <select
                value={selectedTeach}
                onChange={(e) => setSelectedTeach(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500"
              >
                {currentUser?.skillsToTeach?.map((s, idx) => (
                  <option key={idx} value={s.name}>{s.name} ({s.level})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-indigo-400 mb-1">
                You Learn:
              </label>
              <select
                value={selectedLearn}
                onChange={(e) => setSelectedLearn(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500"
              >
                {targetUser?.skillsToTeach?.map((s, idx) => (
                  <option key={idx} value={s.name}>{s.name} ({s.level})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Message textarea */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Personalized Message
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-2xl p-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 leading-relaxed resize-none"
              required
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl gradient-bg text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 hover:opacity-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Sending...' : 'Send Swap Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConnectModal;
