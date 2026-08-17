# NALCO Industrial Equipment Fault Detection System Backend

A robust, production-ready Python backend designed for predicting industrial machine failures using Machine Learning (Random Forest Classification). This application is built with **FastAPI**, integrates with an **SQLite** database for logging predictions, and provides direct REST APIs for frontend integration.

## Project Structure

```text
Predictive_Maintenance_Backend/
│
├── app.py                  # FastAPI server and SQLite schema configuration
├── model.py                # Wrapper to load the Random Forest model and run predictions
├── train.py                # Synthetic dataset generator and classifier training script
├── requirements.txt        # Backend dependencies (FastAPI, Scikit-learn, Pandas, etc.)
├── model.pkl               # Serialized RandomForest classifier + scaler payload (generated after training)
│
├── data/
│   └── maintenance.csv     # Synthetic sensor dataset (generated automatically by train.py)
│
├── utils/
│   └── preprocessing.py    # Common data prep, scaling and mapping heuristics
│
└── README.md               # Backend documentation (this file)
```

---

## Getting Started

### 1. Installation

Ensure you have Python 3.11+ installed. In your terminal, activate your virtual environment and run:

```bash
# From the project root
.venv\Scripts\activate

# Install dependencies
pip install -r Predictive_Maintenance_Backend/requirements.txt
```

### 2. Model Training

Before running the API, train the predictive machine learning model. Running the training script will:
1. Automatically generate a realistic CSV sensor dataset at `data/maintenance.csv` if it does not exist.
2. Scale features and split the dataset.
3. Train a `RandomForestClassifier` using Scikit-learn.
4. Export the model and fitted scaler together into `model.pkl`.

```bash
# Navigate to the backend directory
cd Predictive_Maintenance_Backend

# Run the training script
python train.py
```

### 3. Running the Server

Start the live FastAPI development server with hot-reload enabled:

```bash
python -m uvicorn app:app --reload --port 5000
```

The backend server will run on: **`http://localhost:5000`**
* **Interactive API documentation (Swagger UI):** Visit [http://localhost:5000/docs](http://localhost:5000/docs) to view, test, and query the endpoints directly.

---

## Core API Endpoints

### 1. GET `/health`
Check if the backend API service is running.
* **Response:**
  ```json
  {
    "status": "Backend is running successfully"
  }
  ```

### 2. POST `/predict`
Run real-time machine learning inference based on machinery sensor values.
* **Input JSON format (supports both snake_case and camelCase):**
  ```json
  {
    "temperature": 85.0,
    "pressure": 115.0,
    "rpm": 1500,
    "torque": 420.0,
    "tool_wear": 20.0,
    "machineId": "NALCO-BM-101"
  }
  ```
* **Output JSON:**
  ```json
  {
    "status": "Normal",
    "probability": 12.5,
    "faultType": "Normal",
    "reasons": ["Parameters inside standard limits"],
    "recommendedAction": "Continue regular operation monitoring. Schedule routine service in next 100 operating hours.",
    "recommendation": "Continue regular operation monitoring. Schedule routine service in next 100 operating hours."
  }
  ```

### 3. GET `/history`
Retrieve the logs of all ML predictions executed, saved directly in the SQLite database.
* **Response:** Array of logged prediction records with timestamps.

---

## React Frontend Integration

To connect the React dashboard to this live FastAPI backend:
1. In the React codebase, open [api.js](file:///c:/Users/soumya/Desktop/VT%20PROJECT%20NALCO/frontend/src/services/api.js).
2. Change the mock constant to `false`:
   ```javascript
   const USE_MOCK_API = false;
   ```
3. Run the frontend (`npm run dev`) and telemetry data, alerts, maintenance schedules, and machine learning models will now query and update from this Python server!
