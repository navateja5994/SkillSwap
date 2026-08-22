import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import UserCard from '../components/UserCard';
import ConnectModal from '../components/ConnectModal';
import { Search, Filter, Compass, SlidersHorizontal } from 'lucide-react';
import API from '../services/api';

const ExploreSkills = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSkill = searchParams.get('skill') || '';

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState(initialSkill);
  const [level, setLevel] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState('');
  const [connectTarget, setConnectTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, [search, level, location, rating]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (level) params.level = level;
      if (location) params.location = location;
      if (rating) params.rating = rating;

      const { data } = await API.get('/users', { params });
      setUsers(data.users || []);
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
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Explore Skills & Teachers</h1>
              <p className="text-xs text-slate-400">Discover peer mentors ready to teach React, Python, Java, Machine Learning, and design.</p>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search skills (e.g. React, Python, UI/UX)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Skill Level Filter */}
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
            >
              <option value="">All Experience Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>

            {/* Minimum Rating Filter */}
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
            >
              <option value="">Any Rating</option>
              <option value="4.5">⭐ 4.5 & above</option>
              <option value="4.0">⭐ 4.0 & above</option>
            </select>

            {/* Location */}
            <input
              type="text"
              placeholder="Filter by location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 w-36"
            />
          </div>
        </div>

        {/* User Card Results */}
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading skill swappers...</div>
        ) : users.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center border border-slate-800">
            <p className="text-sm font-semibold text-slate-300">No skill swappers found matching your filter criteria.</p>
            <p className="text-xs text-slate-500 mt-1">Try resetting search keywords or selecting all experience levels.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <UserCard
                key={u._id}
                user={u}
                onConnectClick={(target) => setConnectTarget(target)}
              />
            ))}
          </div>
        )}

      </main>

      {/* Connect Modal */}
      {connectTarget && (
        <ConnectModal
          targetUser={connectTarget}
          onClose={() => setConnectTarget(null)}
          onSuccess={fetchUsers}
        />
      )}
    </div>
  );
};

export default ExploreSkills;
