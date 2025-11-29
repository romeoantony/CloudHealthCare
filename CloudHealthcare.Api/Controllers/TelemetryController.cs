using CloudHealthcare.Api.Hubs;
using CloudHealthcare.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace CloudHealthcare.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TelemetryController : ControllerBase
    {
        private readonly IHubContext<TelemetryHub> _hubContext;
        private static readonly List<PatientTelemetry> _data = new();

        public TelemetryController(IHubContext<TelemetryHub> hubContext)
        {
            _hubContext = hubContext;
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] PatientTelemetry telemetry)
        {

            Console.WriteLine("Trying to post telemetry data");
            telemetry.Timestamp = DateTime.UtcNow;
            _data.Add(telemetry);

            // Broadcast to all connected clients
            await _hubContext.Clients.All.SendAsync("ReceiveTelemetry", telemetry);
            Console.WriteLine("Telemetry data broadcasted to clients", telemetry);

            return Ok();
        }
    }
}
