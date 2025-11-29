import React, { useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";
import PatientCard from "./components/PatientCard";
import TelemetryChart from "./components/TelemetryChart";
import "./Dashboard.css";

// Compact, focused dashboard: select a patient to view detailed telemetry
export default function App() {
  const [patients, setPatients] = useState([]); // list of known patients
  const [telemetry, setTelemetry] = useState([]); // all incoming telemetry
  const [connected, setConnected] = useState(false); // connection status
  const [time, setTime] = useState(new Date());
  const [selectedPatient, setSelectedPatient] = useState(null);

  // API base: use Vite env or default to local HTTP port used by the API
  const apiBase = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:5029`;

  useEffect(() => {
    // Update clock every second
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Create SignalR connection
    const hubUrl = `${apiBase.replace(/\/+$/, "")}/telemetryHub`;
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect()
      .build();

    // Handler for incoming telemetry messages
    const handleTelemetry = (data) => {
      const item = {
        id: data.id ?? Math.random().toString(36).slice(2),
        patientId: data.patientId ?? data.patient ?? "unknown",
        heartRate: data.heartRate ?? data.hr ?? null,
        spO2: data.spO2 ?? data.spo2 ?? null,
        temperature: data.temperature ?? data.temp ?? null,
        timestamp: data.timestamp ?? new Date().toISOString(),
      };

      // Keep a bounded buffer of recent telemetry (trim overall and per-patient)
      setTelemetry(prev => {
        const updated = [item, ...prev].slice(0, 400);
        const counts = new Map();
        const result = [];
        for (const t of updated) {
          const id = t.patientId ?? 'unknown';
          const c = counts.get(id) ?? 0;
          // Keep at most 20 samples per patient
          if (c < 20) {
            result.push(t);
            counts.set(id, c + 1);
          }
        }
        return result;
      });

      // Add patient to list if missing
      setPatients(prev => {
        if (prev.some(p => p.id === item.patientId)) return prev;
        const newPatient = { id: item.patientId, name: item.patientId };
        return [newPatient, ...prev];
      });

      // Auto-select the first patient when none selected
      setSelectedPatient(prev => prev ?? { id: item.patientId, name: item.patientId });
    };

    // Start connection and register handler
    connection.start()
      .then(() => setConnected(true))
      .catch(err => {
        console.error("SignalR start failed:", err);
      });

    connection.on("ReceiveTelemetry", handleTelemetry);

    // Stop connection on cleanup
    return () => {
      connection.off("ReceiveTelemetry", handleTelemetry);
      connection.stop().catch(() => {});
    };
  }, [apiBase]);

  // Telemetry filtered for selected patient (newest first kept in state); provide up to 20 samples
  const selectedTelemetry = selectedPatient
    ? telemetry.filter(t => t.patientId === selectedPatient.id).slice(0, 20)
    : [];

  return (
    <div className="dashboard-root compact">
      <div className="dashboard">
        <div className="dashboard-header">
          <div className="current-time">
            <span className="time-label">Time:</span>
            <span className="time-value">{time.toLocaleTimeString()}</span>
          </div>
          <div className="connection-status">
            <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`} />
            <span>{connected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="patients-section">
            <h2>Patients</h2>
            <div className="patients-grid">
              {patients.length === 0 && <div className="empty">No patients yet</div>}
              {patients.map(p => (
                <PatientCard
                  key={p.id}
                  patient={p}
                  isSelected={selectedPatient?.id === p.id}
                  onClick={() => setSelectedPatient(p)}
                />
              ))}
            </div>
          </div>

          <div className="telemetry-section">
            {selectedPatient ? (
              <>
                <div className="telemetry-header">
                  <h2>{selectedPatient.name}</h2>
                  <div className="telemetry-actions">
                    <button onClick={() => setSelectedPatient(null)}>Clear selection</button>
                  </div>
                </div>
                <TelemetryChart patientName={selectedPatient.name} telemetry={selectedTelemetry} compact={false} />
              </>
            ) : (
              <div className="empty">Select a patient to view telemetry</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
