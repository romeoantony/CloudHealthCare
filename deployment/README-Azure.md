Deployment notes — Azure Web App

This project contains an ASP.NET Core API and a Vite + React frontend (the frontend build is placed into the API's `wwwroot`).

Quick overview for CI/CD using GitHub Actions:

1. Create an Azure Web App for Linux or Windows that runs .NET 9.
2. In the Web App configuration, enable deployment from a publish profile. Download the publish profile from the Azure Portal and add it to the GitHub repository secrets as `AZURE_WEBAPP_PUBLISH_PROFILE`.
3. Optional: If the frontend needs to call the API using a specific origin or base URL, set `FRONTEND_VITE_API_URL` in the repository secrets to the API URL (for example `https://myapp.azurewebsites.net`). The workflow will pass that into the Vite build.
4. The pipeline performs these steps on push to `main`:
   - Build the frontend using Node
   - Copy `dist/` into the API project's `wwwroot` folder
   - Restore and publish the API
   - Deploy the published output to the Azure Web App using the publish profile

Notes and additional considerations:
- If you prefer to deploy frontend and API separately (e.g., static site hosting for frontend), change the workflow accordingly.
- For environment-specific configuration, prefer to set App Settings in the Azure Web App (API keys, connection strings, etc.).
- Make sure the App Service has the correct .NET version installed (9.0). If using Linux, the container image should support .NET 9.
- For custom domains and HTTPS, configure them in the Azure Portal.

If you want, I can also:
- Add a branch-based deployment strategy (e.g., preview slots for `staging` branch)
- Create an ARM/Bicep template to create the App Service and resource group
- Update the workflow to run integration tests before deploying
