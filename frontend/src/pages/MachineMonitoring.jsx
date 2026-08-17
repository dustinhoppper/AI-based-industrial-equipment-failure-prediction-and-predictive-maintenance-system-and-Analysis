import React, { useState, useMemo } from "react";
import { 
  FiSearch, 
  FiFilter, 
  FiChevronLeft, 
  FiChevronRight, 
  FiZap, 
  FiTool, 
  FiEye,
  FiAlertTriangle 
} from "react-icons/fi";
import { TableSkeleton } from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

const MachineMonitoring = ({ 
  machines, 
  onSelectMachineForPredict,
  onScheduleMaintenance,
  loading 
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filters
  const filteredMachines = useMemo(() => {
    return machines.filter((m) => {
      const matchesSearch = 
        m.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = 
        statusFilter === "ALL" || 
        m.status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [machines, searchTerm, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredMachines.length / itemsPerPage);
  const paginatedMachines = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredMachines.slice(start, start + itemsPerPage);
  }, [filteredMachines, currentPage]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Reset page when filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  if (loading) {
    return (
      <div className="p-6">
        <TableSkeleton rows={6} cols={7} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      
      {/* Search & Filter Header bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 glass-panel rounded-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-sky-500/5 to-indigo-500/5 pointer-events-none" />
        
        {/* Search */}
        <div className="relative flex-1 max-w-md z-10">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sky-500 pointer-events-none">
            <FiSearch className="drop-shadow-[0_0_8px_rgba(14,165,233,0.5)]" />
          </span>
          <input
            type="text"
            placeholder="Search assets by ID, name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-white/10 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 transition-all shadow-inner"
          />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-3 z-10">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 whitespace-nowrap uppercase tracking-wider">
            <FiFilter className="text-sky-400" /> Filter:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950/60 border border-white/10 text-slate-200 text-sm font-semibold rounded-xl px-4 py-2.5 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 cursor-pointer shadow-inner appearance-none pr-8 relative"
            style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.7rem top 50%', backgroundSize: '0.65rem auto' }}
          >
            <option value="ALL">All Equipment</option>
            <option value="Healthy">Healthy</option>
            <option value="Warning">Warning</option>
            <option value="Fault Detected">Fault Detected</option>
            <option value="Maintenance Scheduled">Scheduled</option>
          </select>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="px-6 py-5 bg-slate-950/30 border-b border-white/5 flex justify-between items-center relative">
          <div className="absolute top-0 right-1/4 w-32 h-32 bg-sky-500/10 blur-[50px] pointer-events-none" />
          <div className="relative z-10">
            <h3 className="text-lg font-extrabold text-slate-100 tracking-wide">Refinery Telemetry Dashboard</h3>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Live operational telemetry inputs from NALCO assets</p>
          </div>
          <span className="relative z-10 text-[10px] font-extrabold tracking-widest text-sky-400 bg-sky-500/10 px-4 py-1.5 rounded-lg border border-sky-500/30 shadow-[0_0_10px_rgba(14,165,233,0.2)] uppercase">
            {filteredMachines.length} Assets Found
          </span>
        </div>

        {filteredMachines.length === 0 ? (
          <div className="p-12">
            <EmptyState 
              title="No assets found matching parameters"
              description="Ensure your search spelling is correct or select a different status filter above."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 font-bold text-[10px] uppercase tracking-widest bg-slate-950/40">
                    <th className="py-4 px-6">Asset ID</th>
                    <th className="py-4 px-4">Equipment Details</th>
                    <th className="py-4 px-4 text-center">Temp (°C)</th>
                    <th className="py-4 px-4 text-center">Pressure (PSI)</th>
                    <th className="py-4 px-4 text-center">RPM</th>
                    <th className="py-4 px-4 text-center">Torque (Nm)</th>
                    <th className="py-4 px-4 text-center">Health Status</th>
                    <th className="py-4 px-6 text-center">Diagnostics</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paginatedMachines.map((machine) => {
                    const isHealthy = machine.status === "Healthy";
                    const isFault = machine.status === "Fault Detected";
                    const isWarning = machine.status === "Warning";
                    
                    return (
                      <tr key={machine.id} className="hover:bg-white/5 transition-colors group">
                        {/* ID */}
                        <td className="py-4 px-6 font-bold text-xs text-sky-400 tracking-wider">
                          {machine.id}
                        </td>
                        {/* Details */}
                        <td className="py-4 px-4">
                          <p className="font-extrabold text-slate-200 group-hover:text-white transition-colors">{machine.name}</p>
                          <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">{machine.location}</p>
                        </td>
                        {/* Temp */}
                        <td className={`py-4 px-4 text-center font-bold text-sm ${
                          machine.temp > 95 ? "text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" : machine.temp > 85 ? "text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" : "text-slate-300"
                        }`}>
                          {machine.temp.toFixed(1)}°
                        </td>
                        {/* Pressure */}
                        <td className={`py-4 px-4 text-center font-bold text-sm ${
                          machine.pressure > 140 ? "text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" : "text-slate-300"
                        }`}>
                          {machine.pressure.toFixed(1)}
                        </td>
                        {/* RPM */}
                        <td className="py-4 px-4 text-center text-sm font-medium text-slate-300">
                          {machine.rpm}
                        </td>
                        {/* Torque */}
                        <td className="py-4 px-4 text-center text-sm font-medium text-slate-300">
                          {machine.torque.toFixed(1)}
                        </td>
                        {/* Status */}
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-[9px] font-extrabold uppercase tracking-widest border ${
                            isHealthy 
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]" 
                              : isFault 
                              ? "bg-red-500/10 text-red-400 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse" 
                              : isWarning 
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                              : "bg-blue-500/10 text-blue-400 border-blue-500/30"
                          }`}>
                            {machine.status}
                          </span>
                        </td>
                        {/* Actions */}
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-center gap-2">
                            {/* Run Diagnostics */}
                            <button
                              onClick={() => onSelectMachineForPredict(machine)}
                              className="p-2 bg-sky-500/10 hover:bg-sky-500 text-sky-400 hover:text-slate-950 rounded-xl border border-sky-500/30 hover:border-transparent hover:shadow-[0_0_15px_rgba(14,165,233,0.6)] transition-all transform hover:-translate-y-0.5"
                              title="Send Telemetry to ML Predictor"
                            >
                              <FiZap className="text-base" />
                            </button>
                            
                            {/* Schedule Maintenance */}
                            <button
                              onClick={() => onScheduleMaintenance(machine)}
                              className="p-2 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-slate-950 rounded-xl border border-amber-500/30 hover:border-transparent hover:shadow-[0_0_15px_rgba(245,158,11,0.6)] transition-all transform hover:-translate-y-0.5"
                              title="Schedule Service/Technician"
                            >
                              <FiTool className="text-base" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 bg-slate-950/15 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>
                  Showing page <strong className="text-slate-200">{currentPage}</strong> of{" "}
                  <strong className="text-slate-200">{totalPages}</strong> ({filteredMachines.length} assets)
                </span>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1.5 bg-slate-950/60 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:hover:text-slate-400 transition-all cursor-pointer"
                  >
                    <FiChevronLeft className="text-lg" />
                  </button>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 bg-slate-950/60 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:hover:text-slate-400 transition-all cursor-pointer"
                  >
                    <FiChevronRight className="text-lg" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

    </div>
  );
};

export default MachineMonitoring;
