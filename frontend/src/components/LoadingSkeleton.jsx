import React from "react";

export const CardSkeleton = () => (
  <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 animate-pulse">
    <div className="flex justify-between items-start mb-4">
      <div className="h-4 w-24 bg-slate-700 rounded"></div>
      <div className="h-8 w-8 bg-slate-700 rounded-lg"></div>
    </div>
    <div className="h-8 w-16 bg-slate-700 rounded mb-2"></div>
    <div className="h-3 w-32 bg-slate-700/70 rounded"></div>
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 6 }) => (
  <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden animate-pulse">
    <div className="bg-slate-850 p-4 border-b border-slate-700/50 flex justify-between items-center">
      <div className="h-5 w-40 bg-slate-700 rounded"></div>
      <div className="h-8 w-48 bg-slate-700 rounded-lg"></div>
    </div>
    <div className="p-4">
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="flex gap-4 items-center">
            {Array.from({ length: cols }).map((_, cIdx) => (
              <div 
                key={cIdx} 
                className="h-4 bg-slate-700/80 rounded" 
                style={{ width: cIdx === 0 ? "80px" : cIdx === 1 ? "180px" : "120px" }}
              ></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 animate-pulse flex flex-col h-[300px]">
    <div className="h-5 w-48 bg-slate-700 rounded mb-6"></div>
    <div className="flex-1 flex items-end justify-between gap-4 px-2">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div 
          key={idx} 
          className="bg-slate-700/50 rounded-t w-full" 
          style={{ height: `${20 + Math.random() * 60}%` }}
        ></div>
      ))}
    </div>
  </div>
);

export const FormSkeleton = () => (
  <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 animate-pulse space-y-6">
    <div className="h-5 w-40 bg-slate-700 rounded mb-4"></div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="space-y-2">
          <div className="h-4 w-28 bg-slate-700 rounded"></div>
          <div className="h-10 bg-slate-700/80 rounded-lg"></div>
        </div>
      ))}
    </div>
    <div className="h-10 w-36 bg-slate-700 rounded-lg ml-auto"></div>
  </div>
);
