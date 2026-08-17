import React from "react";
import { FiCpu, FiActivity, FiShield, FiArrowRight } from "react-icons/fi";

const Home = ({ onLoginClick }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden">
      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-40 w-[800px] h-[800px] rounded-full bg-cyan-900/10 blur-[150px]" />
        <div className="absolute top-1/3 -left-40 w-[600px] h-[600px] rounded-full bg-blue-900/10 blur-[150px]" />
        <div className="absolute -bottom-40 right-1/4 w-[700px] h-[700px] rounded-full bg-slate-800/30 blur-[120px]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 w-full px-6 py-6 md:px-12 flex justify-between items-center border-b border-slate-800/50 bg-slate-950/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white font-bold text-lg">
            N
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-wider text-slate-100 uppercase leading-none">
              NALCO
            </h1>
            <p className="text-[10px] font-semibold text-cyan-400 uppercase tracking-widest leading-none mt-1">
              Industrial AI
            </p>
          </div>
        </div>
        <button
          onClick={onLoginClick}
          className="px-6 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-cyan-400 border border-slate-700 hover:border-cyan-500/50 font-semibold rounded-full transition-all text-sm flex items-center gap-2"
        >
          Engineer Login <FiArrowRight />
        </button>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 container mx-auto px-6 pt-24 pb-20 md:pt-32 md:pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/40 border border-cyan-800/30 text-cyan-400 text-sm font-semibold mb-8 animate-fade-in-up">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" /> Real-Time Telemetry Platform
        </div>
        
        <h2 className="text-5xl md:text-7xl font-extrabold text-slate-100 tracking-tight leading-tight max-w-4xl mx-auto mb-8 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
          Next-Generation <br className="hidden md:block" />
          <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
            Predictive Maintenance
          </span>
        </h2>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed animate-fade-in-up" style={{ animationDelay: "200ms" }}>
          Empower NALCO's operations with AI-driven anomaly detection. Monitor kilns, potlines, and power generators in real-time to prevent unscheduled outages and maximize efficiency.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
          <button
            onClick={onLoginClick}
            className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-extrabold text-base rounded-full transition-all shadow-xl shadow-cyan-500/20 active:scale-95 flex items-center gap-2"
          >
            Enter System <FiArrowRight className="text-lg" />
          </button>
        </div>
      </main>

      {/* Features Grid */}
      <section className="relative z-10 container mx-auto px-6 py-20 border-t border-slate-800/50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-sm hover:bg-slate-900/60 transition-colors group">
            <div className="w-14 h-14 rounded-2xl bg-cyan-950/50 border border-cyan-900/50 flex items-center justify-center text-cyan-400 text-2xl mb-6 group-hover:scale-110 transition-transform">
              <FiCpu />
            </div>
            <h3 className="text-xl font-bold text-slate-200 mb-3">AI Diagnostics</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              State-of-the-art XGBoost and Random Forest models detect subtle vibrational and thermal anomalies before catastrophic failure occurs.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-sm hover:bg-slate-900/60 transition-colors group">
            <div className="w-14 h-14 rounded-2xl bg-blue-950/50 border border-blue-900/50 flex items-center justify-center text-blue-400 text-2xl mb-6 group-hover:scale-110 transition-transform">
              <FiActivity />
            </div>
            <h3 className="text-xl font-bold text-slate-200 mb-3">100Hz Telemetry</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Continuous processing of high-frequency sensor data, streaming live metrics to the engineering dashboard with near-zero latency.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-sm hover:bg-slate-900/60 transition-colors group">
            <div className="w-14 h-14 rounded-2xl bg-indigo-950/50 border border-indigo-900/50 flex items-center justify-center text-indigo-400 text-2xl mb-6 group-hover:scale-110 transition-transform">
              <FiShield />
            </div>
            <h3 className="text-xl font-bold text-slate-200 mb-3">Automated Safety</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Instant alerts and autonomous maintenance scheduling minimize downtime and extend the lifecycle of critical industrial assets.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/50 py-8 text-center text-slate-500 text-xs">
        <p>© {new Date().getFullYear()} National Aluminium Company Limited (NALCO). All rights reserved.</p>
        <p className="mt-1">Internal Engineering Use Only.</p>
      </footer>

      {/* Basic Keyframe Animations embedded for Home page specifically */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }
      `}} />
    </div>
  );
};

export default Home;
