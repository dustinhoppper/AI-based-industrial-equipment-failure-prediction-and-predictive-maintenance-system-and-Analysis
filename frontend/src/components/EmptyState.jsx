import React from "react";
import { FiInbox } from "react-icons/fi";

const EmptyState = ({ title = "No data found", description = "Try adjusting your search filters or check back later.", icon: Icon = FiInbox }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-800/20 border border-dashed border-slate-700/50 rounded-2xl">
      <div className="p-4 bg-slate-850 rounded-full border border-slate-700/50 text-slate-400 mb-4 animate-bounce">
        <Icon className="text-3xl" />
      </div>
      <h3 className="text-lg font-semibold text-slate-200 mb-1">{title}</h3>
      <p className="text-sm text-slate-400 max-w-xs">{description}</p>
    </div>
  );
};

export default EmptyState;
