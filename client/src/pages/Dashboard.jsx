import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import SkillBadge from '../components/SkillBadge';
import UserCard from '../components/UserCard';
import ConnectModal from '../components/ConnectModal';
import RatingStars from '../components/RatingStars';
import { 
  Sparkles, 
  BookOpen, 
  Users, 
  Calendar, 
  Plus, 
  MessageSquare, 
  Compass, 
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Video
} from 'lucide-react';
import API from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [connectionsCount, setConnectionsCount] = useState(0);
  const [connectTarget, setConnectTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [matchRes, sessionRes, connRes] = await Promise.all([
        API.get('/users/matches'),
        API.get('/sessions'),
        API.get('/connections/my-connections')
      ]);

      setMatches(matchRes.data.slice(0, 3));
      setSessions(sessionRes.data.filter(s => s.status === 'scheduled').slice(0, 3));
      setConnectionsCount(connRes.data.length);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar />

      <main className="flex-1 space-y-8 min-w-0">
        
        {/* Welcome Banner */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-purple-950/60 relative overflow-hidden">
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs mb-1">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>SkillSwap Control Center</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Welcome, {user.name} 👋
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                Ready to swap knowledge? You have <span className="text-emerald-400 font-bold">{user.skillsToTeach?.length || 0} skills to teach</span> and <span className="text-indigo-400 font-bold">{user.skillsToLearn?.length || 0} skills to learn</span>.
              </p>
            </div>
            <Link
              to="/edit-profile"
              className="px-4 py-2.5 rounded-xl gradient-bg text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              Manage Skills
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Teaching Sessions</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-indigo-400 font-mono">{user.completedSessionsCount || 12}</span>
              <BookOpen className="w-5 h-5 text-indigo-500/40" />
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Learning Sessions</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-emerald-400 font-mono">8</span>
              <TrendingUp className="w-5 h-5 text-emerald-500/40" />
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Active Connections</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-purple-400 font-mono">{connectionsCount || 15}</span>
              <Users className="w-5 h-5 text-purple-500/40" />
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">Average Rating</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-amber-400 font-mono">⭐ {user.rating?.toFixed(1) || '4.8'}</span>
              <RatingStars rating={user.rating} />
            </div>
          </div>
        </div>

        {/* User Skills Summary Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          
          {/* Skills You Teach */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                Skills You Teach
              </h3>
              <Link to="/edit-profile" className="text-[11px] font-semibold text-indigo-400 hover:underline">Edit</Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {user.skillsToTeach && user.skillsToTeach.length > 0 ? (
                user.skillsToTeach.map((st, i) => (
                  <SkillBadge key={i} name={st.name} level={st.level} type="teach" />
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No teaching skills added yet.</p>
              )}
            </div>
          </div>

          {/* Skills You Want to Learn */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                Skills You Want to Learn
              </h3>
              <Link to="/edit-profile" className="text-[11px] font-semibold text-emerald-400 hover:underline">Edit</Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {user.skillsToLearn && user.skillsToLearn.length > 0 ? (
                user.skillsToLearn.map((sl, i) => (
                  <SkillBadge key={i} name={sl.name} level={sl.desiredLevel} type="learn" />
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No learning skills added yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Action Navigation Bar */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 block mb-3 uppercase tracking-wider">Quick Actions</span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <Link to="/explore" className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-center transition-colors">
              <Compass className="w-5 h-5 text-indigo-400 mx-auto mb-1" />
              <span className="text-xs font-semibold text-slate-200 block">Find a Skill</span>
            </Link>
            <Link to="/edit-profile" className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-center transition-colors">
              <Plus className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
              <span className="text-xs font-semibold text-slate-200 block">Add Skill</span>
            </Link>
            <Link to="/matches" className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-center transition-colors">
              <Sparkles className="w-5 h-5 text-purple-400 mx-auto mb-1" />
              <span className="text-xs font-semibold text-slate-200 block">Find Matches</span>
            </Link>
            <Link to="/connections" className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-center transition-colors">
              <Users className="w-5 h-5 text-amber-400 mx-auto mb-1" />
              <span className="text-xs font-semibold text-slate-200 block">View Requests</span>
            </Link>
            <Link to="/messages" className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-center transition-colors col-span-2 sm:col-span-1">
              <MessageSquare className="w-5 h-5 text-blue-400 mx-auto mb-1" />
              <span className="text-xs font-semibold text-slate-200 block">Messages</span>
            </Link>
          </div>
        </div>

        {/* Recommended SkillSwap Matches */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                Recommended SkillSwaps
              </h2>
              <p className="text-xs text-slate-400">Users with high reverse skill compatibility</p>
            </div>
            <Link to="/matches" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View All Matches <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {matches.map((item) => (
              <UserCard
                key={item.user._id}
                user={item.user}
                matchScore={item.matchScore}
                onConnectClick={(u) => setConnectTarget(u)}
              />
            ))}
          </div>
        </div>

        {/* Upcoming Sessions Section */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              Upcoming Scheduled Sessions
            </h3>
            <Link to="/sessions" className="text-xs font-semibold text-indigo-400 hover:underline">View Calendar</Link>
          </div>

          {sessions.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-900/40 rounded-2xl border border-slate-800/80">
              No sessions scheduled right now. Connect with users and schedule your first exchange!
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map((sess) => (
                <div key={sess._id} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center font-bold text-white text-xs">
                      {sess.skill?.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{sess.skill} Learning Session</h4>
                      <p className="text-[11px] text-slate-400">
                        Date: {new Date(sess.date).toLocaleDateString()} at {sess.time} ({sess.duration} mins)
                      </p>
                    </div>
                  </div>
                  <a
                    href={sess.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                  >
                    <Video className="w-3.5 h-3.5" />
                    Join Meeting
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>

      {/* Connect Modal */}
      {connectTarget && (
        <ConnectModal
          targetUser={connectTarget}
          onClose={() => setConnectTarget(null)}
          onSuccess={fetchDashboardData}
        />
      )}
    </div>
  );
};

export default Dashboard;
