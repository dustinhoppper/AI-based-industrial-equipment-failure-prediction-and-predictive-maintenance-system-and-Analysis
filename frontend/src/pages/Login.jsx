import React, { useState } from "react";
import { FiMail, FiLock, FiAlertTriangle, FiCpu, FiCompass, FiArrowLeft } from "react-icons/fi";
import { apiService } from "../services/api";

const Login = ({ onLoginSuccess, onBack }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiService.login(email, password);
      onLoginSuccess(response.user, rememberMe);
    } catch (err) {
      setError(err.message || "Invalid credentials. Try test@nalcoindia.co.in / password123");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail("admin.refinery@nalcoindia.co.in");
    setPassword("nalco123");
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-900/10 blur-[120px] pointer-events-none" />
      
      {/* Login Grid Layout */}
      <div className="w-full max-w-5xl bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl grid grid-cols-1 md:grid-cols-12 min-h-[550px] relative z-10">
        
        {/* Left column: Industrial branding (refinery showcase) */}
        <div className="md:col-span-6 bg-slate-950/80 p-8 md:p-12 flex flex-col justify-between border-r border-slate-800/80 relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-cyan-500/10 to-transparent pointer-events-none" />
          
          {/* Logo & Header */}
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white font-bold text-lg">
                N
              </div>
              <div>
                <h2 className="font-extrabold text-base tracking-wider text-slate-100 uppercase">
                  NALCO
                </h2>
                <p className="text-[10px] font-semibold text-cyan-400 uppercase tracking-widest leading-none">
                  National Aluminium Company
                </p>
              </div>
            </div>
            
            {onBack && (
              <button 
                onClick={onBack}
                className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-900 transition-colors"
                title="Back to Home"
              >
                <FiArrowLeft className="text-xl" />
              </button>
            )}
          </div>

          {/* Core message */}
          <div className="my-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-800/30 text-cyan-400 text-xs font-semibold">
              <FiCpu /> IoT-Edge Sensing Platform
            </div>
            <h1 className="text-3xl font-extrabold text-slate-100 leading-tight">
              AI-Based Equipment <br />
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Fault Detection
              </span>
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Real-time predictive maintenance model for NALCO's refinery calcination kilns, potline drives, and power generators. Prevents unscheduled outages and optimizes plant safety.
            </p>
          </div>

          {/* Quick specs footer */}
          <div className="flex gap-6 border-t border-slate-800/50 pt-6">
            <div>
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Models</span>
              <span className="text-sm font-semibold text-cyan-400">XGBoost & SVM</span>
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Sensor Rate</span>
              <span className="text-sm font-semibold text-slate-300">100Hz Realtime</span>
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Precision</span>
              <span className="text-sm font-semibold text-slate-300">99.2% F1-Score</span>
            </div>
          </div>
        </div>

        {/* Right column: Login Form */}
        <div className="md:col-span-6 p-8 md:p-12 flex flex-col justify-center bg-slate-900/10">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-200">Engineer Authentication</h2>
            <p className="text-xs text-slate-400 mt-1">Sign in with your NALCO enterprise credentials</p>
          </div>

          {error && (
            <div className="flex gap-2 p-3 bg-red-950/30 border border-red-900/50 rounded-xl text-red-400 text-xs items-center mb-5 animate-shake">
              <FiAlertTriangle className="flex-shrink-0 text-base" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400" htmlFor="email">
                Enterprise Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                  <FiMail />
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="name@nalcoindia.co.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400" htmlFor="password">
                  Security Password
                </label>
                <button
                  type="button"
                  onClick={() => alert("Password reset request sent to supervisor. Please check your workplace email.")}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                  <FiLock />
                </span>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center">
              <input
                id="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-800 text-cyan-600 bg-slate-950 focus:ring-cyan-500/20 focus:ring-offset-slate-900"
              />
              <label htmlFor="remember" className="ml-2 text-xs font-medium text-slate-400 cursor-pointer">
                Remember this terminal key
              </label>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-slate-700 disabled:to-slate-700 text-slate-900 font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-cyan-500/10 active:scale-[0.99] flex items-center justify-center"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></span>
                  Processing Credentials...
                </span>
              ) : (
                "Authenticate & Initialize Console"
              )}
            </button>
          </form>

          {/* Quick Demo Helper */}
          <div className="mt-6 p-3 bg-slate-950/40 border border-slate-800/60 rounded-xl text-center">
            <p className="text-[11px] text-slate-400">
              For testing, click below to autofill demonstration supervisor credentials.
            </p>
            <button
              onClick={fillDemoCredentials}
              className="mt-2 text-xs font-semibold text-cyan-400 hover:underline hover:text-cyan-300"
            >
              Autofill Credentials
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Login;
