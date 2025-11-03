namespace CloudHealthcare.Domain.Models
{
    public class PatientTelemetry
    {
        public string PatientId { get; set; } = "";
        public double HeartRate { get; set; }
        public double SpO2 { get; set; }
        public double Temperature { get; set; }
        public DateTime Timestamp { get; set; }
    }
}
