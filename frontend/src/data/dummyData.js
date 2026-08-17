// Dummy data for NALCO AI-Based Industrial Equipment Fault Detection System

export const initialMachines = [
  { id: "NALCO-BM-101", name: "Ball Mill Compressor", temp: 78.4, pressure: 120.5, rpm: 1500, torque: 420.2, toolWear: 12.4, status: "Healthy", location: "Refinery - Grinding Section" },
  { id: "NALCO-SP-204", name: "Smelter Potline Feed Pump", temp: 95.2, pressure: 145.8, rpm: 1800, torque: 510.5, toolWear: 45.2, status: "Warning", location: "Smelter - Potline 1" },
  { id: "NALCO-RK-302", name: "Rotary Kiln Main Drive", temp: 112.6, pressure: 98.2, rpm: 1200, torque: 680.1, toolWear: 82.5, status: "Fault Detected", location: "Refinery - Calcinator" },
  { id: "NALCO-AC-405", name: "Alumina Classifier Fan", temp: 62.1, pressure: 85.4, rpm: 2100, torque: 280.4, toolWear: 5.1, status: "Healthy", location: "Refinery - Classification" },
  { id: "NALCO-TG-501", name: "Steam Turbine Generator", temp: 82.5, pressure: 310.2, rpm: 3000, torque: 1250.6, toolWear: 8.7, status: "Maintenance Scheduled", location: "Captive Power Plant" },
  { id: "NALCO-BC-102", name: "Bauxite Primary Crusher", temp: 88.9, pressure: 115.3, rpm: 950, torque: 890.3, toolWear: 64.8, status: "Healthy", location: "Mines & Refinery - Crushing" },
  { id: "NALCO-CH-202", name: "Coal Conveyor Belt Drive", temp: 104.3, pressure: 72.1, rpm: 800, torque: 450.8, toolWear: 91.2, status: "Fault Detected", location: "Captive Power Plant - Coal Handling" },
  { id: "NALCO-SP-205", name: "Smelter Potline Feed Pump B", temp: 68.3, pressure: 118.4, rpm: 1750, torque: 495.2, toolWear: 18.3, status: "Healthy", location: "Smelter - Potline 2" },
  { id: "NALCO-CF-303", name: "Clarifier Slurry Pump", temp: 72.8, pressure: 135.0, rpm: 1450, torque: 380.1, toolWear: 28.6, status: "Healthy", location: "Refinery - Alumina Hydrate" },
  { id: "NALCO-IA-401", name: "Instrument Air Compressor", temp: 89.2, pressure: 155.4, rpm: 2200, torque: 320.5, toolWear: 72.4, status: "Warning", location: "Utility Section" }
];

export const initialMaintenance = [
  { id: "MNT-901", machineId: "NALCO-TG-501", machineName: "Steam Turbine Generator", scheduledDate: "2026-06-15", technician: "Dr. Rajesh Kumar", status: "Pending", priority: "High" },
  { id: "MNT-902", machineId: "NALCO-RK-302", machineName: "Rotary Kiln Main Drive", scheduledDate: "2026-06-18", technician: "Siddharth Sen", status: "Pending", priority: "High" },
  { id: "MNT-903", machineId: "NALCO-SP-204", machineName: "Smelter Potline Feed Pump", scheduledDate: "2026-06-12", technician: "Amit Sharma", status: "In Progress", priority: "Medium" },
  { id: "MNT-904", machineId: "NALCO-BM-101", machineName: "Ball Mill Compressor", scheduledDate: "2026-06-08", technician: "Amit Sharma", status: "Completed", priority: "Medium" },
  { id: "MNT-905", machineId: "NALCO-AC-405", machineName: "Alumina Classifier Fan", scheduledDate: "2026-06-05", technician: "Sanjay Raut", status: "Completed", priority: "Low" }
];

export const initialAlerts = [
  { id: "ALT-001", time: "2026-06-12T09:15:00", machineId: "NALCO-RK-302", severity: "Critical", message: "Rotary Kiln Main Drive temperature exceeded safety threshold (112.6°C). High risk of bearing damage.", read: false },
  { id: "ALT-002", time: "2026-06-12T08:30:00", machineId: "NALCO-CH-202", severity: "Critical", message: "Coal Conveyor Belt Drive tool wear at critical level (91.2%). Drive motor overstrain detected.", read: false },
  { id: "ALT-003", time: "2026-06-12T05:45:00", machineId: "NALCO-SP-204", severity: "Warning", message: "Smelter Potline Feed Pump shows abnormal torque fluctuation. Suggest inspecting impeller housing.", read: false },
  { id: "ALT-004", time: "2026-06-11T16:20:00", machineId: "NALCO-IA-401", severity: "Warning", message: "Instrument Air Compressor vibration level elevated. Scheduled review recommended.", read: true },
  { id: "ALT-005", time: "2026-06-10T11:00:00", machineId: "NALCO-TG-501", severity: "Info", message: "Steam Turbine Generator scheduled maintenance created for 2026-06-15.", read: true }
];

export const technicians = [
  "Amit Sharma",
  "Dr. Rajesh Kumar",
  "Siddharth Sen",
  "Sanjay Raut",
  "Priya Patel",
  "Vikram Malhotra"
];

// Predictive model training statistics
export const faultTypeStats = [
  { name: "Heat Dissipation Failure", value: 35, color: "#ef4444" },
  { name: "Tool Wear Failure", value: 25, color: "#f97316" },
  { name: "Power Failure", value: 15, color: "#eab308" },
  { name: "Overstrain Failure", value: 18, color: "#3b82f6" },
  { name: "Random Failures", value: 7, color: "#10b981" }
];

export const monthlyStats = [
  { month: "Jan", faults: 12, resolved: 10, scheduled: 15 },
  { month: "Feb", faults: 8, resolved: 9, scheduled: 12 },
  { month: "Mar", faults: 15, resolved: 14, scheduled: 18 },
  { month: "Apr", faults: 22, resolved: 18, scheduled: 25 },
  { month: "May", faults: 14, resolved: 15, scheduled: 20 },
  { month: "Jun", faults: 19, resolved: 12, scheduled: 24 }
];

export const machineHealthDistribution = [
  { name: "Healthy", value: 6, color: "#10b981" },
  { name: "Warning", value: 2, color: "#f97316" },
  { name: "Fault Detected", value: 2, color: "#ef4444" }
];

// Simulated logic for predicting fault based on parameters
export const simulatePrediction = (temp, pressure, rpm, torque, toolWear) => {
  // Simple heuristic prediction representing a machine learning model
  let score = 0;
  let reasons = [];
  
  if (temp > 90) {
    score += 30;
    reasons.push("High Operating Temperature");
  } else if (temp > 80) {
    score += 15;
    reasons.push("Elevated Temperature");
  }
  
  if (pressure > 140) {
    score += 25;
    reasons.push("Excessive Pressure");
  } else if (pressure > 120) {
    score += 10;
  }
  
  if (rpm > 2500) {
    score += 20;
    reasons.push("Over-speeding RPM");
  } else if (rpm < 500) {
    score += 10;
    reasons.push("Under-speeding/Stalling");
  }
  
  if (torque > 600) {
    score += 25;
    reasons.push("High Mechanical Torque");
  }
  
  if (toolWear > 80) {
    score += 40;
    reasons.push("Critical Tool Wear");
  } else if (toolWear > 50) {
    score += 20;
    reasons.push("Moderate Tool Wear");
  }

  // Cap at 99.8% or minimum 2%
  const probability = Math.min(Math.max(score, 2), 99.8);
  const isFault = probability >= 50;
  
  let faultType = "Normal";
  let recommendedAction = "Continue regular operation monitoring. Schedule routine service in next 100 operating hours.";
  
  if (isFault) {
    if (toolWear > 80) {
      faultType = "Tool Wear Failure";
      recommendedAction = "IMMEDIATE SHUTDOWN REQUIRED. Replace worn machine parts/inserts immediately to avoid catastrophic frame collapse.";
    } else if (temp > 95) {
      faultType = "Heat Dissipation Failure";
      recommendedAction = "HIGH PRIORITY ACTION: Cool down machinery, inspect lubrication levels, and check heat exchange loops.";
    } else if (torque > 600 && rpm > 2000) {
      faultType = "Overstrain Failure";
      recommendedAction = "REDUCE LOAD: The motor is overstraining. Lower speed and operating load. Inspect coupling bolts.";
    } else if (pressure > 140) {
      faultType = "Power Failure / Flow Contraction";
      recommendedAction = "RELEASE PRESSURE: Depressurize hydraulic loops, inspect pressure valves, and check seals for leakage.";
    } else {
      faultType = "Random Mechanical Fault";
      recommendedAction = "INSPECT MACHINERY: Conduct a manual diagnostic check on the drivetrain and electrical lines within 24 hours.";
    }
  }
  
  return {
    probability: parseFloat(probability.toFixed(1)),
    status: isFault ? "Fault Detected" : "Normal",
    faultType,
    reasons: reasons.length > 0 ? reasons : ["Parameters inside standard limits"],
    recommendedAction
  };
};
