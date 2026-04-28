using KaraokeVoting.Api.Models;
using Microsoft.EntityFrameworkCore;
using System.Reflection.Emit;

namespace KaraokeVoting.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        // Veritabanındaki tablolarımız
        public DbSet<Competitor> Competitors { get; set; }
        public DbSet<Vote> Votes { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // İlişki ve kuralları burada tanımlayabiliriz (İsteğe bağlı ama sağlıklı)
            modelBuilder.Entity<Vote>()
                .HasOne(v => v.Competitor)
                .WithMany()
                .HasForeignKey(v => v.CompetitorId);
        }
    }
}