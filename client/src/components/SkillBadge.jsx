import React from 'react';

const levelColors = {
  Beginner: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  Intermediate: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
  Advanced: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  Expert: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
};

const SkillBadge = ({ name, level, type = 'teach', showLevel = true }) => {
  const isTeach = type === 'teach';
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-sm transition-all ${
      isTeach 
        ? 'bg-indigo-950/60 border-indigo-500/30 text-indigo-200' 
        : 'bg-emerald-950/60 border-emerald-500/30 text-emerald-200'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isTeach ? 'bg-indigo-400' : 'bg-emerald-400'}`}></span>
      <span>{name}</span>
      {showLevel && level && (
        <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${levelColors[level] || 'bg-slate-800 text-slate-300'}`}>
          {level}
        </span>
      )}
    </span>
  );
};

export default SkillBadge;
