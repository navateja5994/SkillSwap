import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import UserCard from '../components/UserCard';
import ConnectModal from '../components/ConnectModal';
import { Sparkles, ArrowRightLeft, CheckCircle2 } from 'lucide-react';
import API from '../services/api';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [connectTarget, setConnectTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/users/matches');
      setMatches(data || []);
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
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 bg-gradient-to-r from-purple-950/50 via-slate-900 to-indigo-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Smart Skill Matching System</h1>
              <p className="text-xs text-slate-300">
                Calculates reverse compatibility: <span className="text-emerald-400 font-semibold">Skills You Want to Learn</span> ↔ <span className="text-indigo-400 font-semibold">Skills Other Users Teach</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Matches Grid */}
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Running smart skill matching algorithm...</div>
        ) : matches.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center border border-slate-800">
            <p className="text-sm font-semibold text-slate-300">No high-compatibility skill matches calculated yet.</p>
            <p className="text-xs text-slate-500 mt-1">Add more teaching and learning skills in your profile to trigger instant matches!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((item) => (
              <div key={item.user._id} className="flex flex-col space-y-2">
                
                {/* Match Banner Breakdown */}
                <div className="p-3 rounded-2xl bg-purple-950/40 border border-purple-500/30 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-purple-300 font-semibold">
                    <ArrowRightLeft className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>
                      {item.isMutualSwap ? 'Perfect Mutual Swap!' : 'High Skill Match'}
                    </span>
                  </div>
                  <span className="font-extrabold text-white text-sm bg-purple-600/40 px-2 py-0.5 rounded-lg border border-purple-400/40">
                    {item.matchScore}% Match
                  </span>
                </div>

                <UserCard
                  user={item.user}
                  onConnectClick={(target) => setConnectTarget(target)}
                />
              </div>
            ))}
          </div>
        )}

      </main>

      {/* Connect Modal */}
      {connectTarget && (
        <ConnectModal
          targetUser={connectTarget}
          onClose={() => setConnectTarget(null)}
          onSuccess={fetchMatches}
        />
      )}
    </div>
  );
};

export default Matches;
