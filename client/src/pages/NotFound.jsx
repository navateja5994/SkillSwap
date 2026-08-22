import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mb-4 shadow-xl shadow-indigo-500/20">
        <Sparkles className="w-8 h-8 text-white" />
      </div>
      <h1 className="text-6xl font-extrabold text-white font-mono">404</h1>
      <h2 className="text-xl font-bold text-slate-200 mt-2">Page Not Found</h2>
      <p className="text-xs text-slate-400 max-w-sm mt-2">
        The SkillSwap page you are looking for does not exist or has been relocated.
      </p>
      <Link
        to="/"
        className="mt-6 px-6 py-2.5 rounded-xl gradient-bg text-xs font-bold text-white flex items-center gap-2 shadow-lg shadow-indigo-500/25"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Home
      </Link>
    </div>
  );
};

export default NotFound;
