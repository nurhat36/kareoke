using KaraokeVoting.Api.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()   // Herhangi bir adresten (Angular) gelmesine izin ver
              .AllowAnyMethod()   // GET, POST vs. hepsine izin ver
              .AllowAnyHeader();  // Header'lara (Jüri şifresi vs.) izin ver
    });
});
builder.Services.AddMemoryCache(); // RAM Önbelleklemesini aktifleştirir


builder.Services.AddSingleton<KaraokeVoting.Api.Services.VoteQueue>();

// 3. Arka plan işçisini (Worker) sisteme tanıt
builder.Services.AddHostedService<KaraokeVoting.Api.Services.VoteProcessorWorker>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();


app.UseCors("AllowAll"); // CORS politikasını aktifleştir
app.UseStaticFiles();
app.UseAuthorization();


app.MapControllers();

app.Run();
