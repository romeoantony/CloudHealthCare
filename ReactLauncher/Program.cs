using System;
using System.Diagnostics;
using System.IO;

var projectFile = @"D:\Projects\.NetProjects\CloudHealthCare\cloud-healthacare-dashboard\cloud-healthacare-dashboard.csproj";
// Use the directory containing the project file (or better: the folder containing package.json)
var dashboardDir = Path.GetDirectoryName(projectFile) 
                   ?? throw new InvalidOperationException("Invalid project file path.");

if (!Directory.Exists(dashboardDir))
    throw new DirectoryNotFoundException($"Working directory not found: {dashboardDir}");

// Find npm.cmd on PATH (simple resolver)
string FindNpm()
{
    var path = Environment.GetEnvironmentVariable("PATH") ?? "";
    var exts = (Environment.GetEnvironmentVariable("PATHEXT") ?? ".EXE;.CMD;.BAT")
                .Split(';', StringSplitOptions.RemoveEmptyEntries);
    foreach (var p in path.Split(';', StringSplitOptions.RemoveEmptyEntries))
    {
        foreach (var e in exts)
        {
            var candidate = Path.Combine(p.Trim(), "npm" + e.Trim());
            if (File.Exists(candidate))
                return candidate;
        }
    }
    return null;
}

var npmPath = FindNpm() ?? throw new FileNotFoundException("npm not found on PATH");
var psi = new ProcessStartInfo
{
    FileName = "npm",
    Arguments = "run dev",
    WorkingDirectory = dashboardDir,
    UseShellExecute = true,   // let OS shell resolve npm
    CreateNoWindow = true
};

using var proc = Process.Start(psi) ?? throw new Exception("Failed to start npm (shell)");
proc.WaitForExit();