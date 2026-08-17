import React from "react";
import { 
  FiGrid, 
  FiCpu, 
  FiAlertOctagon, 
  FiBarChart2, 
  FiTool, 
  FiFileText, 
  FiBell, 
  FiSettings, 
  FiLogOut,
  FiX
} from "react-icons/fi";

const Sidebar = ({ activePage, setActivePage, unreadAlerts, isOpen, toggleSidebar, user, onLogout }) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: FiGrid },
    { id: "monitoring", label: "Machine Monitoring", icon: FiCpu },
    { id: "fault-detection", label: "Fault Detection", icon: FiAlertOctagon },
    { id: "analytics", label: "Analytics", icon: FiBarChart2 },
    { id: "maintenance", label: "Maintenance", icon: FiTool },
    { id: "reports", label: "Reports", icon: FiFileText },
    { 
      id: "notifications", 
      label: "Notifications", 
      icon: FiBell,
      badge: unreadAlerts > 0 ? unreadAlerts : null 
    },
    { id: "settings", label: "Settings", icon: FiSettings },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-slate-900/40 backdrop-blur-2xl border-r border-white/5 shadow-[4px_0_24px_rgba(0,0,0,0.5)] transition-transform duration-300 transform lg:translate-x-0 lg:static lg:h-screen ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Branding header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 shadow-[0_0_15px_rgba(14,165,233,0.5)] text-white font-extrabold text-xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"></div>
              <span className="relative z-10">N</span>
            </div>
            <div>
              <h1 className="font-extrabold text-sm tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-sky-100 to-indigo-200 uppercase">
                NALCO
              </h1>
              <p className="text-[10px] font-semibold text-cyan-400 uppercase tracking-widest">
                Fault AI-Detect
              </p>
            </div>
          </div>
          {/* Close button for mobile */}
          <button 
            onClick={toggleSidebar} 
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  if (isOpen) toggleSidebar();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive 
                    ? "bg-gradient-to-r from-cyan-600/20 to-blue-600/10 text-cyan-400 border-l-4 border-cyan-500 pl-3 shadow-inner" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`text-lg transition-colors duration-200 ${isActive ? "text-cyan-400" : "text-slate-400 group-hover:text-slate-200"}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-2 py-0.5 text-xs font-bold text-slate-900 bg-cyan-400 rounded-full animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User profile section at bottom */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <div className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-slate-800/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center font-bold text-cyan-400 border border-slate-600">
                {user?.name ? user.name.split(' ').map(n=>n[0]).join('') : "PE"}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-slate-200 truncate">{user?.name || "Plant Engineer"}</p>
                <p className="text-[10px] text-slate-500 truncate">{user?.role || "Superintendent"}</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800/80 transition-colors"
              title="Logout"
            >
              <FiLogOut />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
