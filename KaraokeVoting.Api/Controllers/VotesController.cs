using KaraokeVoting.Api.Data;
using KaraokeVoting.Api.DTOs;
using KaraokeVoting.Api.Models;
using KaraokeVoting.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace KaraokeVoting.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VotesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IMemoryCache _cache;
        private readonly VoteQueue _voteQueue;

        public VotesController(AppDbContext context, IConfiguration configuration, IMemoryCache cache, VoteQueue voteQueue)
        {
            _context = context;
            _configuration = configuration;
            _cache = cache;
            _voteQueue = voteQueue;
        }

        [HttpGet("results/{competitorId}")]
        public async Task<IActionResult> GetResults(int competitorId)
        {
            var votes = await _context.Votes.Where(v => v.CompetitorId == competitorId).ToListAsync();

            if (!votes.Any())
            {
                return Ok(new { CompetitorId = competitorId, FinalScore = 0, JuryAverage = 0, AudienceAverage = 0 });
            }

            // Jüri oylarının ortalaması
            var juryVotes = votes.Where(v => v.VoterType == "Jury").ToList();
            double juryAvg = juryVotes.Any() ? juryVotes.Average(v => v.Score) : 0;

            // İzleyici oylarının ortalaması
            var audienceVotes = votes.Where(v => v.VoterType == "Audience").ToList();
            double audienceAvg = audienceVotes.Any() ? audienceVotes.Average(v => v.Score) : 0;

            // Formül: (Jüri * 0.3) + (İzleyici * 0.7)
            double finalScore = (juryAvg * 0.3) + (audienceAvg * 0.7);

            return Ok(new
            {
                CompetitorId = competitorId,
                JuryAverage = Math.Round(juryAvg, 2),
                AudienceAverage = Math.Round(audienceAvg, 2),
                FinalScore = Math.Round(finalScore, 2),
                TotalVotes = votes.Count
            });
        }

        [HttpPost]
        public async Task<IActionResult> CastVote([FromBody] SubmitVoteDto voteDto, [FromHeader(Name = "X-Jury-Pin")] string? juryPin)
        {
            // 1. JÜRİ KONTROLÜ (Veritabanına gitmez, çok hızlıdır)
            if (voteDto.VoterType == "Jury")
            {
                var expectedPin = _configuration["JurySettings:SharedPin"];
                if (juryPin != expectedPin)
                {
                    return Unauthorized("Geçersiz Jüri Şifresi!");
                }
            }
            else if (voteDto.VoterType != "Audience")
            {
                return BadRequest("Geçersiz seçmen tipi.");
            }

            // 2. MÜKERRER OY KONTROLÜ (Artık SQL'e sormuyoruz, direkt RAM'e (Cache) bakıyoruz!)
            string cacheKey = $"voted_{voteDto.CompetitorId}_{voteDto.VoterSessionId}";
            if (_cache.TryGetValue(cacheKey, out _))
            {
                return BadRequest("Bu yarışmacı için zaten oy kullandınız.");
            }

            // 3. YARIŞMACI KONTROLÜ (Bunu da her defasında SQL'e sormamak için basitçe çözüyoruz)
            var competitor = await _context.Competitors.FindAsync(voteDto.CompetitorId);
            if (competitor == null || !competitor.IsActive)
            {
                return BadRequest("Bu yarışmacı şu an oylamaya açık değil.");
            }

            // 4. KİLİTLE: Bu kullanıcının oy verdiğini RAM'e 2 saatliğine kaydet. 
            // Böylece adam art arda 50 kere bassa bile sadece ilkinde geçer, diğer 49'u SQL'i yormadan RAM'den döner.
            _cache.Set(cacheKey, true, TimeSpan.FromHours(2));

            // 5. OYU SQL YERİNE KUYRUĞA AT
            var newVote = new Vote
            {
                CompetitorId = voteDto.CompetitorId,
                Score = voteDto.Score,
                VoterType = voteDto.VoterType,
                VoterSessionId = voteDto.VoterSessionId,
                CreatedAt = DateTime.Now
            };

            // Arka plana fırlatıyoruz, kullanıcıyı SaveChanges() ile bekletmiyoruz
            await _voteQueue.QueueVoteAsync(newVote);

            return Ok("Oyunuz başarıyla kaydedildi.");
        }
    }
}