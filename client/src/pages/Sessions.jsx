import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import RatingStars from '../components/RatingStars';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Calendar, Video, Clock, CheckCircle2, XCircle, BookOpen, Star } from 'lucide-react';
import API from '../services/api';

const Sessions = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [sessions, setSessions] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'scheduled' | 'completed' | 'cancelled'
  const [reviewModalSession, setReviewModalSession] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/sessions');
      setSessions(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await API.put(`/sessions/${id}`, { status });
      showSuccess(`Session status updated to ${status}`);
      fetchSessions();
    } catch (err) {
      showError('Failed to update session status');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModalSession) return;

    const reviewedUserId =
      reviewModalSession.teacher._id === user._id
        ? reviewModalSession.learner._id
        : reviewModalSession.teacher._id;

    try {
      await API.post('/reviews', {
        reviewedUserId,
        sessionId: reviewModalSession._id,
        rating,
        comment
      });

      showSuccess('Review submitted! Thank you for rating this session. ⭐');
      setReviewModalSession(null);
      setComment('');
      fetchSessions();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to submit review');
    }
  };

  const filteredSessions = sessions.filter((s) => {
    if (filter === 'all') return true;
    return s.status === filter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar />

      <main className="flex-1 space-y-6 min-w-0">
        
        {/* Header */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Scheduled Learning Sessions</h1>
              <p className="text-xs text-slate-400">Track upcoming video calls, mark completed sessions, and leave peer reviews.</p>
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          {['all', 'scheduled', 'completed', 'cancelled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                filter === f
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              {f} ({sessions.filter(s => f === 'all' ? true : s.status === f).length})
            </button>
          ))}
        </div>

        {/* Sessions List */}
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading learning sessions...</div>
        ) : filteredSessions.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center border border-slate-800">
            <p className="text-xs text-slate-400">No {filter} learning sessions found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSessions.map((sess) => {
              const isTeacher = sess.teacher?._id === user._id;
              const partner = isTeacher ? sess.learner : sess.teacher;

              return (
                <div key={sess._id} className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-extrabold text-xs">
                      {sess.skill?.substring(0, 3).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white">{sess.skill} Session</h3>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                          sess.status === 'completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          sess.status === 'cancelled' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                          'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        }`}>
                          {sess.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        Role: <span className="font-semibold text-indigo-300">{isTeacher ? 'Teacher' : 'Learner'}</span> with <span className="font-bold text-white">{partner?.name}</span>
                      </p>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2 font-mono">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          {new Date(sess.date).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-emerald-400" />
                          {sess.time} ({sess.duration}m)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 w-full md:w-auto">
                    {sess.status === 'scheduled' && (
                      <>
                        <a
                          href={sess.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 md:flex-initial px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Join Call
                        </a>
                        <button
                          onClick={() => handleStatusUpdate(sess._id, 'completed')}
                          className="px-3 py-2 rounded-xl bg-indigo-950 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-900 text-xs font-semibold"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(sess._id, 'cancelled')}
                          className="px-3 py-2 rounded-xl bg-slate-800 text-slate-400 hover:text-rose-400 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {sess.status === 'completed' && (
                      <button
                        onClick={() => setReviewModalSession(sess)}
                        className="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        Leave Review
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* Review Modal */}
      {reviewModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-700/80">
            <h3 className="text-base font-bold text-white mb-1">Rate Session</h3>
            <p className="text-xs text-slate-400 mb-4">Leave feedback for your {reviewModalSession.skill} session.</p>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Rating</label>
                <RatingStars rating={rating} editable={true} onChange={(r) => setRating(r)} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Review Comments</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Explain how clearly concepts were communicated..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white resize-none"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewModalSession(null)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-xs text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl gradient-bg text-xs text-white font-bold shadow-lg shadow-indigo-500/20"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sessions;
