import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import SkillBadge from '../components/SkillBadge';
import RatingStars from '../components/RatingStars';
import ConnectModal from '../components/ConnectModal';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Clock, 
  BookOpen, 
  Star, 
  Award, 
  UserPlus, 
  Edit3 
} from 'lucide-react';
import API from '../services/api';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const [userRes, reviewRes] = await Promise.all([
        API.get(`/users/${id}`),
        API.get(`/reviews/user/${id}`)
      ]);
      setProfileUser(userRes.data);
      setReviews(reviewRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        <Sidebar />
        <div className="flex-1 p-12 text-center text-slate-400">Loading user profile...</div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        <Sidebar />
        <div className="flex-1 p-12 text-center text-slate-400">User profile not found.</div>
      </div>
    );
  }

  const isSelf = currentUser?._id === profileUser._id;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar />

      <main className="flex-1 space-y-8 min-w-0">
        
        {/* Top Profile Banner */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            
            <div className="flex items-center gap-5">
              <img
                src={profileUser.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                alt={profileUser.name}
                className="w-24 h-24 rounded-3xl object-cover ring-4 ring-indigo-500/20 shadow-xl"
              />
              <div>
                <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
                  {profileUser.name}
                  {profileUser.isOnline && (
                    <span className="w-3 h-3 bg-emerald-500 rounded-full" title="Online now" />
                  )}
                </h1>
                <p className="text-xs text-indigo-400 font-semibold font-mono">@{profileUser.username}</p>
                <p className="text-xs text-slate-300 font-medium mt-1">{profileUser.profession || 'Full Stack Developer'}</p>
                
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <RatingStars rating={profileUser.rating} reviewCount={profileUser.reviewCount} />
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400 font-semibold">{profileUser.completedSessionsCount || 0} Sessions Completed</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div>
              {isSelf ? (
                <Link
                  to="/edit-profile"
                  className="px-5 py-2.5 rounded-xl gradient-bg text-xs font-bold text-white flex items-center gap-2 shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </Link>
              ) : (
                <button
                  onClick={() => setShowConnectModal(true)}
                  className="px-6 py-2.5 rounded-xl gradient-bg text-xs font-bold text-white flex items-center gap-2 shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform"
                >
                  <UserPlus className="w-4 h-4" />
                  Send Connection Request
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bio & Details Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          
          {/* Main Bio & Skills */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Bio Card */}
            <div className="glass-card p-6 rounded-2xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-2">About Me</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                {profileUser.bio || 'Passionate about sharing knowledge and discovering new technologies.'}
              </p>
            </div>

            {/* Skills I Teach */}
            <div className="glass-card p-6 rounded-2xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Skills I Teach
              </h3>
              <div className="flex flex-wrap gap-2">
                {profileUser.skillsToTeach && profileUser.skillsToTeach.length > 0 ? (
                  profileUser.skillsToTeach.map((st, idx) => (
                    <SkillBadge key={idx} name={st.name} level={st.level} type="teach" />
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No skills specified.</p>
                )}
              </div>
            </div>

            {/* Skills I Want to Learn */}
            <div className="glass-card p-6 rounded-2xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                Skills I Want to Learn
              </h3>
              <div className="flex flex-wrap gap-2">
                {profileUser.skillsToLearn && profileUser.skillsToLearn.length > 0 ? (
                  profileUser.skillsToLearn.map((sl, idx) => (
                    <SkillBadge key={idx} name={sl.name} level={sl.desiredLevel} type="learn" />
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No learning goals specified.</p>
                )}
              </div>
            </div>

            {/* Reviews Received */}
            <div className="glass-card p-6 rounded-2xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                Learner & Teacher Reviews ({reviews.length})
              </h3>

              {reviews.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No reviews received yet.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={rev.reviewer?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                            alt={rev.reviewer?.name}
                            className="w-7 h-7 rounded-lg object-cover"
                          />
                          <span className="text-xs font-bold text-white">{rev.reviewer?.name}</span>
                        </div>
                        <RatingStars rating={rev.rating} />
                      </div>
                      <p className="text-xs text-slate-300 italic">"{rev.comment}"</p>
                      <span className="text-[10px] text-slate-500 mt-2 block font-mono">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Sidebar Metadata Card */}
          <div className="space-y-6">
            <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Profile Details</h3>

              <div className="flex items-center gap-3 text-xs text-slate-300">
                <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <span className="text-slate-500 text-[10px] block">Location</span>
                  <span className="font-medium">{profileUser.location || 'Remote / Online'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-300">
                <Briefcase className="w-4 h-4 text-purple-400 shrink-0" />
                <div>
                  <span className="text-slate-500 text-[10px] block">Profession</span>
                  <span className="font-medium">{profileUser.profession || 'Full Stack Developer'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-300">
                <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-slate-500 text-[10px] block">Education</span>
                  <span className="font-medium">{profileUser.education || 'Self-Taught / Degree'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-300">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="text-slate-500 text-[10px] block">Availability</span>
                  <span className="font-medium">{profileUser.availability || 'Evenings & Weekends'}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </main>

      {/* Connect Modal */}
      {showConnectModal && (
        <ConnectModal
          targetUser={profileUser}
          onClose={() => setShowConnectModal(false)}
        />
      )}
    </div>
  );
};

export default Profile;
