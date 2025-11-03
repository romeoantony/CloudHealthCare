# CloudHealthCare

A lightweight sample project demonstrating a telemetry pipeline for patient monitoring. It contains an ASP.NET Core API that receives telemetry, a Vite + React dashboard for visualization, a console simulator that emits synthetic patient telemetry, and a tiny launcher helper.

Table of contents

- Overview
- Repository structure
- Prerequisites
- Quick start (dev)
- Running pieces individually
- Configuration & ports
- Troubleshooting
- Contributing
- License

## Overview

CloudHealthCare is a small, full-stack demo that shows how streaming patient telemetry can be produced, published to an API, and visualized in a browser dashboard. It is intended as a developer playground and reference for building realtime telemetry pipelines.

Key components:

- `CloudHealthcare.Api` — ASP.NET Core Web API that accepts and serves telemetry
- `cloud-healthacare-dashboard` — Vite + React single-page app that visualizes telemetry
- `PatientDataSimulator` — Console app that simulates patient telemetry data and posts it to the API
- `ReactLauncher` — Helper project (C#) that can be used to launch or host the React app in specific scenarios

## Repository structure

Top-level files and folders (high level):

- `CloudHealthcare.Api/` — ASP.NET Core project (server)
- `cloud-healthacare-dashboard/` — Frontend (Vite + React)
- `PatientDataSimulator/` — Console app that produces telemetry
- `ReactLauncher/` — Small launcher project
- `PatientTelemetry.cs` — Shared model type placed at repo root (used by examples)
- `CloudHealthCare.slnx` / solution files — Visual Studio / dotnet solution

## Prerequisites

- .NET SDK 9.0 (repo builds target `net9.0`) — verify with `dotnet --version`
- Node.js (LTS) — for the frontend. Node 18+ or current LTS is recommended
- npm (or yarn/pnpm) — to install frontend dependencies
- PowerShell (instructions below use PowerShell on Windows)

## Quick start (development)

Open a PowerShell prompt at the repository root (`d:\Projects\.NetProjects\CloudHealthCare`) and run the following steps.

1. Restore and build the .NET projects:

```powershell
dotnet restore
dotnet build CloudHealthCare.sln -c Debug
```

2. Start the API (in a dedicated terminal):

```powershell
dotnet run --project CloudHealthcare.Api/CloudHealthcare.Api.csproj
```

The API will print the URL(s) it is listening on (HTTP/HTTPS). Note the address (for example `https://localhost:5001`).

3. Start the frontend dashboard (in a second terminal):

```powershell
cd cloud-healthacare-dashboard
npm install
npm run dev
```

Vite will print a local URL (usually `http://localhost:5173`). Open that URL in a browser to view the dashboard.

4. Start the simulator (in a third terminal) to send telemetry to the API:

```powershell
dotnet run --project PatientDataSimulator/PatientDataSimulator.csproj
```

The simulator posts telemetry to the API endpoints. You can stop it with Ctrl+C.

Notes:

- If you need to point the simulator at a custom API URL, open `PatientDataSimulator/Program.cs` (or the app settings in that project) and change the target.
- If you run into certificate or CORS issues, see the Troubleshooting section.

## Running the projects individually

- API (production-ish): `dotnet publish -c Release -o ./out && dotnet ./out/CloudHealthcare.Api.dll` or run through IIS/Kestrel as preferred.
- Frontend build: `cd cloud-healthacare-dashboard; npm run build` — produced files in `dist/` can be served by any static file server or integrated into the API static assets.
- Simulator: runs as a console process; you can parameterize or containerize it if needed.

## Configuration & common ports

- The API uses standard ASP.NET Core configuration files: `appsettings.json` and `appsettings.Development.json` in `CloudHealthcare.Api/`.
- The exact ports may vary; by default ASP.NET Core assigns ephemeral ports when running from the CLI. The API will log the launch URL.
- The dashboard dev server usually runs on port 5173. Adjust proxies or CORS settings if the frontend cannot reach the API.

## Troubleshooting

- If `dotnet build` fails: ensure you have the .NET 9 SDK installed and that `dotnet --version` reports a compatible version.
- CORS errors in the browser: confirm the API allows the frontend origin. You can temporarly allow all origins in development but avoid that in production.
- Frontend dependency errors: delete `node_modules` and re-run `npm install`.
- If the simulator cannot connect: verify the API URL, firewall settings, and that the API is running.

## Contributing

Contributions are welcome. Suggested workflow:

1. Fork the repo
2. Create a branch for your change
3. Add tests or a small manual validation step when appropriate
4. Open a pull request with a clear description of the change

Please follow the existing coding style and keep changes minimal and focused.

## License

This project is provided under the terms of the repository license in `LICENSE.txt` — see that file for detail.

## Contact / Questions

If you have questions or want to discuss improvements, open an issue or reach out via the repository's issue tracker on GitHub.

---

Small improvements or more detailed run/playbook items (Dockerfile, CI, sample env files) can be added on request.
