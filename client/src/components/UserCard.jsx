import React from 'react';
import { Link } from 'react-router-dom';
import SkillBadge from './SkillBadge';
import RatingStars from './RatingStars';
import { MapPin, UserPlus, Sparkles, CheckCircle } from 'lucide-react';

const UserCard = ({ user, onConnectClick, matchScore }) => {
  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col justify-between relative group">
      
      {/* Top Banner & Match Score Badge */}
      {matchScore !== undefined && (
        <div className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-bold shadow-lg shadow-purple-500/10">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>{matchScore}% Match</span>
        </div>
      )}

      <div>
        {/* User Header Info */}
        <div className="flex items-start gap-4 mb-4">
          <div className="relative">
            <img
              src={user.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
              alt={user.name}
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/20 group-hover:ring-indigo-500/50 transition-all"
            />
            {user.isOnline && (
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full" title="Online" />
            )}
          </div>
          <div className="flex-1 min-w-0 pr-16">
            <Link to={`/profile/${user._id}`} className="font-bold text-slate-100 hover:text-indigo-400 transition-colors block truncate text-base">
              {user.name}
            </Link>
            <p className="text-xs text-slate-400 font-medium truncate">{user.profession || 'Skill Swapper'}</p>
            <div className="flex items-center gap-2 mt-1">
              <RatingStars rating={user.rating} reviewCount={user.reviewCount} />
            </div>
          </div>
        </div>

        {/* Bio */}
        <p className="text-xs text-slate-300 line-clamp-2 mb-4 leading-relaxed font-normal">
          {user.bio || 'Ready to share skills and learn something new.'}
        </p>

        {/* Location & Availability */}
        <div className="flex items-center gap-3 text-[11px] text-slate-400 mb-4 bg-slate-900/50 p-2 rounded-xl border border-slate-800/80">
          <span className="flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            {user.location || 'Remote'}
          </span>
          <span className="text-slate-600">•</span>
          <span className="truncate">{user.availability || 'Flexible'}</span>
        </div>

        {/* Skills Taught */}
        <div className="mb-3">
          <span className="text-[11px] font-semibold text-indigo-300 block mb-1.5 uppercase tracking-wider">Teaches:</span>
          <div className="flex flex-wrap gap-1.5 max-h-16 overflow-hidden">
            {user.skillsToTeach && user.skillsToTeach.length > 0 ? (
              user.skillsToTeach.map((st, idx) => (
                <SkillBadge key={idx} name={st.name} level={st.level} type="teach" />
              ))
            ) : (
              <span className="text-[11px] text-slate-500 italic">No teaching skills listed</span>
            )}
          </div>
        </div>

        {/* Skills Learning */}
        <div className="mb-4">
          <span className="text-[11px] font-semibold text-emerald-300 block mb-1.5 uppercase tracking-wider font-mono">Wants to learn:</span>
          <div className="flex flex-wrap gap-1.5 max-h-16 overflow-hidden">
            {user.skillsToLearn && user.skillsToLearn.length > 0 ? (
              user.skillsToLearn.map((sl, idx) => (
                <SkillBadge key={idx} name={sl.name} level={sl.desiredLevel} type="learn" />
              ))
            ) : (
              <span className="text-[11px] text-slate-500 italic">No learning skills listed</span>
            )}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center gap-2 pt-3 border-t border-slate-800/80 mt-2">
        <Link
          to={`/profile/${user._id}`}
          className="flex-1 py-2 px-3 text-center rounded-xl bg-slate-800/70 hover:bg-slate-700/80 text-xs font-semibold text-slate-200 transition-colors"
        >
          View Profile
        </Link>
        {onConnectClick && (
          <button
            onClick={() => onConnectClick(user)}
            className="flex-1 py-2 px-3 rounded-xl gradient-bg text-xs font-semibold text-white flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/20 hover:opacity-95 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Connect
          </button>
        )}
      </div>
    </div>
  );
};

export default UserCard;
