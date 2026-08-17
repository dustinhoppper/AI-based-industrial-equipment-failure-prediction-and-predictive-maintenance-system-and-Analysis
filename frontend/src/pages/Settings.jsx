import React, { useState } from "react";
import { 
  FiUser, 
  FiLock, 
  FiSliders, 
  FiCheckCircle, 
  FiRefreshCw, 
  FiSun, 
  FiMoon 
} from "react-icons/fi";

const Settings = ({ 
  user, 
  onUserUpdate,
  darkMode, 
  toggleDarkMode 
}) => {
  // Profile settings state
  const [name, setName] = useState(user?.name || "Plant Engineer");
  const [email, setEmail] = useState(user?.email || "admin.refinery@nalcoindia.co.in");
  const [role, setRole] = useState(user?.role || "Superintendent");
  
  // Password settings state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Feedback states
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const handleProfileSave = (e) => {
    e.preventDefault();
    setProfileSuccess(false);
    
    // Trigger callback to parent to save details
    if (onUserUpdate) {
      onUserUpdate({ name, email, role });
    }
    
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    setPasswordSuccess(false);
    setPasswordError("");

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError("All password inputs are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }

    setPasswordSuccess(true);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setTimeout(() => setPasswordSuccess(false), 3000);
  };

  const resetAllAppCache = () => {
    if (window.confirm("Are you sure you want to restore the simulation database to plant defaults? All custom predictions and schedules will be reset.")) {
      localStorage.removeItem("nalco_machines");
      localStorage.removeItem("nalco_maintenance");
      localStorage.removeItem("nalco_alerts");
      window.location.reload();
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      
      {/* Grid container */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Profile details */}
        <div className="md:col-span-7 space-y-6">
          
          {/* Profile Card */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 mb-5 flex items-center gap-2">
              <FiUser /> Plant Operator Profile
            </h3>

            {profileSuccess && (
              <div className="flex gap-2 p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs items-center mb-4">
                <FiCheckCircle className="flex-shrink-0" />
                <span>Profile information updated successfully.</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400" htmlFor="profileName">Full Username</label>
                <input
                  id="profileName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400" htmlFor="profileEmail">Corporate Email</label>
                <input
                  id="profileEmail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400" htmlFor="profileRole">Plant Position / Role</label>
                <input
                  id="profileRole"
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-6 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs rounded-xl transition-colors ml-auto flex items-center justify-center"
              >
                Save Profile Changes
              </button>
            </form>
          </div>

          {/* Password Card */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 mb-5 flex items-center gap-2">
              <FiLock /> Credentials security
            </h3>

            {passwordSuccess && (
              <div className="flex gap-2 p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs items-center mb-4">
                <FiCheckCircle className="flex-shrink-0" />
                <span>Security password changed successfully.</span>
              </div>
            )}

            {passwordError && (
              <div className="flex gap-2 p-3 bg-red-950/30 border border-red-900/50 rounded-xl text-red-400 text-xs items-center mb-4">
                <FiLock className="flex-shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400" htmlFor="oldPassword">Current Password</label>
                <input
                  id="oldPassword"
                  type="password"
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400" htmlFor="newPassword">New Password</label>
                  <input
                    id="newPassword"
                    type="password"
                    placeholder="Min 6 chars"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400" htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-2.5 px-6 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs rounded-xl transition-colors ml-auto flex items-center justify-center"
              >
                Change Passcode
              </button>
            </form>
          </div>

        </div>

        {/* Right column: UI preference & DB Reset */}
        <div className="md:col-span-5 space-y-6">
          
          {/* UI Mode Preferences */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 mb-5 flex items-center gap-2">
              <FiSliders /> Environment Config
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-xs font-semibold text-slate-200">Theme Appearance</span>
                  <span className="text-[10px] text-slate-500">Toggle light / dark mode</span>
                </div>
                
                <button
                  onClick={toggleDarkMode}
                  className="flex items-center gap-2 py-2 px-4 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-350 hover:text-cyan-400 text-xs font-semibold rounded-xl transition-all"
                >
                  {darkMode ? (
                    <>
                      <FiSun className="text-amber-400" /> Light Mode
                    </>
                  ) : (
                    <>
                      <FiMoon className="text-blue-400" /> Dark Mode
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-850">
                <div>
                  <span className="block text-xs font-semibold text-slate-200">Edge Connectivity</span>
                  <span className="text-[10px] text-emerald-400">Connected to 10 PLC nodes</span>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border border-emerald-950" />
              </div>
            </div>
          </div>

          {/* Restore Defaults */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div>
              <h4 className="text-xs font-bold text-slate-200 uppercase">System Maintenance</h4>
              <p className="text-[10px] text-slate-500 mt-1">
                Restores machines parameters and deletes scheduled tickets back to initial refinery standards.
              </p>
            </div>
            
            <button
              onClick={resetAllAppCache}
              className="w-full py-2.5 bg-red-950/20 hover:bg-red-900/20 border border-red-500/20 hover:border-red-500/50 text-red-400 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
            >
              <FiRefreshCw /> Restore DB Cache
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Settings;
