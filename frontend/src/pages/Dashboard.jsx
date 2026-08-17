import React from "react";
import { 
  FiCpu, 
  FiCheckCircle, 
  FiAlertOctagon, 
  FiTool, 
  FiArrowRight, 
  FiZap, 
  FiClock 
} from "react-icons/fi";
import { CardSkeleton } from "../components/LoadingSkeleton";

const Dashboard = ({ 
  machines, 
  maintenance, 
  alerts, 
  setActivePage, 
  loading 
}) => {
  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-800/40 rounded-xl animate-pulse" />
          <div className="h-80 bg-slate-800/40 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Calculate stats
  const totalMachines = machines.length;
  const healthyMachines = machines.filter(m => m.status === "Healthy").length;
  const faultDetected = machines.filter(m => m.status === "Fault Detected").length;
  const maintenanceScheduled = machines.filter(m => m.status === "Maintenance Scheduled").length;

  const criticalAlerts = alerts.filter(a => a.severity === "Critical" && !a.read);
  const activeMaintenance = maintenance.filter(m => m.status !== "Completed").slice(0, 3);

  const stats = [
    {
      id: "total",
      label: "Total Assets",
      value: totalMachines,
      subtext: "Monitored telemetry",
      icon: FiCpu,
      color: "from-blue-600/20 to-blue-500/10 border-blue-500/30 text-blue-400",
      targetPage: "monitoring"
    },
    {
      id: "healthy",
      label: "Healthy Status",
      value: healthyMachines,
      subtext: "Operating normally",
      icon: FiCheckCircle,
      color: "from-emerald-600/20 to-emerald-500/10 border-emerald-500/30 text-emerald-400",
      targetPage: "monitoring"
    },
    {
      id: "fault",
      label: "Faults Detected",
      value: faultDetected,
      subtext: faultDetected > 0 ? "Requires review!" : "No critical failure",
      icon: FiAlertOctagon,
      color: faultDetected > 0 
        ? "from-red-600/20 to-red-500/10 border-red-500/50 text-red-400 animate-pulse-slow" 
        : "from-slate-600/20 to-slate-500/10 border-slate-700 text-slate-400",
      targetPage: "monitoring"
    },
    {
      id: "maintenance",
      label: "Scheduled Actions",
      value: maintenanceScheduled,
      subtext: "Upcoming maintenance",
      icon: FiTool,
      color: "from-amber-600/20 to-amber-500/10 border-amber-500/30 text-amber-400",
      targetPage: "maintenance"
    }
  ];

  return (
    <div className="p-6 space-y-6">
      
      {/* Alert banner for critical warnings */}
      {criticalAlerts.length > 0 && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 glass-card neon-border-danger rounded-2xl text-red-200 mb-6">
          <div className="flex gap-3">
            <div className="p-2 bg-red-500/20 rounded-xl border border-red-500/30 self-start mt-1 shadow-[0_0_15px_rgba(239,68,68,0.4)]">
              <FiAlertOctagon className="text-xl text-red-400 flex-shrink-0 animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold text-sm tracking-wide">CRITICAL MACHINE FAULTS DETECTED</h4>
              <p className="text-xs text-red-300 mt-1 max-w-xl">
                {criticalAlerts.length} assets are currently operating outside safe parameter limits. Please inspect the logs immediately to prevent catastrophic failure.
              </p>
            </div>
          </div>
          <button 
            onClick={() => setActivePage("notifications")}
            className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 bg-red-500 text-slate-950 hover:bg-red-400 rounded-xl hover:shadow-[0_0_20px_rgba(239,68,68,0.6)] transition-all"
          >
            Review Alerts <FiArrowRight />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div 
              key={stat.id}
              onClick={() => setActivePage(stat.targetPage)}
              className={`glass-card p-6 cursor-pointer relative overflow-hidden group ${stat.color.includes('red') ? 'neon-border-danger' : ''}`}
            >
              {/* Subtle background glow effect */}
              <div className={`absolute -right-8 -top-8 w-32 h-32 blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 rounded-full bg-gradient-to-br ${stat.color}`} />
              
              <div className="relative z-10 flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-200 transition-colors">
                    {stat.label}
                  </span>
                  <h3 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-400 mt-3 drop-shadow-sm">
                    {stat.value}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 font-medium">
                    {stat.subtext}
                  </p>
                </div>
                <div className={`p-3.5 rounded-xl border backdrop-blur-md shadow-lg ${stat.color.split(' ')[0]} ${stat.color.split(' ')[1]} ${stat.color.split(' ')[2]}`}>
                  <Icon className="text-2xl" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Recent Faults & Active Assets */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/5 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="flex items-center justify-between mb-6 relative z-10">
            <div>
              <h3 className="text-lg font-extrabold text-slate-100">Critical Machinery Oversight</h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">Real-time telemetry logs for non-healthy status equipment</p>
            </div>
            <button 
              onClick={() => setActivePage("monitoring")}
              className="text-xs font-bold px-3 py-1.5 rounded-lg border border-sky-500/30 text-sky-400 hover:bg-sky-500/10 hover:shadow-[0_0_15px_rgba(14,165,233,0.3)] transition-all flex items-center gap-1.5"
            >
              All Assets <FiArrowRight />
            </button>
          </div>

          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold text-[10px] uppercase tracking-widest bg-slate-900/40">
                  <th className="py-4 pl-4 rounded-tl-xl">Machine ID</th>
                  <th className="py-4">Equipment Name</th>
                  <th className="py-4 text-center">Temp (°C)</th>
                  <th className="py-4 text-center">RPM</th>
                  <th className="py-4 text-right pr-4 rounded-tr-xl">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {machines.filter(m => m.status !== "Healthy").length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <FiCheckCircle className="text-3xl text-emerald-500/50 mb-3" />
                        <span className="text-slate-400 text-sm font-medium">All industrial equipment is operating inside normal thresholds.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  machines.filter(m => m.status !== "Healthy").map((machine) => (
                    <tr 
                      key={machine.id}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors group/row"
                      onClick={() => setActivePage("monitoring")}
                    >
                      <td className="py-4 font-bold text-sky-400 pl-4 text-xs tracking-wider">{machine.id}</td>
                      <td className="py-4 font-semibold text-slate-200">{machine.name}</td>
                      <td className={`py-4 text-center font-bold text-sm ${machine.temp > 95 ? 'text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]' : machine.temp > 85 ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]' : 'text-slate-300'}`}>
                        {machine.temp.toFixed(1)}
                      </td>
                      <td className="py-4 text-center font-medium text-slate-300 text-sm">{machine.rpm}</td>
                      <td className="py-4 text-right pr-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border ${
                          machine.status === "Fault Detected" 
                            ? "bg-red-500/10 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)] animate-pulse" 
                            : machine.status === "Warning" 
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                            : "bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]"
                        }`}>
                          {machine.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Actions and Active Maintenance */}
        <div className="space-y-6">
          
          {/* Quick AI Predictor Shortcut */}
          <div className="glass-panel border-sky-500/20 rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-sky-500/20 blur-3xl pointer-events-none" />
            <div className="p-3 bg-sky-500/10 text-sky-400 rounded-2xl border border-sky-500/30 w-fit mb-5 shadow-[0_0_15px_rgba(14,165,233,0.3)]">
              <FiZap className="text-2xl animate-pulse" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-100">ML Fault Predictor</h3>
            <p className="text-xs text-slate-400 mt-2 font-medium leading-relaxed">
              Input system parameters such as tool wear, torque, and temperatures to run predictive diagnostics via AI.
            </p>
            <button
              onClick={() => setActivePage("fault-detection")}
              className="w-full mt-6 py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs tracking-wider uppercase rounded-xl shadow-[0_0_20px_rgba(14,165,233,0.4)] hover:shadow-[0_0_25px_rgba(14,165,233,0.6)] flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              Analyze Parameters <FiArrowRight className="text-lg" />
            </button>
          </div>

          {/* Active Maintenance Tasks */}
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-extrabold text-slate-100">Active Service</h3>
              <FiClock className="text-slate-400" />
            </div>
            
            <div className="space-y-3">
              {activeMaintenance.length === 0 ? (
                <div className="p-4 bg-slate-900/50 rounded-2xl border border-white/5 text-center">
                  <p className="text-xs text-slate-400 font-medium">No active maintenance work scheduled</p>
                </div>
              ) : (
                activeMaintenance.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => setActivePage("maintenance")}
                    className="p-4 bg-slate-800/40 backdrop-blur-sm border border-white/5 rounded-2xl hover:border-white/20 hover:bg-slate-800/60 cursor-pointer transition-all group"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase">{item.machineId}</span>
                      <span className={`inline-flex px-2 py-0.5 rounded-md text-[9px] font-bold tracking-widest uppercase border ${
                        item.priority === "High" ? "bg-red-500/10 text-red-400 border-red-500/30" : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      }`}>
                        {item.priority}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-200 mt-1 truncate group-hover:text-white transition-colors">{item.machineName}</p>
                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5 text-[11px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1.5"><FiTool className="text-slate-500" /> {item.technician}</span>
                      <span className="text-sky-400 font-bold">{item.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
