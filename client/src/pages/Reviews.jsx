import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import RatingStars from '../components/RatingStars';
import { useAuth } from '../context/AuthContext';
import { Star, MessageSquare } from 'lucide-react';
import API from '../services/api';

const Reviews = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?._id) {
      fetchReviews();
    }
  }, [user?._id]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const { data } = await API.get(`/reviews/user/${user._id}`);
      setReviews(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
              <Star className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Ratings & Feedback</h1>
              <p className="text-xs text-slate-400">Reviews given by community members after completing learning sessions with you.</p>
            </div>
          </div>
        </div>

        {/* Rating Summary Banner */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Reputation Score</span>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-3xl font-extrabold text-amber-400 font-mono">⭐ {user.rating?.toFixed(1) || '5.0'}</span>
              <RatingStars rating={user.rating} reviewCount={user.reviewCount} />
            </div>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-indigo-400 font-mono">{reviews.length}</span>
            <span className="text-xs text-slate-400 block font-medium">Total Feedback Submissions</span>
          </div>
        </div>

        {/* Reviews List */}
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center border border-slate-800">
            <p className="text-xs text-slate-400">No reviews received yet. Complete sessions to build your reputation!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="glass-card p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={rev.reviewer?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                      alt={rev.reviewer?.name}
                      className="w-9 h-9 rounded-xl object-cover"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white">{rev.reviewer?.name}</h4>
                      <p className="text-[10px] text-slate-400">@{rev.reviewer?.username}</p>
                    </div>
                  </div>
                  <RatingStars rating={rev.rating} />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed italic">"{rev.comment}"</p>
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>Topic: {rev.session?.skill || 'Skill Exchange'}</span>
                  <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
};

export default Reviews;
