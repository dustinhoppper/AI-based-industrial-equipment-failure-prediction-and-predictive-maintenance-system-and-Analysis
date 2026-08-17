import React, { useState } from "react";
import { 
  FiFileText, 
  FiDownload, 
  FiFilter, 
  FiCalendar, 
  FiCheckCircle, 
  FiDatabase,
  FiZap
} from "react-icons/fi";
import { apiService } from "../services/api";

const Reports = ({ machines }) => {
  const [machineId, setMachineId] = useState("ALL");
  const [startDate, setStartDate] = useState("2026-06-01");
  const [endDate, setEndDate] = useState("2026-06-12");
  
  const [loading, setLoading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(null);
  const [error, setError] = useState("");

  const handleDownload = async (format) => {
    setLoading(true);
    setDownloadSuccess(null);
    setError("");

    try {
      const result = await apiService.downloadReport(format, {
        machineId,
        startDate,
        endDate
      });
      setDownloadSuccess(result);
    } catch (err) {
      setError(err.message || "Failed to compile report archive.");
    } finally {
      setLoading(false);
    }
  };

  const [dbLogs, setDbLogs] = useState([]);

  React.useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await apiService.getHistory();
        if (Array.isArray(data) && data.length > 0) {
          setDbLogs(data.map(log => ({
            timestamp: log.timestamp ? log.timestamp.replace('T', ' ').slice(0, 19) : new Date().toISOString().replace('T', ' ').slice(0, 19),
            machineId: log.machine_id || "NALCO-SYS",
            type: "ML Inference",
            status: log.status || "Normal",
            confidence: log.probability != null ? `${log.probability}%` : "50.0%"
          })));
        }
      } catch (err) {
        console.warn("Could not load backend prediction logs:", err);
      }
    };
    fetchLogs();
  }, []);

  const defaultLogs = [
    { timestamp: "2026-06-12 09:15:24", machineId: "NALCO-RK-302", type: "ML Inference", status: "Fault Detected", confidence: "94.2%" },
    { timestamp: "2026-06-12 08:30:11", machineId: "NALCO-CH-202", type: "ML Inference", status: "Fault Detected", confidence: "91.2%" },
    { timestamp: "2026-06-12 07:11:45", machineId: "NALCO-BM-101", type: "Live Sensor", status: "Normal", confidence: "4.5%" },
    { timestamp: "2026-06-12 05:45:00", machineId: "NALCO-SP-204", type: "ML Inference", status: "Normal", confidence: "58.4%" },
    { timestamp: "2026-06-11 23:10:02", machineId: "NALCO-AC-405", type: "System Check", status: "Normal", confidence: "2.1%" },
    { timestamp: "2026-06-11 16:20:18", machineId: "NALCO-IA-401", type: "ML Inference", status: "Normal", confidence: "72.4%" }
  ];

  const logsToDisplay = dbLogs.length > 0 ? dbLogs : defaultLogs;
  const previewLogs = logsToDisplay.filter(log => machineId === "ALL" || log.machineId === machineId);

  return (
    <div className="p-6 space-y-6">
      
      {/* Configuration & Filters Row */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-200">Compile Plant Telemetry Archives</h3>
          <p className="text-xs text-slate-400 mt-1">
            Specify dates and target equipment to bundle neural network log logs and sensor metrics into PDF or CSV sheets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-850">
          {/* Machine ID */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400" htmlFor="reportAssetSelect">Filter Asset ID</label>
            <select
              id="reportAssetSelect"
              value={machineId}
              onChange={(e) => setMachineId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-350 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="ALL">All Assets Combined</option>
              {machines.map((m) => (
                <option key={m.id} value={m.id}>{m.id} - {m.name}</option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400" htmlFor="reportStartDate">Range Start Date</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                <FiCalendar className="text-cyan-500" />
              </span>
              <input
                id="reportStartDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
              />
            </div>
          </div>

          {/* End Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400" htmlFor="reportEndDate">Range End Date</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                <FiCalendar className="text-cyan-500" />
              </span>
              <input
                id="reportEndDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Download Buttons Panel */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-850">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <FiDatabase className="text-slate-400" />
            <span>Targeting {previewLogs.length} matching entries in DB cache.</span>
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            {/* CSV */}
            <button
              onClick={() => handleDownload("csv")}
              disabled={loading}
              className="flex-1 sm:flex-initial py-2.5 px-5 border border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-300 hover:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
            >
              <FiDownload /> Export CSV Sheet
            </button>
            {/* PDF */}
            <button
              onClick={() => handleDownload("pdf")}
              disabled={loading}
              className="flex-1 sm:flex-initial py-2.5 px-5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
            >
              <FiFileText /> Compile PDF Report
            </button>
          </div>
        </div>
      </div>

      {/* Loadings & Alerts Feedback */}
      {loading && (
        <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-400 animate-pulse">Running telemetry database queries & building file...</p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-950/30 border border-red-900/40 rounded-2xl text-red-400 text-xs">
          {error}
        </div>
      )}

      {downloadSuccess && (
        <div className="p-5 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl text-emerald-200 animate-in fade-in duration-300 flex items-start gap-4">
          <FiCheckCircle className="text-2xl text-emerald-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">Report Generated Successfully!</h4>
            <p className="text-xs text-slate-400 mt-1">
              File saved: <strong className="text-slate-200">{downloadSuccess.fileName}</strong> ({downloadSuccess.recordCount} rows, compiled in {downloadSuccess.timestamp.split('T')[1].slice(0,5)}).
            </p>
            <p className="text-[10px] text-emerald-400/80 font-bold mt-1 uppercase tracking-wide">✔ Download complete</p>
          </div>
        </div>
      )}

      {/* Report Preview Table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-slate-950/20 border-b border-slate-800">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Telemetry Export Preview</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">Top entries matching the active filter selection</p>
        </div>

        {previewLogs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No history matched filters. Try selecting a different asset or expanding date range.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase bg-slate-950/5">
                  <th className="py-3 px-6">Timestamp</th>
                  <th className="py-3 px-4">Asset ID</th>
                  <th className="py-3 px-4">Data Type</th>
                  <th className="py-3 px-4">Result Status</th>
                  <th className="py-3 px-6 text-right">Model Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/30">
                {previewLogs.map((log, idx) => (
                  <tr key={idx} className="hover:bg-slate-850/20">
                    <td className="py-3 px-6 text-slate-400">{log.timestamp}</td>
                    <td className="py-3 px-4 font-bold text-slate-300">{log.machineId}</td>
                    <td className="py-3 px-4 text-slate-400">{log.type}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        log.status === "Fault Detected" 
                          ? "bg-red-950/30 text-red-400 border border-red-500/10" 
                          : "bg-emerald-950/30 text-emerald-400 border border-emerald-500/10"
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right font-medium text-slate-300">{log.confidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default Reports;
