using KaraokeVoting.Api.Data;
using KaraokeVoting.Api.Models;

namespace KaraokeVoting.Api.Services
{
    public class VoteProcessorWorker : BackgroundService
    {
        private readonly VoteQueue _voteQueue;
        private readonly IServiceProvider _serviceProvider;

        public VoteProcessorWorker(VoteQueue voteQueue, IServiceProvider serviceProvider)
        {
            _voteQueue = voteQueue;
            _serviceProvider = serviceProvider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            // Kuyrukta oy oldukça bu döngü çalışır, bittiğinde beklemeye geçer
            await foreach (var vote in _voteQueue.ReadAllAsync(stoppingToken))
            {
                try
                {
                    // BackgroundService'lerde DbContext doğrudan inject edilemez, Scope açmamız gerekir
                    using var scope = _serviceProvider.CreateScope();
                    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                    dbContext.Votes.Add(vote);
                    await dbContext.SaveChangesAsync(stoppingToken);
                }
                catch (Exception ex)
                {
                    // Burada hata loglaması yapılabilir (Oylama iptal olmasın diye sistemi çökertmez)
                    Console.WriteLine($"Oy kaydedilirken hata oluştu: {ex.Message}");
                }
            }
        }
    }
}