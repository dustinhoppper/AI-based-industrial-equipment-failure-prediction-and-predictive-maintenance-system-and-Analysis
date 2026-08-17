import React, { useState } from "react";
import { 
  FiTool, 
  FiClock, 
  FiCheckCircle, 
  FiUserPlus, 
  FiAlertCircle, 
  FiPlus, 
  FiUser, 
  FiCalendar 
} from "react-icons/fi";
import { TableSkeleton } from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { technicians } from "../data/dummyData";
import { apiService } from "../services/api";

const Maintenance = ({ 
  maintenance, 
  machines,
  onMaintenanceUpdate, 
  loading,
  prefilledMachineForMnt,
  setPrefilledMachineForMnt
}) => {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMnt, setSelectedMnt] = useState(null);
  
  // Assign Technician state
  const [selectedTech, setSelectedTech] = useState("");
  
  // Schedule New Maintenance state
  const [newMntMachineId, setNewMntMachineId] = useState("");
  const [newMntTech, setNewMntTech] = useState("");
  const [newMntDate, setNewMntDate] = useState("");
  const [newMntPriority, setNewMntPriority] = useState("Medium");
  const [submitLoading, setSubmitLoading] = useState(false);

  // Handle prefilled machine selection from monitoring quick buttons
  React.useEffect(() => {
    if (prefilledMachineForMnt) {
      setNewMntMachineId(prefilledMachineForMnt.id);
      setShowCreateModal(true);
    }
  }, [prefilledMachineForMnt]);

  const upcomingMaintenance = maintenance.filter(m => m.status !== "Completed");
  const completedMaintenance = maintenance.filter(m => m.status === "Completed");

  const handleOpenAssignModal = (mnt) => {
    setSelectedMnt(mnt);
    setSelectedTech(mnt.technician || technicians[0]);
    setShowAssignModal(true);
  };

  const handleAssignTech = async () => {
    if (!selectedMnt) return;
    try {
      await apiService.assignTechnician(selectedMnt.id, selectedTech);
      setShowAssignModal(false);
      onMaintenanceUpdate();
    } catch (err) {
      alert(err.message || "Failed to assign technician");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await apiService.updateMaintenanceStatus(id, status);
      onMaintenanceUpdate();
    } catch (err) {
      alert(err.message || "Failed to update status");
    }
  };

  const handleScheduleMnt = async (e) => {
    e.preventDefault();
    if (!newMntMachineId || !newMntTech || !newMntDate) {
      alert("Please fill in all details");
      return;
    }
    
    setSubmitLoading(true);
    const machine = machines.find(m => m.id === newMntMachineId);
    
    try {
      await apiService.scheduleMaintenance({
        machineId: newMntMachineId,
        machineName: machine ? machine.name : "Industrial Asset",
        scheduledDate: newMntDate,
        technician: newMntTech,
        priority: newMntPriority
      });
      
      setShowCreateModal(false);
      setNewMntMachineId("");
      setNewMntTech("");
      setNewMntDate("");
      setNewMntPriority("Medium");
      setPrefilledMachineForMnt(null);
      onMaintenanceUpdate();
    } catch (err) {
      alert(err.message || "Failed to schedule maintenance");
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <TableSkeleton rows={4} cols={5} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      
      {/* Maintenance controls bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 bg-slate-900/40 border border-slate-800 rounded-2xl shadow-xl">
        {/* Tabs */}
        <div className="flex gap-2 bg-slate-950/60 p-1.5 rounded-xl border border-slate-850 w-fit">
          <button
            onClick={() => setActiveTab("upcoming")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "upcoming" 
                ? "bg-cyan-600 text-slate-950 font-bold" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Upcoming Schedules ({upcomingMaintenance.length})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "completed" 
                ? "bg-cyan-600 text-slate-950 font-bold" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Completed History ({completedMaintenance.length})
          </button>
        </div>

        {/* Schedule Button */}
        <button
          onClick={() => {
            if (machines.length > 0) {
              setNewMntMachineId(machines[0].id);
            }
            setNewMntTech(technicians[0]);
            setShowCreateModal(true);
          }}
          className="py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
        >
          <FiPlus /> Schedule Service Ticket
        </button>
      </div>

      {/* Main content Area */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        
        {activeTab === "upcoming" ? (
          upcomingMaintenance.length === 0 ? (
            <div className="p-12">
              <EmptyState 
                title="No active service schedules"
                description="Click 'Schedule Service Ticket' above to schedule manual maintenance or assign technicians."
                icon={FiTool}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider bg-slate-950/10">
                    <th className="py-4 px-6">Ticket ID</th>
                    <th className="py-4 px-4">Equipment Details</th>
                    <th className="py-4 px-4">Scheduled Date</th>
                    <th className="py-4 px-4">Technician Assigned</th>
                    <th className="py-4 px-4">Priority</th>
                    <th className="py-4 px-4">Status & Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {upcomingMaintenance.map((mnt) => (
                    <tr key={mnt.id} className="hover:bg-slate-850/40 transition-colors">
                      <td className="py-4 px-6 font-semibold text-xs text-slate-400">{mnt.id}</td>
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-200">{mnt.machineName}</p>
                        <p className="text-[10px] text-slate-500 font-semibold">{mnt.machineId}</p>
                      </td>
                      <td className="py-4 px-4 text-slate-300">
                        <span className="flex items-center gap-1.5 text-xs">
                          <FiCalendar className="text-cyan-500" /> {new Date(mnt.scheduledDate).toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-200">{mnt.technician || "Unassigned"}</span>
                          <button
                            onClick={() => handleOpenAssignModal(mnt)}
                            className="p-1 text-cyan-400 hover:text-cyan-300 rounded hover:bg-slate-800"
                            title="Reassign Technician"
                          >
                            <FiUserPlus className="text-xs" />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          mnt.priority === "High" 
                            ? "bg-red-500/10 text-red-400 border border-red-500/10" 
                            : mnt.priority === "Medium"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/10"
                            : "bg-blue-500/10 text-blue-400 border border-blue-500/10"
                        }`}>
                          {mnt.priority}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <select
                            value={mnt.status}
                            onChange={(e) => handleStatusChange(mnt.id, e.target.value)}
                            className="bg-slate-950 border border-slate-850 text-slate-300 text-xs font-semibold rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                          
                          {mnt.status === "In Progress" && (
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          completedMaintenance.length === 0 ? (
            <div className="p-12">
              <EmptyState 
                title="No completed work history"
                description="Items will appear here once maintenance tickets are marked as 'Completed'."
                icon={FiCheckCircle}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider bg-slate-950/10">
                    <th className="py-4 px-6">Ticket ID</th>
                    <th className="py-4 px-4">Equipment Details</th>
                    <th className="py-4 px-4">Scheduled Date</th>
                    <th className="py-4 px-4">Technician Assigned</th>
                    <th className="py-4 px-4">Priority</th>
                    <th className="py-4 px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {completedMaintenance.map((mnt) => (
                    <tr key={mnt.id} className="hover:bg-slate-850/40 transition-colors">
                      <td className="py-4 px-6 font-semibold text-xs text-slate-400">{mnt.id}</td>
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-200">{mnt.machineName}</p>
                        <p className="text-[10px] text-slate-500 font-semibold">{mnt.machineId}</p>
                      </td>
                      <td className="py-4 px-4 text-slate-400">
                        <span className="flex items-center gap-1.5 text-xs">
                          <FiCalendar /> {new Date(mnt.scheduledDate).toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-300 font-medium">
                        {mnt.technician}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-950 text-slate-500">
                          {mnt.priority}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-950/40 text-emerald-400 border border-emerald-500/25">
                          <FiCheckCircle className="text-xs" /> Completed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      {/* MODAL: Assign Technician */}
      {showAssignModal && selectedMnt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowAssignModal(false)} />
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl relative z-10 animate-in zoom-in-95 duration-100">
            <h3 className="text-base font-bold text-slate-200 mb-2">Assign Technician</h3>
            <p className="text-xs text-slate-400 mb-4">
              Select an expert engineer to assign to service ticket <strong className="text-slate-200">{selectedMnt.id}</strong> ({selectedMnt.machineName}).
            </p>
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400" htmlFor="techSelect">Technician Name</label>
                <select
                  id="techSelect"
                  value={selectedTech}
                  onChange={(e) => setSelectedTech(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  {technicians.map((t, idx) => (
                    <option key={idx} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-800">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="flex-1 py-2 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignTech}
                  className="flex-1 py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs transition-colors"
                >
                  Assign Engineer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Schedule New Maintenance */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => {
            setShowCreateModal(false);
            setPrefilledMachineForMnt(null);
          }} />
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl relative z-10 animate-in zoom-in-95 duration-100">
            <h3 className="text-base font-bold text-slate-200 mb-2">Schedule Service Ticket</h3>
            <p className="text-xs text-slate-400 mb-5">
              Submit a preventative maintenance schedule for telemetry checking or manual repair.
            </p>

            <form onSubmit={handleScheduleMnt} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Machine ID */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400" htmlFor="mntMachineSelect">Target Asset ID</label>
                  <select
                    id="mntMachineSelect"
                    value={newMntMachineId}
                    onChange={(e) => setNewMntMachineId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.id} - {m.name} ({m.status})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Technician */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400" htmlFor="mntTechSelect">Lead Technician</label>
                  <select
                    id="mntTechSelect"
                    value={newMntTech}
                    onChange={(e) => setNewMntTech(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    {technicians.map((t, idx) => (
                      <option key={idx} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400" htmlFor="mntDate">Service Date</label>
                  <input
                    id="mntDate"
                    type="date"
                    required
                    value={newMntDate}
                    onChange={(e) => setNewMntDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-350 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-500 cursor-pointer"
                  />
                </div>

                {/* Priority */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400" htmlFor="mntPriority">Severity Priority</label>
                  <select
                    id="mntPriority"
                    value={newMntPriority}
                    onChange={(e) => setNewMntPriority(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setPrefilledMachineForMnt(null);
                  }}
                  className="flex-1 py-2 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-350 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="flex-1 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  {submitLoading ? "Submitting..." : "Schedule Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Maintenance;
