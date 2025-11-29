using System;
using System.Text;
using System.Text.Json;

using var httpClient = new HttpClient();
var random = new Random();
// Use environment variable if provided, otherwise use the API http port from launchSettings
var apiUrl = Environment.GetEnvironmentVariable("API_URL") ?? "http://localhost:5029/api/telemetry";

httpClient.Timeout = TimeSpan.FromSeconds(5);

// Emit telemetry for three different patients to simulate multiple streams
var patientIds = new[] { "P1001", "P1002", "P1003" };

// Per-patient baselines to make streams distinguishable
var baselines = new[] {
    new { Id = "P1001", BaseHr = 70, BaseSpO2 = 96, BaseTemp = 36.5 },
    new { Id = "P1002", BaseHr = 60, BaseSpO2 = 95, BaseTemp = 36.2 },
    new { Id = "P1003", BaseHr = 78, BaseSpO2 = 97, BaseTemp = 36.8 }
};

// Interval between full cycles (each cycle will emit one reading per patient)
var cycleDelayMs = 1000;

while (true)
{
    foreach (var p in baselines)
    {
        // Small random walk around baseline
        var heart = p.BaseHr + random.Next(-6, 12);
        var spo2 = p.BaseSpO2 + random.Next(-1, 2);
        var temperature = Math.Round(p.BaseTemp + (random.NextDouble() - 0.5) * 0.6, 1);

        var telemetry = new
        {
            patientId = p.Id,
            heartRate = heart,
            spo2 = spo2,
            temperature = temperature
        };

        try
        {
            var json = JsonSerializer.Serialize(telemetry);
            using var content = new StringContent(json, Encoding.UTF8, "application/json");
            var response = await httpClient.PostAsync(apiUrl, content);

            Console.WriteLine($"Sent: {json} | Response: {response.StatusCode}");
            // small pause between patients to avoid tight burst
            await Task.Delay(120);
        }
        catch (TaskCanceledException)
        {
            Console.WriteLine("Request timed out.");
            continue;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error: {ex.Message}");
            continue;
        }
    }

    // Wait until next cycle
    await Task.Delay(cycleDelayMs);
}
