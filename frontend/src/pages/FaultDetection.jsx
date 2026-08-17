import React, { useState, useEffect } from "react";
import { 
  FiZap, 
  FiCheckCircle, 
  FiAlertOctagon, 
  FiActivity, 
  FiAlertTriangle, 
  FiCornerDownRight,
  FiRefreshCw
} from "react-icons/fi";
import { apiService } from "../services/api";
import { FormSkeleton } from "../components/LoadingSkeleton";

const FaultDetection = ({ 
  machines, 
  selectedPreloadMachine, 
  onPredictionRun 
}) => {
  const [selectedMachineId, setSelectedMachineId] = useState("");
  const [temp, setTemp] = useState("");
  const [pressure, setPressure] = useState("");
  const [rpm, setRpm] = useState("");
  const [torque, setTorque] = useState("");
  const [toolWear, setToolWear] = useState("");
  
  // Machinery Photo State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Handle selected preloaded machine from monitoring shortcuts
  useEffect(() => {
    if (selectedPreloadMachine && selectedPreloadMachine.id !== selectedMachineId) {
      loadMachineParams(selectedPreloadMachine);
    } else if (machines.length > 0 && !selectedMachineId) {
      // Default to first machine only if none is selected yet
      loadMachineParams(machines[0]);
    }
  }, [selectedPreloadMachine, machines, selectedMachineId]);

  const loadMachineParams = (machine) => {
    setSelectedMachineId(machine.id);
    setTemp(machine.temp.toString());
    setPressure(machine.pressure.toString());
    setRpm(machine.rpm.toString());
    setTorque(machine.torque.toString());
    setToolWear(machine.toolWear.toString());
    setImageFile(null);
    setImagePreview("");
    setResult(null); // Clear previous result
  };

  const handleMachineSelectChange = (e) => {
    const mId = e.target.value;
    setSelectedMachineId(mId);
    const machine = machines.find(m => m.id === mId);
    if (machine) {
      loadMachineParams(machine);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size exceeds the 5MB limit.");
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError("");
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);

    // Validate inputs
    if (
      isNaN(temp) || isNaN(pressure) || isNaN(rpm) || isNaN(torque) || isNaN(toolWear) ||
      temp === "" || pressure === "" || rpm === "" || torque === "" || toolWear === ""
    ) {
      setError("Please ensure all telemetry parameters are valid numeric numbers.");
      setLoading(false);
      return;
    }

    try {
      let uploadedImageUrl = null;
      
      // Upload image first if present
      if (imageFile) {
        setUploadingImage(true);
        try {
          const uploadRes = await apiService.uploadImage(imageFile);
          if (uploadRes.success) {
            uploadedImageUrl = uploadRes.imageUrl;
          }
        } catch (uploadErr) {
          console.error("Image upload failed:", uploadErr);
          // Non-blocking, we can still proceed with standard ML prediction
        } finally {
          setUploadingImage(false);
        }
      }

      const params = {
        temp: parseFloat(temp),
        pressure: parseFloat(pressure),
        rpm: parseFloat(rpm),
        torque: parseFloat(torque),
        toolWear: parseFloat(toolWear),
        machineId: selectedMachineId,
        imageUrl: uploadedImageUrl
      };
      
      const prediction = await apiService.predictFault(params);
      setResult(prediction);

      // Trigger update in main App to refresh machines and alerts if a fault is created
      if (onPredictionRun) {
        onPredictionRun();
      }
    } catch (err) {
      setError(err.message || "ML Model endpoint failed to respond.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTemp("70.0");
    setPressure("100.0");
    setRpm("1500");
    setTorque("400");
    setToolWear("15.0");
    setImageFile(null);
    setImagePreview("");
    setResult(null);
    setError("");
  };

  return (
    <div className="p-6 space-y-6">
      
      {/* Page description banner */}
      <div className="glass-panel rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-sky-500/20 blur-[80px] pointer-events-none" />
        <div className="relative z-10">
          <h3 className="text-lg font-extrabold text-slate-100 flex items-center gap-2">
            <FiActivity className="text-sky-400 text-xl animate-pulse" /> AI Predictive Diagnostic Center
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-medium leading-relaxed">
            Execute machine learning inference based on physical sensors. Our model uses gradient boosting models to output fault probability, classify failure mechanics, and prescribe remediation actions.
          </p>
        </div>
        
        {/* Machine Quick Selector */}
        <div className="flex items-center gap-3 w-full md:w-auto relative z-10">
          <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 whitespace-nowrap" htmlFor="assetSelect">
            Quick Asset Load:
          </label>
          <select
            id="assetSelect"
            value={selectedMachineId}
            onChange={handleMachineSelectChange}
            className="w-full md:w-56 bg-slate-950/60 border border-white/10 text-sky-300 text-sm font-bold rounded-xl px-4 py-2.5 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 cursor-pointer shadow-inner appearance-none relative"
            style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2338bdf8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.7rem top 50%', backgroundSize: '0.65rem auto' }}
          >
            {machines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} - {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Telemetry Input Form */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 blur-[60px] pointer-events-none" />
          <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4 relative z-10">
            <h3 className="text-base font-extrabold text-slate-100 uppercase tracking-widest text-[11px]">Sensor Telemetry Input Variables</h3>
            <button 
              onClick={resetForm}
              className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1.5 transition-colors"
            >
              <FiRefreshCw className="text-[12px]" /> Reset Fields
            </button>
          </div>

          {error && (
            <div className="flex gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs items-center mb-6 font-bold shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <FiAlertTriangle className="text-lg flex-shrink-0 animate-pulse" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handlePredict} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Temperature */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 flex justify-between" htmlFor="temp">
                  <span className="text-sky-400">Operating Temperature (°C)</span>
                  <span className="text-slate-500">Normal: 60 - 85°C</span>
                </label>
                <input
                  id="temp"
                  type="text"
                  required
                  placeholder="e.g. 78.5"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-sm font-bold text-slate-200 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 transition-all shadow-inner"
                />
              </div>

              {/* Pressure */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 flex justify-between" htmlFor="pressure">
                  <span className="text-sky-400">Operating Pressure (PSI)</span>
                  <span className="text-slate-500">Normal: 80 - 125 PSI</span>
                </label>
                <input
                  id="pressure"
                  type="text"
                  required
                  placeholder="e.g. 115.0"
                  value={pressure}
                  onChange={(e) => setPressure(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-sm font-bold text-slate-200 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 transition-all shadow-inner"
                />
              </div>

              {/* RPM */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 flex justify-between" htmlFor="rpm">
                  <span className="text-sky-400">Rotational Speed (RPM)</span>
                  <span className="text-slate-500">Normal: 800 - 2200 RPM</span>
                </label>
                <input
                  id="rpm"
                  type="text"
                  required
                  placeholder="e.g. 1500"
                  value={rpm}
                  onChange={(e) => setRpm(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-sm font-bold text-slate-200 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 transition-all shadow-inner"
                />
              </div>

              {/* Torque */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 flex justify-between" htmlFor="torque">
                  <span className="text-sky-400">Operating Torque (Nm)</span>
                  <span className="text-slate-500">Normal: 250 - 550 Nm</span>
                </label>
                <input
                  id="torque"
                  type="text"
                  required
                  placeholder="e.g. 420"
                  value={torque}
                  onChange={(e) => setTorque(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-sm font-bold text-slate-200 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 transition-all shadow-inner"
                />
              </div>

              {/* Tool Wear */}
              <div className="col-span-1 md:col-span-2 space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 flex justify-between" htmlFor="toolWear">
                  <span className="text-sky-400">Tool Wear Component Thickness (mm)</span>
                  <span className="text-red-400">Critical Threshold: &gt;80mm</span>
                </label>
                <input
                  id="toolWear"
                  type="text"
                  required
                  placeholder="e.g. 12.4"
                  value={toolWear}
                  onChange={(e) => setToolWear(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-sm font-bold text-slate-200 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/40 transition-all shadow-inner"
                />
              </div>

              {/* Machinery Visual Scan Upload */}
              <div className="col-span-1 md:col-span-2 space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                  Machinery Component Scan / Photo (Optional)
                </label>
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 hover:border-sky-500/50 rounded-2xl p-6 bg-slate-900/30 transition-all cursor-pointer relative group">
                  <div className="absolute inset-0 bg-sky-500/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
                  {imagePreview ? (
                    <div className="w-full flex flex-col items-center space-y-3 relative z-10">
                      <img 
                        src={imagePreview} 
                        alt="Equipment inspection scan" 
                        className="max-h-48 rounded-xl object-cover border border-white/10 shadow-lg"
                      />
                      <button 
                        type="button"
                        onClick={handleRemoveImage}
                        className="text-[10px] uppercase tracking-wider text-red-400 hover:text-red-300 font-extrabold hover:underline"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer py-6 relative z-10">
                      <span className="text-3xl text-slate-500 group-hover:text-sky-400 mb-2 transition-colors drop-shadow-lg">📷</span>
                      <span className="text-sm font-bold text-slate-300 group-hover:text-slate-200 transition-colors">
                        Click to select or drag machinery scan here
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 mt-1 uppercase tracking-wider">PNG, JPG or JPEG (max 5MB)</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageChange} 
                        className="hidden" 
                      />
                    </label>
                  )}
                </div>
              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto md:px-10 py-4 bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_20px_rgba(14,165,233,0.4)] hover:shadow-[0_0_30px_rgba(14,165,233,0.6)] disabled:shadow-none flex items-center justify-center gap-2 ml-auto transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:text-slate-500"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></span>
                  Querying AI Decision Tree...
                </>
              ) : (
                <>
                  <FiZap className="text-lg" /> Predict Fault Status
                </>
              )}
            </button>
          </form>
        </div>

        {/* Prediction Output Results Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-3xl p-6 min-h-[420px] flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-sky-500/5 blur-[100px] pointer-events-none" />
            <div className="relative z-10">
              <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-100 border-b border-white/5 pb-4 mb-6">
                Predictive Diagnostic Output
              </h3>

              {loading && (
                <div className="flex flex-col items-center justify-center py-20 space-y-6">
                  <div className="w-16 h-16 rounded-full border-4 border-sky-500/20 border-t-sky-500 animate-spin drop-shadow-[0_0_15px_rgba(14,165,233,0.5)]" />
                  <span className="text-xs text-sky-400 font-bold uppercase tracking-wider animate-pulse">Running Neural Network Inference...</span>
                </div>
              )}

              {!loading && !result && (
                <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500">
                  <div className="p-4 bg-slate-900/50 rounded-2xl border border-white/5 mb-4 shadow-inner">
                    <FiZap className="text-5xl text-sky-500/30 animate-pulse" />
                  </div>
                  <span className="text-sm font-bold text-slate-300">Awaiting Telemetry Input</span>
                  <p className="text-xs text-slate-500 max-w-xs mt-2 font-medium leading-relaxed">
                    Enter physical parameters and execute the model. The telemetry will be checked against our high precision XGBoost classifier.
                  </p>
                </div>
              )}

              {!loading && result && (
                <div className="space-y-6 animate-in fade-in duration-500 slide-in-from-bottom-4">
                  
                  {/* Status Box */}
                  <div className={`flex items-center gap-4 p-5 rounded-2xl border backdrop-blur-md shadow-lg ${
                    result.status === "Fault Detected"
                      ? "bg-red-500/10 border-red-500/30 text-red-200 shadow-[0_0_20px_rgba(239,68,68,0.2)]"
                      : "bg-emerald-500/10 border-emerald-500/30 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                  }`}>
                    {result.status === "Fault Detected" ? (
                      <div className="p-3 bg-red-500/20 rounded-xl border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.4)]">
                        <FiAlertOctagon className="text-3xl text-red-400 flex-shrink-0 animate-bounce" />
                      </div>
                    ) : (
                      <div className="p-3 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
                        <FiCheckCircle className="text-3xl text-emerald-400 flex-shrink-0" />
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 opacity-80">Classified Status</span>
                      <h4 className="font-extrabold text-lg tracking-wide mt-0.5 drop-shadow-sm">
                        {result.status === "Fault Detected" ? "ALERT: FAULT DETECTED" : "SYSTEM STABLE"}
                      </h4>
                      {result.status === "Fault Detected" && (
                        <p className="text-xs text-red-300 mt-1 font-bold uppercase tracking-wider">Type: <span className="text-red-100">{result.faultType}</span></p>
                      )}
                    </div>
                  </div>

                  {/* Meter Bar */}
                  <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                    <div className="flex justify-between items-center text-[10px] uppercase tracking-widest font-extrabold text-slate-400 mb-3">
                      <span>Fault Probability Indicator</span>
                      <span className={`text-sm ${result.probability >= 50 ? 'text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]' : 'text-emerald-400'}`}>
                        {result.probability}%
                      </span>
                    </div>
                    <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden border border-white/10 shadow-inner">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          result.probability >= 75 
                            ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" 
                            : result.probability >= 50 
                            ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]"
                            : "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"
                        }`}
                        style={{ width: `${result.probability}%` }}
                      />
                    </div>
                  </div>

                  {/* Reasons / Contributing Factors */}
                  <div className="px-1">
                    <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400">Telemetry Factors Analyzed:</span>
                    <ul className="mt-3 space-y-2 text-xs font-medium text-slate-300">
                      {result.reasons.map((r, idx) => (
                        <li key={idx} className="flex items-start gap-2 bg-slate-900/30 p-2.5 rounded-lg border border-white/5">
                          <FiCornerDownRight className="text-sky-500 text-sm flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="p-5 bg-sky-500/5 border border-sky-500/20 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/10 blur-[30px] pointer-events-none" />
                    <span className="relative z-10 text-[10px] font-extrabold uppercase tracking-widest text-sky-400 flex items-center gap-1.5 mb-2">
                      <FiZap /> Prescriptive Action:
                    </span>
                    <p className="relative z-10 text-sm text-slate-200 leading-relaxed font-bold">
                      {result.recommendedAction}
                    </p>
                  </div>

                  {/* Uploaded Component Photo */}
                  {result.imageUrl && (
                    <div className="p-4 bg-slate-900/50 border border-white/5 rounded-2xl">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Inspected Component Photo:</span>
                      <img 
                        src={result.imageUrl} 
                        alt="Inspected equipment component" 
                        className="mt-3 w-full max-h-56 rounded-xl object-cover border border-white/10 shadow-lg"
                      />
                    </div>
                  )}

                </div>
              )}
            </div>
            
            {result && !loading && (
              <p className="relative z-10 text-[10px] font-extrabold tracking-widest uppercase text-slate-500 text-center border-t border-white/5 pt-5 mt-5">
                Decision Logged <span className="mx-2">•</span> Ref: NALCO-ML-{(result.probability * 17).toFixed(0)}
              </p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default FaultDetection;
