import React from "react";
import { 
  FiBell, 
  FiCheckCircle, 
  FiAlertTriangle, 
  FiInfo, 
  FiTrash2, 
  FiEye 
} from "react-icons/fi";
import { apiService } from "../services/api";

const Notifications = ({ 
  alerts, 
  onAlertsUpdate, 
  loading 
}) => {

  const handleMarkRead = async (id) => {
    try {
      await apiService.markAlertAsRead(id);
      onAlertsUpdate();
    } catch (err) {
      alert(err.message || "Failed to mark alert as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiService.markAllAlertsAsRead();
      onAlertsUpdate();
    } catch (err) {
      alert(err.message || "Failed to mark alerts as read");
    }
  };

  const clearAlerts = () => {
    localStorage.setItem("nalco_alerts", JSON.stringify([]));
    onAlertsUpdate();
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-12 bg-slate-800/40 rounded-xl animate-pulse" />
        <div className="h-24 bg-slate-800/40 rounded-xl animate-pulse" />
        <div className="h-24 bg-slate-800/40 rounded-xl animate-pulse" />
      </div>
    );
  }

  const unreadAlerts = alerts.filter(a => !a.read);

  return (
    <div className="p-6 space-y-6">
      
      {/* Controls panel */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 bg-slate-900/40 border border-slate-800 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-600/10 text-cyan-400 rounded-xl border border-cyan-500/20 flex items-center justify-center">
            <FiBell />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-200">Alert Dispatch Console</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {unreadAlerts.length} active unread notifications requiring engineer attention.
            </p>
          </div>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          {alerts.length > 0 && (
            <>
              <button
                onClick={clearAlerts}
                className="flex-1 sm:flex-initial py-2 px-4 border border-slate-800 hover:border-red-900/50 hover:bg-red-950/20 text-slate-400 hover:text-red-400 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
              >
                <FiTrash2 /> Clear Log
              </button>
              <button
                onClick={handleMarkAllRead}
                disabled={unreadAlerts.length === 0}
                className="flex-1 sm:flex-initial py-2 px-4 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <FiCheckCircle /> Mark All Read
              </button>
            </>
          )}
        </div>
      </div>

      {/* Alerts List Container */}
      <div className="space-y-4">
        {alerts.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center">
            <FiCheckCircle className="text-4xl text-emerald-500 mb-3 animate-pulse" />
            <h3 className="text-base font-bold text-slate-200">All Operations Normal</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              No equipment sensor alerts or fault prediction notifications have been dispatched.
            </p>
          </div>
        ) : (
          alerts.map((alert) => {
            const isCritical = alert.severity === "Critical";
            const isWarning = alert.severity === "Warning";
            
            return (
              <div 
                key={alert.id}
                className={`bg-slate-900/40 border rounded-2xl p-5 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                  !alert.read
                    ? isCritical 
                      ? "border-red-500/55 bg-gradient-to-r from-red-950/10 to-transparent shadow-lg shadow-red-950/10" 
                      : "border-amber-500/45 bg-gradient-to-r from-amber-950/10 to-transparent"
                    : "border-slate-800/80 bg-slate-900/10"
                }`}
              >
                <div className="flex gap-4">
                  {/* Icon indicator */}
                  <div className={`p-2.5 rounded-xl border flex items-center justify-center h-fit mt-0.5 ${
                    isCritical 
                      ? "bg-red-500/10 border-red-500/20 text-red-500" 
                      : isWarning
                      ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                      : "bg-blue-500/10 border-blue-500/20 text-blue-500"
                  }`}>
                    {isCritical ? (
                      <FiAlertTriangle className="text-lg animate-pulse" />
                    ) : isWarning ? (
                      <FiAlertTriangle className="text-lg" />
                    ) : (
                      <FiInfo className="text-lg" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider ${
                        isCritical 
                          ? "bg-red-500/10 text-red-400" 
                          : isWarning 
                          ? "bg-amber-500/10 text-amber-400"
                          : "bg-blue-500/10 text-blue-400"
                      }`}>
                        {alert.severity} Alert
                      </span>
                      <span className="text-[10px] text-slate-500 font-bold uppercase">{alert.machineId}</span>
                    </div>
                    
                    <p className={`text-xs mt-1.5 leading-relaxed font-semibold ${!alert.read ? 'text-slate-100' : 'text-slate-400'}`}>
                      {alert.message}
                    </p>
                    
                    <span className="block text-[10px] text-slate-500 mt-2">
                      Dispatched: {new Date(alert.time).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Individual Action */}
                {!alert.read && (
                  <button
                    onClick={() => handleMarkRead(alert.id)}
                    className="w-full sm:w-auto py-1.5 px-3 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-bold text-[10px] uppercase rounded-lg flex items-center justify-center gap-1 transition-all"
                  >
                    <FiEye /> Mark Read
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};

export default Notifications;
