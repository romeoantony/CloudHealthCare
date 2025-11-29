using System;
using System.Diagnostics;
using System.IO;

Console.WriteLine("ReactLauncher starting...");

// Try to locate the dashboard folder by walking up from the current directory.
// This is more robust than relying on a hard-coded project file path.
string FindDashboardDir()
{
    var start = new DirectoryInfo(Environment.CurrentDirectory);
    while (start != null)
    {
        var candidate = Path.Combine(start.FullName, "cloud-healthacare-dashboard");
        var pkg = Path.Combine(candidate, "package.json");
        if (Directory.Exists(candidate) && File.Exists(pkg))
            return candidate;

        start = start.Parent;
    }

    // As a fallback, try the repository root next to this executable (useful when launched from IDE)
    var exeDir = AppContext.BaseDirectory;
    start = new DirectoryInfo(exeDir);
    while (start != null)
    {
        var candidate = Path.Combine(start.FullName, "cloud-healthacare-dashboard");
        var pkg = Path.Combine(candidate, "package.json");
        if (Directory.Exists(candidate) && File.Exists(pkg))
            return candidate;

        start = start.Parent;
    }

    return null;
}

string dashboardDir = FindDashboardDir();
if (dashboardDir == null)
{
    Console.Error.WriteLine("Could not locate 'cloud-healthacare-dashboard' folder with a package.json. Please run this launcher from within the repository or ensure the folder exists.");
    return;
}

Console.WriteLine($"Found dashboard directory: {dashboardDir}");

// Find npm executable on PATH (tries common PATHEXT extensions).
string FindNpmOnPath()
{
    var pathEnv = Environment.GetEnvironmentVariable("PATH") ?? "";
    var pathext = (Environment.GetEnvironmentVariable("PATHEXT") ?? ".EXE;.CMD;.BAT")
                   .Split(';', StringSplitOptions.RemoveEmptyEntries);

    foreach (var dir in pathEnv.Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries))
    {
        try
        {
            foreach (var ext in pathext)
            {
                var candidate = Path.Combine(dir.Trim(), "npm" + ext.Trim());
                if (File.Exists(candidate))
                    return candidate;
            }
        }
        catch { /* ignore malformed PATH entries */ }
    }

    // If we didn't find an explicit binary, return "npm" and let OS resolve it (works when npm is on PATH)
    return "npm";
}

var npmPath = FindNpmOnPath();
Console.WriteLine($"Using npm command: {npmPath}");

// Use the shell to run the developer script so the dev server opens as expected.
var psi = new ProcessStartInfo
{
    FileName = npmPath,
    Arguments = "run dev",
    WorkingDirectory = dashboardDir,
    UseShellExecute = true,
    CreateNoWindow = false
};

try
{
    using var proc = Process.Start(psi) ?? throw new Exception("Failed to start npm process.");
    Console.WriteLine("Started npm dev server, waiting for process to exit...");
    proc.WaitForExit();
    Console.WriteLine($"npm process exited with code {proc.ExitCode}");
}
catch (Exception ex)
{
    Console.Error.WriteLine($"Failed to start dashboard dev server: {ex.Message}");
    Console.Error.WriteLine("Make sure Node.js and npm are installed and available on PATH.");
    throw;
}