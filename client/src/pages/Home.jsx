import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  ArrowRight, 
  Users, 
  BookOpen, 
  Repeat, 
  Award, 
  CheckCircle, 
  Star, 
  Compass, 
  MessageSquare, 
  Calendar,
  Zap,
  ShieldCheck
} from 'lucide-react';
import API from '../services/api';
import SkillBadge from '../components/SkillBadge';

const Home = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [popularSkills, setPopularSkills] = useState([]);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const { data } = await API.get('/skills');
      setPopularSkills(data.slice(0, 8));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDemoLogin = async (email) => {
    setDemoLoading(true);
    const res = await login(email, 'password123');
    setDemoLoading(false);
    if (res.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="space-y-20 pb-16">
      
      {/* Hero Section */}
      <section className="relative pt-12 lg:pt-20 text-center max-w-5xl mx-auto px-4">
        {/* Glowing Ambient Backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-6 shadow-xl backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span>Peer-to-Peer Knowledge Exchange</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight font-sans">
          Share Your Skills. <br className="hidden sm:block" />
          <span className="gradient-text">Learn Something New.</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
          Connect with people who know what you want to learn, and share your knowledge with people who want to learn from you.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/explore"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl gradient-bg text-sm font-bold text-white shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-2 hover:scale-105 transition-all"
          >
            <Compass className="w-4 h-4" />
            Explore Skills
          </Link>
          <Link
            to={user ? '/dashboard' : '/register'}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl glass-panel text-sm font-bold text-slate-100 hover:text-white border border-slate-700 hover:border-indigo-500/50 flex items-center justify-center gap-2 transition-all hover:scale-105"
          >
            Start Swapping
            <ArrowRight className="w-4 h-4 text-indigo-400" />
          </Link>
        </div>

        {/* Quick One-Click Demo Accounts Bar */}
        <div className="mt-10 p-4 glass-card rounded-2xl max-w-3xl mx-auto border border-slate-800">
          <p className="text-xs font-semibold text-slate-400 mb-2 flex items-center justify-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            One-Click Instant Demo Login:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              disabled={demoLoading}
              onClick={() => handleDemoLogin('john@example.com')}
              className="px-3 py-1.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/40 text-xs font-semibold text-indigo-200 transition-all"
            >
              👨‍💻 John (React & Java Teacher)
            </button>
            <button
              disabled={demoLoading}
              onClick={() => handleDemoLogin('sarah@example.com')}
              className="px-3 py-1.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-xs font-semibold text-purple-200 transition-all"
            >
              👩‍🔬 Sarah (Python & AI Teacher)
            </button>
            <button
              disabled={demoLoading}
              onClick={() => handleDemoLogin('navateja@example.com')}
              className="px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-xs font-semibold text-emerald-200 transition-all"
            >
              🛡️ Navateja (Admin)
            </button>
          </div>
        </div>
      </section>

      {/* Live Platform Statistics */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Learners & Teachers', value: '1,000+', icon: Users, color: 'text-indigo-400' },
            { label: 'Skills Available', value: '500+', icon: BookOpen, color: 'text-emerald-400' },
            { label: 'Skill Exchanges', value: '2,000+', icon: Repeat, color: 'text-purple-400' },
            { label: 'Active Connections', value: '500+', icon: Award, color: 'text-amber-400' },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="glass-card rounded-2xl p-5 text-center border border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-slate-900 mx-auto flex items-center justify-center mb-3">
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">{stat.value}</h3>
                <p className="text-xs text-slate-400 font-medium mt-1">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How SkillSwap Works Section */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">How SkillSwap Works</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-xl mx-auto">
            Swap skills in four simple steps and level up your knowledge without subscription fees.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Create Your Profile',
              desc: 'List the skills you can teach and skills you want to learn with your experience level.',
              icon: Users
            },
            {
              step: '02',
              title: 'Discover & Match',
              desc: 'Use smart AI matching to find users who teach what you want and want to learn what you teach.',
              icon: Sparkles
            },
            {
              step: '03',
              title: 'Connect & Chat',
              desc: 'Send connection requests and discuss learning goals in real-time chat.',
              icon: MessageSquare
            },
            {
              step: '04',
              title: 'Schedule & Review',
              desc: 'Book interactive learning sessions, video chat, and build your platform reputation.',
              icon: Calendar
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="glass-card rounded-2xl p-6 relative border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-indigo-400 block mb-2">{item.step}</span>
                  <div className="w-10 h-10 rounded-xl bg-indigo-950/60 border border-indigo-500/30 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-indigo-300" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Skills Section */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">Popular Skills to Swap</h2>
            <p className="text-xs text-slate-400 mt-1">Explore top skills requested by our active community</p>
          </div>
          <Link to="/explore" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {popularSkills.map((skill) => (
            <Link
              key={skill._id}
              to={`/explore?skill=${encodeURIComponent(skill.name)}`}
              className="glass-card rounded-2xl p-4 border border-slate-800 hover:border-indigo-500/50 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  {skill.category}
                </span>
                <h4 className="text-sm font-bold text-white mt-2">{skill.name}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{skill.description}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>{skill.teachersCount || 1} Teachers</span>
                <span>{skill.learnersCount || 1} Learners</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials Banner */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 sm:p-12 border border-slate-800 bg-gradient-to-r from-indigo-950/40 via-slate-900 to-purple-950/40 relative overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                “SkillSwap transformed how I learn programming!”
              </h3>
              <p className="mt-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
                I taught React to Sarah and in return, she gave me 1-on-1 Python and Data Science mentoring. We scheduled 8 sessions and built real-world projects together!
              </p>
              <div className="mt-6 flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400"
                  alt="John Doe"
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-indigo-500"
                />
                <div>
                  <h4 className="text-xs font-bold text-white">John Doe</h4>
                  <p className="text-[11px] text-slate-400">React & Java Developer • 25 Swap Sessions</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {[
                'Free peer-to-peer 1-on-1 exchange',
                'Smart reverse matching algorithm',
                'Built-in real-time WebSocket chat',
                'Integrated session calendar & reviews'
              ].map((feat, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-xs font-semibold text-slate-200">{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer Tagline */}
      <footer className="text-center text-xs text-slate-500 border-t border-slate-800/80 pt-8">
        <p className="font-semibold text-slate-400">SkillSwap — Share Knowledge. Learn Skills. Grow Together.</p>
        <p className="mt-1">© 2026 SkillSwap Platform. Built with MERN Stack.</p>
      </footer>
    </div>
  );
};

export default Home;
