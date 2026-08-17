// API Service for FastApi Backend Integration
// In production, toggle the MOCK_API flag to false and configure the API_BASE_URL.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";
const USE_MOCK_API = false; // Set to false when connecting to the FastAPI backend

import { 
  initialMachines, 
  initialMaintenance, 
  initialAlerts, 
  simulatePrediction 
} from "../data/dummyData";

// Initialize LocalStorage with dummy data if empty, for state persistence during mock operation
const initializeLocalStorage = () => {
  if (!localStorage.getItem("nalco_machines")) {
    localStorage.setItem("nalco_machines", JSON.stringify(initialMachines));
  }
  if (!localStorage.getItem("nalco_maintenance")) {
    localStorage.setItem("nalco_maintenance", JSON.stringify(initialMaintenance));
  }
  if (!localStorage.getItem("nalco_alerts")) {
    localStorage.setItem("nalco_alerts", JSON.stringify(initialAlerts));
  }
};
initializeLocalStorage();

// Simulated sleep helper
const sleep = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

export const apiService = {
  // Authentication
  async login(email, password) {
    if (USE_MOCK_API) {
      await sleep(1000);
      if (email && password.length >= 6) {
        return {
          success: true,
          user: { email, name: "NALCO Plant Engineer", role: "Superintendent" },
          token: "mock-jwt-token-nalco-101"
        };
      }
      throw new Error("Invalid credentials or password too short (min 6 chars).");
    } else {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!response.ok) throw new Error("Login failed");
      return await response.json();
    }
  },

  // Machine Operations
  async getMachines() {
    if (USE_MOCK_API) {
      await sleep(600);
      return JSON.parse(localStorage.getItem("nalco_machines"));
    } else {
      const response = await fetch(`${API_BASE_URL}/machines`);
      if (!response.ok) throw new Error("Failed to fetch machines");
      return await response.json();
    }
  },

  async getMachineById(id) {
    if (USE_MOCK_API) {
      await sleep(400);
      const machines = JSON.parse(localStorage.getItem("nalco_machines"));
      return machines.find(m => m.id === id) || null;
    } else {
      const response = await fetch(`${API_BASE_URL}/machines/${id}`);
      if (!response.ok) throw new Error("Failed to fetch machine");
      return await response.json();
    }
  },

  async updateMachine(id, updatedFields) {
    if (USE_MOCK_API) {
      await sleep(500);
      const machines = JSON.parse(localStorage.getItem("nalco_machines"));
      const index = machines.findIndex(m => m.id === id);
      if (index !== -1) {
        machines[index] = { ...machines[index], ...updatedFields };
        localStorage.setItem("nalco_machines", JSON.stringify(machines));
        return machines[index];
      }
      throw new Error("Machine not found");
    } else {
      const response = await fetch(`${API_BASE_URL}/machines/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
      if (!response.ok) throw new Error("Failed to update machine");
      return await response.json();
    }
  },

  // Predict Fault
  async predictFault(params) {
    // params: { temp, pressure, rpm, torque, toolWear, machineId }
    if (USE_MOCK_API) {
      await sleep(1200); // Simulate ML model inference delay
      const result = simulatePrediction(
        parseFloat(params.temp),
        parseFloat(params.pressure),
        parseFloat(params.rpm),
        parseFloat(params.torque),
        parseFloat(params.toolWear)
      );

      // Include image URL in mock result if provided
      const finalResult = {
        ...result,
        imageUrl: params.imageUrl || null
      };

      // If a fault is predicted, auto-create a system alert
      if (result.status === "Fault Detected") {
        const alerts = JSON.parse(localStorage.getItem("nalco_alerts")) || [];
        const newAlert = {
          id: `ALT-${Date.now().toString().slice(-3)}`,
          time: new Date().toISOString(),
          machineId: params.machineId || "Unknown Machine",
          severity: "Critical",
          message: `Fault predicted on ${params.machineId || 'Machine'}: ${result.faultType}. Action recommended: ${result.recommendedAction}`,
          read: false
        };
        alerts.unshift(newAlert);
        localStorage.setItem("nalco_alerts", JSON.stringify(alerts));

        // Update the machine status in list
        if (params.machineId) {
          const machines = JSON.parse(localStorage.getItem("nalco_machines"));
          const mIndex = machines.findIndex(m => m.id === params.machineId);
          if (mIndex !== -1) {
            machines[mIndex].status = "Fault Detected";
            machines[mIndex].temp = parseFloat(params.temp);
            machines[mIndex].pressure = parseFloat(params.pressure);
            machines[mIndex].rpm = parseFloat(params.rpm);
            machines[mIndex].torque = parseFloat(params.torque);
            machines[mIndex].toolWear = parseFloat(params.toolWear);
            localStorage.setItem("nalco_machines", JSON.stringify(machines));
          }
        }
      }

      return finalResult;
    } else {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params)
      });
      if (!response.ok) throw new Error("Prediction model failed");
      return await response.json();
    }
  },

  // Maintenance Operations
  async getMaintenance() {
    if (USE_MOCK_API) {
      await sleep(500);
      return JSON.parse(localStorage.getItem("nalco_maintenance"));
    } else {
      const response = await fetch(`${API_BASE_URL}/maintenance`);
      if (!response.ok) throw new Error("Failed to fetch maintenance data");
      return await response.json();
    }
  },

  async scheduleMaintenance(data) {
    // data: { machineId, technician, scheduledDate, priority }
    if (USE_MOCK_API) {
      await sleep(800);
      const maintenance = JSON.parse(localStorage.getItem("nalco_maintenance")) || [];
      const newMnt = {
        id: `MNT-${Math.floor(100 + Math.random() * 900)}`,
        machineId: data.machineId,
        machineName: data.machineName || "Industrial Asset",
        scheduledDate: data.scheduledDate,
        technician: data.technician,
        status: "Pending",
        priority: data.priority || "Medium"
      };
      maintenance.unshift(newMnt);
      localStorage.setItem("nalco_maintenance", JSON.stringify(maintenance));

      // Update machine status to Maintenance Scheduled
      const machines = JSON.parse(localStorage.getItem("nalco_machines"));
      const mIndex = machines.findIndex(m => m.id === data.machineId);
      if (mIndex !== -1) {
        machines[mIndex].status = "Maintenance Scheduled";
        localStorage.setItem("nalco_machines", JSON.stringify(machines));
      }

      return newMnt;
    } else {
      const response = await fetch(`${API_BASE_URL}/maintenance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Failed to schedule maintenance");
      return await response.json();
    }
  },

  async updateMaintenanceStatus(id, status) {
    if (USE_MOCK_API) {
      await sleep(500);
      const maintenance = JSON.parse(localStorage.getItem("nalco_maintenance"));
      const index = maintenance.findIndex(m => m.id === id);
      if (index !== -1) {
        maintenance[index].status = status;
        localStorage.setItem("nalco_maintenance", JSON.stringify(maintenance));

        // If completed, let's update the machine status back to Healthy
        if (status === "Completed") {
          const machines = JSON.parse(localStorage.getItem("nalco_machines"));
          const mIndex = machines.findIndex(m => m.id === maintenance[index].machineId);
          if (mIndex !== -1) {
            machines[mIndex].status = "Healthy";
            machines[mIndex].temp = 75.0; // Reset values to healthy range
            machines[mIndex].pressure = 100.0;
            machines[mIndex].rpm = 1500;
            machines[mIndex].torque = 400;
            machines[mIndex].toolWear = 10.0; // Reset wear
            localStorage.setItem("nalco_machines", JSON.stringify(machines));
          }
        }
        return maintenance[index];
      }
      throw new Error("Maintenance record not found");
    } else {
      const response = await fetch(`${API_BASE_URL}/maintenance/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error("Failed to update status");
      return await response.json();
    }
  },

  async assignTechnician(id, technician) {
    if (USE_MOCK_API) {
      await sleep(500);
      const maintenance = JSON.parse(localStorage.getItem("nalco_maintenance"));
      const index = maintenance.findIndex(m => m.id === id);
      if (index !== -1) {
        maintenance[index].technician = technician;
        localStorage.setItem("nalco_maintenance", JSON.stringify(maintenance));
        return maintenance[index];
      }
      throw new Error("Maintenance record not found");
    } else {
      const response = await fetch(`${API_BASE_URL}/maintenance/${id}/technician`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ technician })
      });
      if (!response.ok) throw new Error("Failed to assign technician");
      return await response.json();
    }
  },

  // Alerts & Notifications
  async getAlerts() {
    if (USE_MOCK_API) {
      await sleep(400);
      return JSON.parse(localStorage.getItem("nalco_alerts"));
    } else {
      const response = await fetch(`${API_BASE_URL}/alerts`);
      if (!response.ok) throw new Error("Failed to fetch alerts");
      return await response.json();
    }
  },

  async markAlertAsRead(id) {
    if (USE_MOCK_API) {
      const alerts = JSON.parse(localStorage.getItem("nalco_alerts"));
      const index = alerts.findIndex(a => a.id === id);
      if (index !== -1) {
        alerts[index].read = true;
        localStorage.setItem("nalco_alerts", JSON.stringify(alerts));
        return alerts[index];
      }
      throw new Error("Alert not found");
    } else {
      const response = await fetch(`${API_BASE_URL}/alerts/${id}/read`, {
        method: "PATCH"
      });
      if (!response.ok) throw new Error("Failed to mark alert as read");
      return await response.json();
    }
  },

  async markAllAlertsAsRead() {
    if (USE_MOCK_API) {
      const alerts = JSON.parse(localStorage.getItem("nalco_alerts"));
      alerts.forEach(a => a.read = true);
      localStorage.setItem("nalco_alerts", JSON.stringify(alerts));
      return alerts;
    } else {
      const response = await fetch(`${API_BASE_URL}/alerts/read-all`, {
        method: "POST"
      });
      if (!response.ok) throw new Error("Failed to mark all as read");
      return await response.json();
    }
  },

  // Get Prediction History Logs
  async getHistory() {
    if (USE_MOCK_API) {
      await sleep(400);
      return [];
    } else {
      const response = await fetch(`${API_BASE_URL}/history`);
      if (!response.ok) throw new Error("Failed to fetch prediction history");
      return await response.json();
    }
  },

  // Reports Generation (Downloads)
  async downloadReport(format, filters) {
    // Simulated delay
    await sleep(1500);
    // Return a mocked success object containing content data
    return {
      success: true,
      fileName: `NALCO_Fault_Detection_Report_${new Date().toISOString().split('T')[0]}.${format}`,
      fileType: format === "pdf" ? "application/pdf" : "text/csv",
      timestamp: new Date().toISOString(),
      recordCount: 42
    };
  },

  // Image Upload Integration
  async uploadImage(file) {
    if (USE_MOCK_API) {
      await sleep(1000);
      return {
        success: true,
        imageUrl: URL.createObjectURL(file), // local blob URL for mock rendering
        filename: file.name
      };
    } else {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        body: formData
      });
      if (!response.ok) throw new Error("Image upload failed");
      return await response.json();
    }
  }
};
