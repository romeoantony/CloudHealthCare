import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
    const [telemetry, setTelemetry] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Use Vite environment variable if provided, otherwise derive from current location
    // Example .env: VITE_API_URL="https://api.example.com"
    const API_BASE = import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace(/\/+$/, "")
        : `${window.location.protocol}//${window.location.hostname}:5029`;

    const fetchTelemetry = async () => {
        try {
            setError(null);
            const res = await axios.get(`${API_BASE}/api/telemetry`);
            setTelemetry(res.data ?? []);
        } catch (err) {
            console.error(err);
            setError("Unable to load telemetry.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTelemetry();
        const interval = setInterval(fetchTelemetry, 2000);
        return () => clearInterval(interval);
    }, []);

    const formatTime = (ts) => {
        try {
            return new Date(ts).toLocaleString();
        } catch {
            return ts;
        }
    };

    const cellClassFor = (t) => {
        const classes = [];
        if (t.temperature != null) {
            if (t.temperature >= 38) classes.push("high");
            else if (t.temperature < 36) classes.push("low");
        }
        if (t.heartRate != null) {
            if (t.heartRate >= 120 || t.heartRate <= 40) classes.push("critical");
            else if (t.heartRate >= 100 || t.heartRate <= 50) classes.push("warning");
        }
        return classes.join(" ");
    };

    return (
        <div className="app-root">
            <header className="app-header">
                <div>
                    <h1>Smart Healthcare Dashboard</h1>
                    <p className="subtitle">Live patient telemetry — updates every 2s</p>
                </div>
                <div className="status">
                    {loading ? <span className="dot loading" /> : <span className="dot ok" />}
                    <span className="status-text">{loading ? "Loading…" : "Connected"}</span>
                </div>
            </header>

            <main className="app-main">
                {error && <div className="alert">{error}</div>}

                <div className="table-card">
                    <table className="telemetry-table">
                        <thead>
                            <tr>
                                <th>Patient</th>
                                <th>Heart Rate</th>
                                <th>SpO2</th>
                                <th>Temperature (°C)</th>
                                <th>Last Update</th>
                            </tr>
                        </thead>
                        <tbody>
                            {telemetry.length === 0 && !loading ? (
                                <tr className="empty-row">
                                    <td colSpan="5">No telemetry available</td>
                                </tr>
                            ) : (
                                telemetry.map((t, i) => (
                                    <tr key={`${t.patientId ?? "p"}-${i}`} className={i % 2 === 0 ? "even" : "odd"}>
                                        <td className="patient-cell">
                                            <div className="patient-id">{t.patientId ?? "—"}</div>
                                            <div className="meta">#{t.deviceId ?? "unknown"}</div>
                                        </td>
                                        <td className={`center ${cellClassFor(t)}`}>
                                            {t.heartRate ?? "—"}
                                            <div className="small-meta">bpm</div>
                                        </td>
                                        <td className="center">
                                            {t.spO2 != null ? `${t.spO2}%` : "—"}
                                        </td>
                                        <td className={`center ${cellClassFor(t)}`}>
                                            {t.temperature != null ? Number(t.temperature).toFixed(1) : "—"}
                                        </td>
                                        <td className="time-cell">{formatTime(t.timestamp)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <footer className="app-footer">
                    <small>Tip: edit code and save to trigger hot-reload (if dev server running).</small>
                </footer>
            </main>
        </div>
    );
}

export default App;
