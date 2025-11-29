var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
        policy.WithOrigins("http://localhost:5173") // your React dev URL
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});
builder.Services.AddSignalR();

var app = builder.Build();

app.UseRouting();
app.UseCors("AllowReactApp");

app.MapControllers();
app.MapHub<CloudHealthcare.Api.Hubs.TelemetryHub>("/telemetryHub");

app.Run();
