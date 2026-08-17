import React, { useState } from "react";
import { 
  FiMenu, 
  FiBell, 
  FiUser, 
  FiActivity, 
  FiCheckCircle, 
  FiSun, 
  FiMoon 
} from "react-icons/fi";

const Navbar = ({ 
  activePage, 
  toggleSidebar, 
  alerts, 
  onMarkRead, 
  setActivePage,
  darkMode,
  toggleDarkMode,
  user
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Format page title nicely
  const getPageTitle = () => {
    switch (activePage) {
      case "dashboard": return "Industrial Dashboard";
      case "monitoring": return "Equipment Monitoring";
      case "fault-detection": return "AI Predictive Analysis";
      case "analytics": return "Performance Analytics";
      case "maintenance": return "Maintenance Schedule";
      case "reports": return "Reports & Export";
      case "notifications": return "System Notifications";
      case "settings": return "System Settings";
      default: return "NALCO FaultAI";
    }
  };

  const unreadAlerts = alerts.filter(a => !a.read);
  const recentAlerts = alerts.slice(0, 5); // Show top 5 recent

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-slate-900/30 backdrop-blur-2xl border-b border-white/5 shadow-lg">
      {/* Page Title & Mobile Menu Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 lg:hidden"
          aria-label="Toggle sidebar"
        >
          <FiMenu className="text-xl" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-slate-100 md:text-xl">
            {getPageTitle()}
          </h2>
          <div className="hidden md:flex items-center gap-2 mt-0.5 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="font-medium text-emerald-400">System Online</span>
            </span>
            <span className="text-slate-600">•</span>
            <span>NALCO Refinery Engine</span>
          </div>
        </div>
      </div>

      {/* Right Side Tools */}
      <div className="flex items-center gap-3">
        {/* Dark/Light mode toggle */}
        <button 
          onClick={toggleDarkMode}
          className="p-2.5 text-slate-400 hover:text-cyan-400 hover:bg-slate-800/60 rounded-xl transition-all"
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? <FiSun className="text-lg" /> : <FiMoon className="text-lg" />}
        </button>

        {/* Notifications Icon with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2.5 rounded-xl hover:bg-slate-800/60 transition-all relative ${
              showNotifications ? "bg-slate-800/80 text-cyan-400" : "text-slate-400 hover:text-cyan-400"
            }`}
            aria-label="View notifications"
          >
            <FiBell className="text-lg" />
            {unreadAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse border border-slate-900" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <>
              {/* Back drop to click away */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 mt-3 w-80 md:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden divide-y divide-slate-800/50 animate-in fade-in-50 zoom-in-95 duration-100">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-850">
                  <span className="text-sm font-semibold text-slate-200">Recent Operational Alerts</span>
                  <button 
                    onClick={() => {
                      setActivePage("notifications");
                      setShowNotifications(false);
                    }}
                    className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                  >
                    View All
                  </button>
                </div>
                {/* List */}
                <div className="max-h-80 overflow-y-auto">
                  {recentAlerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                      <FiCheckCircle className="text-2xl text-emerald-500 mb-2" />
                      <span className="text-xs">No faults or warnings active</span>
                    </div>
                  ) : (
                    recentAlerts.map((alert) => (
                      <div 
                        key={alert.id}
                        onClick={() => {
                          onMarkRead(alert.id);
                          setActivePage("notifications");
                          setShowNotifications(false);
                        }}
                        className={`flex gap-3 px-4 py-3 hover:bg-slate-800/50 cursor-pointer transition-colors ${
                          !alert.read ? "bg-cyan-950/10 border-l-2 border-cyan-500" : ""
                        }`}
                      >
                        <div className={`mt-0.5 flex-shrink-0 w-2 h-2 rounded-full ${
                          alert.severity === "Critical" ? "bg-red-500 animate-pulse" : "bg-amber-500"
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-slate-200 truncate">{alert.message}</p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            {alert.machineId} • {new Date(alert.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {/* Footer */}
                <div className="px-4 py-2 bg-slate-950/20 text-center">
                  <span className="text-[10px] text-slate-500">
                    Industrial AI engine analyzing sensors in real time.
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Stats/Avatar Indicator */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
          <div className="hidden sm:block text-right">
            <span className="block text-xs font-semibold text-slate-200 leading-tight">
              {user?.name || "Plant Engineer"}
            </span>
            <span className="block text-[10px] text-slate-500 font-medium leading-none mt-0.5">
              Refinery Control
            </span>
          </div>
          <div 
            onClick={() => setActivePage("settings")}
            className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/50 flex items-center justify-center text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 cursor-pointer transition-all"
            title="Account Settings"
          >
            <FiUser className="text-lg" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
