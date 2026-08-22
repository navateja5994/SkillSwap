import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Plus, Trash2, Save, User, MapPin, Briefcase, GraduationCap, Clock } from 'lucide-react';
import API from '../services/api';

const EditProfile = () => {
  const { user, updateUserState } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [profession, setProfession] = useState(user?.profession || '');
  const [education, setEducation] = useState(user?.education || '');
  const [availability, setAvailability] = useState(user?.availability || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');

  const [skillsToTeach, setSkillsToTeach] = useState(user?.skillsToTeach || []);
  const [skillsToLearn, setSkillsToLearn] = useState(user?.skillsToLearn || []);

  const [newTeach, setNewTeach] = useState({ name: '', level: 'Intermediate', yearsExperience: 1 });
  const [newLearn, setNewLearn] = useState({ name: '', desiredLevel: 'Beginner' });
  const [loading, setLoading] = useState(false);

  const handleAddTeachSkill = () => {
    if (!newTeach.name.trim()) return;
    setSkillsToTeach([...skillsToTeach, newTeach]);
    setNewTeach({ name: '', level: 'Intermediate', yearsExperience: 1 });
  };

  const handleRemoveTeachSkill = (index) => {
    setSkillsToTeach(skillsToTeach.filter((_, i) => i !== index));
  };

  const handleAddLearnSkill = () => {
    if (!newLearn.name.trim()) return;
    setSkillsToLearn([...skillsToLearn, newLearn]);
    setNewLearn({ name: '', desiredLevel: 'Beginner' });
  };

  const handleRemoveLearnSkill = (index) => {
    setSkillsToLearn(skillsToLearn.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Update profile info
      const profileRes = await API.put('/users/profile', {
        name,
        bio,
        location,
        profession,
        education,
        availability,
        profileImage
      });

      // Update skills info
      await API.put('/users/skills', {
        skillsToTeach,
        skillsToLearn
      });

      updateUserState({
        ...profileRes.data,
        skillsToTeach,
        skillsToLearn
      });

      showSuccess('Profile and skills updated successfully! ✨');
      setLoading(false);
      navigate(`/profile/${user._id}`);
    } catch (err) {
      setLoading(false);
      showError(err.response?.data?.message || 'Failed to update profile');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar />

      <main className="flex-1 space-y-8 min-w-0">
        
        <div className="glass-panel rounded-3xl p-6 border border-slate-800">
          <h1 className="text-xl font-bold text-white mb-1">Edit Your SkillSwap Profile</h1>
          <p className="text-xs text-slate-400">Update your bio, experience, and the skills you want to exchange.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Basic Personal Information */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white mb-4">Personal Overview</h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Profile Image URL</label>
                <input
                  type="text"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 resize-none"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. San Francisco, USA / Remote"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Profession</label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  placeholder="e.g. Full Stack Developer"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Education</label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. B.S. Computer Science"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Availability</label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="e.g. Evenings & Weekends"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Skills I Can Teach */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-indigo-300 mb-3 uppercase tracking-wider">Skills You Can Teach</h3>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {skillsToTeach.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-xs text-indigo-200">
                  <span className="font-semibold">{s.name}</span>
                  <span className="text-[10px] text-indigo-400">({s.level})</span>
                  <button type="button" onClick={() => handleRemoveTeachSkill(idx)} className="text-rose-400 hover:text-rose-300">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <input
                type="text"
                placeholder="Skill name (e.g. React)"
                value={newTeach.name}
                onChange={(e) => setNewTeach({ ...newTeach, name: e.target.value })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
              />
              <select
                value={newTeach.level}
                onChange={(e) => setNewTeach({ ...newTeach, level: e.target.value })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <button
                type="button"
                onClick={handleAddTeachSkill}
                className="py-1.5 px-4 rounded-xl gradient-bg text-xs font-bold text-white flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Teaching Skill
              </button>
            </div>
          </div>

          {/* Skills I Want to Learn */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">Skills You Want to Learn</h3>

            <div className="flex flex-wrap gap-2 mb-4">
              {skillsToLearn.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-xs text-emerald-200">
                  <span className="font-semibold">{s.name}</span>
                  <span className="text-[10px] text-emerald-400">({s.desiredLevel})</span>
                  <button type="button" onClick={() => handleRemoveLearnSkill(idx)} className="text-rose-400 hover:text-rose-300">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <input
                type="text"
                placeholder="Skill name (e.g. Machine Learning)"
                value={newLearn.name}
                onChange={(e) => setNewLearn({ ...newLearn, name: e.target.value })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
              />
              <select
                value={newLearn.desiredLevel}
                onChange={(e) => setNewLearn({ ...newLearn, desiredLevel: e.target.value })}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
              >
                <option value="Beginner">Beginner Target</option>
                <option value="Intermediate">Intermediate Target</option>
                <option value="Advanced">Advanced Target</option>
                <option value="Expert">Expert Target</option>
              </select>
              <button
                type="button"
                onClick={handleAddLearnSkill}
                className="py-1.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Learning Skill
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 rounded-2xl gradient-bg text-xs font-bold text-white flex items-center gap-2 shadow-xl shadow-indigo-500/25 hover:scale-105 transition-all"
            >
              <Save className="w-4 h-4" />
              {loading ? 'Saving Changes...' : 'Save Profile & Skills'}
            </button>
          </div>

        </form>

      </main>
    </div>
  );
};

export default EditProfile;
