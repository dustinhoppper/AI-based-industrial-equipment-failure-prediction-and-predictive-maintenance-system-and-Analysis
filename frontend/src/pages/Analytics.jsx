import React from "react";
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  ArcElement, 
  Title, 
  Tooltip, 
  Legend, 
  Filler 
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { 
  faultTypeStats, 
  monthlyStats, 
  machineHealthDistribution 
} from "../data/dummyData";
import { ChartSkeleton } from "../components/LoadingSkeleton";
import { FiTrendingUp, FiCheckCircle, FiAlertOctagon, FiZap } from "react-icons/fi";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = ({ loading }) => {
  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  // 1. Line Chart: Fault Trends Over Time
  const lineChartData = {
    labels: monthlyStats.map(s => s.month),
    datasets: [
      {
        label: "Faults Detected",
        data: monthlyStats.map(s => s.faults),
        borderColor: "rgba(239, 68, 68, 0.8)", // red
        backgroundColor: "rgba(239, 68, 68, 0.05)",
        fill: true,
        tension: 0.35,
        pointBackgroundColor: "rgba(239, 68, 68, 1)",
        borderWidth: 2,
      },
      {
        label: "Scheduled Services",
        data: monthlyStats.map(s => s.scheduled),
        borderColor: "rgba(6, 182, 212, 0.8)", // cyan
        backgroundColor: "rgba(6, 182, 212, 0.05)",
        fill: true,
        tension: 0.35,
        pointBackgroundColor: "rgba(6, 182, 212, 1)",
        borderWidth: 2,
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: { color: "#94a3b8", font: { family: "sans-serif", size: 11 } }
      },
      tooltip: {
        backgroundColor: "#0f172a",
        titleColor: "#f1f5f9",
        bodyColor: "#cbd5e1",
        borderColor: "#334155",
        borderWidth: 1,
        padding: 10,
      }
    },
    scales: {
      y: {
        grid: { color: "rgba(51, 65, 85, 0.3)" },
        ticks: { color: "#64748b", font: { size: 10 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: "#64748b", font: { size: 10 } }
      }
    }
  };

  // 2. Bar Chart: Fault Types
  const barChartData = {
    labels: faultTypeStats.map(s => s.name),
    datasets: [
      {
        label: "Incidents Recorded",
        data: faultTypeStats.map(s => s.value),
        backgroundColor: [
          "rgba(239, 68, 68, 0.8)",  // Red
          "rgba(249, 115, 22, 0.8)", // Orange
          "rgba(234, 179, 8, 0.8)",  // Yellow
          "rgba(59, 130, 246, 0.8)", // Blue
          "rgba(16, 185, 129, 0.8)"  // Green
        ],
        borderWidth: 0,
        borderRadius: 6
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#0f172a",
        titleColor: "#f1f5f9",
        bodyColor: "#cbd5e1",
        borderColor: "#334155",
        borderWidth: 1,
        padding: 10,
      }
    },
    scales: {
      y: {
        grid: { color: "rgba(51, 65, 85, 0.3)" },
        ticks: { color: "#64748b", font: { size: 10 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: "#64748b", font: { size: 10 } }
      }
    }
  };

  // 3. Pie Chart: Machine Health Distribution
  const pieChartData = {
    labels: machineHealthDistribution.map(s => s.name),
    datasets: [
      {
        data: machineHealthDistribution.map(s => s.value),
        backgroundColor: [
          "rgba(16, 185, 129, 0.85)", // Green
          "rgba(249, 115, 22, 0.85)", // Orange
          "rgba(239, 68, 68, 0.85)"   // Red
        ],
        borderColor: "#0f172a",
        borderWidth: 2,
      }
    ]
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: "#94a3b8", boxWidth: 12, font: { size: 11 } }
      },
      tooltip: {
        backgroundColor: "#0f172a",
        titleColor: "#f1f5f9",
        bodyColor: "#cbd5e1",
        borderColor: "#334155",
        borderWidth: 1,
        padding: 10,
      }
    },
    cutout: "70%"
  };

  return (
    <div className="p-6 space-y-6">
      
      {/* Overview Stat Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Metric 1 */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <FiCheckCircle className="text-xl" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-extrabold uppercase">Equipment OEE</span>
            <span className="text-xl font-extrabold text-slate-200">92.4%</span>
            <span className="block text-[10px] text-emerald-400 font-medium mt-0.5">▲ +1.2% this month</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20">
            <FiAlertOctagon className="text-xl animate-pulse" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-extrabold uppercase">Avg Repair Delay</span>
            <span className="text-xl font-extrabold text-slate-200">3.8 Hours</span>
            <span className="block text-[10px] text-emerald-400 font-medium mt-0.5">▼ -15% reduction</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
            <FiTrendingUp className="text-xl" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-500 font-extrabold uppercase">Model Accuracy</span>
            <span className="text-xl font-extrabold text-slate-200">99.2% F1</span>
            <span className="block text-[10px] text-slate-400 font-medium mt-0.5">XGBoost & SVM Ensemble</span>
          </div>
        </div>

      </div>

      {/* Charts Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Line Chart: Fault & Service Trends */}
        <div className="lg:col-span-8 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-200">Fault & Service Frequency Trends</h3>
            <p className="text-xs text-slate-500">Monthly aggregate of predicted faults vs scheduled operations</p>
          </div>
          <div className="h-72 relative">
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </div>

        {/* Doughnut Chart: Health Distribution */}
        <div className="lg:col-span-4 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-200">Asset Health Division</h3>
            <p className="text-xs text-slate-500">Distribution of telemetry status flags</p>
          </div>
          <div className="h-56 relative mt-4">
            <Doughnut data={pieChartData} options={pieChartOptions} />
          </div>
        </div>

        {/* Bar Chart: Failure Modes */}
        <div className="lg:col-span-12 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-200">Incident Breakdown by Failure Mode</h3>
            <p className="text-xs text-slate-500">Classification distribution from predictive logs</p>
          </div>
          <div className="h-72 relative">
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </div>

      </div>

    </div>
  );
};

export default Analytics;
