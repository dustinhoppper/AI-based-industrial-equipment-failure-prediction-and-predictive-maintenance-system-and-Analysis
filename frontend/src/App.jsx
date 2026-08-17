import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MachineMonitoring from "./pages/MachineMonitoring";
import FaultDetection from "./pages/FaultDetection";
import Analytics from "./pages/Analytics";
import Maintenance from "./pages/Maintenance";
import Reports from "./pages/Reports";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import { apiService } from "./services/api";

const App = () => {
  // Authentication State
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  
  // Navigation State
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Theme State
  const [darkMode, setDarkMode] = useState(true);

  // Telemetry & DB Data States
  const [machines, setMachines] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Cross-page workflow parameters preloads
  const [selectedPreloadMachine, setSelectedPreloadMachine] = useState(null);
  const [prefilledMachineForMnt, setPrefilledMachineForMnt] = useState(null);

  // Check login cookie/localstorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("nalco_auth_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    // Sync dark mode preference
    const savedTheme = localStorage.getItem("nalco_dark_mode");
    if (savedTheme !== null) {
      setDarkMode(savedTheme === "true");
    }
  }, []);

  // Sync dark class on document element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Fetch telemetry from localstorage DB
  const loadTelemetryData = async () => {
    setLoading(true);
    try {
      const machinesData = await apiService.getMachines();
      const maintenanceData = await apiService.getMaintenance();
      const alertsData = await apiService.getAlerts();
      
      setMachines(machinesData);
      setMaintenance(maintenanceData);
      setAlerts(alertsData);
    } catch (err) {
      console.error("Failed to load telemetry database:", err);
    } finally {
      setLoading(false);
    }
  };

  // Trigger telemetry fetch on login or state updates
  useEffect(() => {
    if (user) {
      loadTelemetryData();
    }
  }, [user]);

  const handleLoginSuccess = (userData, rememberMe) => {
    setUser(userData);
    if (rememberMe) {
      localStorage.setItem("nalco_auth_user", JSON.stringify(userData));
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("nalco_auth_user");
    setActivePage("dashboard");
  };

  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("nalco_auth_user", JSON.stringify(updatedUser));
  };

  const handleToggleDarkMode = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    localStorage.setItem("nalco_dark_mode", nextMode.toString());
  };

  // Actions for cross-screen transitions
  const handleSelectMachineForPredict = (machine) => {
    setSelectedPreloadMachine(machine);
    setActivePage("fault-detection");
  };

  const handleScheduleMaintenance = (machine) => {
    setPrefilledMachineForMnt(machine);
    setActivePage("maintenance");
  };

  const handleMarkAlertRead = async (id) => {
    try {
      await apiService.markAlertAsRead(id);
      loadTelemetryData(); // Reload stats
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Calculate unread alerts count
  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  // Render Page Content Switcher
  const renderPageContent = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <Dashboard
            machines={machines}
            maintenance={maintenance}
            alerts={alerts}
            setActivePage={setActivePage}
            loading={loading}
          />
        );
      case "monitoring":
        return (
          <MachineMonitoring
            machines={machines}
            onSelectMachineForPredict={handleSelectMachineForPredict}
            onScheduleMaintenance={handleScheduleMaintenance}
            loading={loading}
          />
        );
      case "fault-detection":
        return (
          <FaultDetection
            machines={machines}
            selectedPreloadMachine={selectedPreloadMachine}
            onPredictionRun={loadTelemetryData}
          />
        );
      case "analytics":
        return <Analytics loading={loading} />;
      case "maintenance":
        return (
          <Maintenance
            maintenance={maintenance}
            machines={machines}
            onMaintenanceUpdate={loadTelemetryData}
            loading={loading}
            prefilledMachineForMnt={prefilledMachineForMnt}
            setPrefilledMachineForMnt={setPrefilledMachineForMnt}
          />
        );
      case "reports":
        return <Reports machines={machines} />;
      case "notifications":
        return (
          <Notifications
            alerts={alerts}
            onAlertsUpdate={loadTelemetryData}
            loading={loading}
          />
        );
      case "settings":
        return (
          <Settings
            user={user}
            onUserUpdate={handleUserUpdate}
            darkMode={darkMode}
            toggleDarkMode={handleToggleDarkMode}
          />
        );
      default:
        return (
          <Dashboard
            machines={machines}
            maintenance={maintenance}
            alerts={alerts}
            setActivePage={setActivePage}
            loading={loading}
          />
        );
    }
  };

  // Unauthenticated: Show Home or Login Page
  if (!user) {
    if (showLogin) {
      return <Login onLoginSuccess={handleLoginSuccess} onBack={() => setShowLogin(false)} />;
    }
    return <Home onLoginClick={() => setShowLogin(true)} />;
  }

  // Authenticated Dashboard Layout
  return (
    <div className={`min-h-screen flex transition-colors duration-500 bg-transparent text-slate-100`}>
      {/* Sidebar - left navigation panel */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        unreadAlerts={unreadAlertsCount}
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Container - right section */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative z-10">
        {/* Top Navbar */}
        <Navbar
          activePage={activePage}
          toggleSidebar={toggleSidebar}
          alerts={alerts}
          onMarkRead={handleMarkAlertRead}
          setActivePage={setActivePage}
          darkMode={darkMode}
          toggleDarkMode={handleToggleDarkMode}
          user={user}
        />

        {/* Dynamic Page content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-2">
          <div className="min-h-full rounded-2xl glass-panel p-4 md:p-6 mb-4 mr-4">
            {renderPageContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
