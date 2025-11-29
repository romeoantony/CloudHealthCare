using System;
using System.Text;
using System.Text.Json;

using var httpClient = new HttpClient();
var random = new Random();
// Use environment variable if provided, otherwise use the API http port from launchSettings
var apiUrl = Environment.GetEnvironmentVariable("API_URL") ?? "http://localhost:5029/api/telemetry";

httpClient.Timeout = TimeSpan.FromSeconds(5);

while (true)
{
    var telemetry = new
    {
        patientId = "P1001",
        heartRate = 70 + random.Next(0, 40),
        spo2 = 95 + random.Next(0, 3),
        temperature = 36 + random.NextDouble()
    };

    try
    {
        var json = JsonSerializer.Serialize(telemetry);
        using var content = new StringContent(json, Encoding.UTF8, "application/json");
        var response = await httpClient.PostAsync(apiUrl, content);

        Console.WriteLine($"Sent: {json} | Response: {response.StatusCode}");
        await Task.Delay(2000); // every 2 seconds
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
