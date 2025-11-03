using CloudHealthcare.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace CloudHealthcare.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TelemetryController : ControllerBase
    {
        private static readonly List<PatientTelemetry> _data = new();

        [HttpPost]
        public IActionResult Post([FromBody] PatientTelemetry telemetry)
        {
            telemetry.Timestamp = DateTime.UtcNow;
            _data.Add(telemetry);
            Console.WriteLine($"Received {telemetry.PatientId}: {telemetry.HeartRate} bpm");
            return Ok();
        }

        [HttpGet]
        public IActionResult Get() => Ok(_data.OrderByDescending(t => t.Timestamp).Take(20));
    }
}
