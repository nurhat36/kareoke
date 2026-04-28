using KaraokeVoting.Api.Data;
using KaraokeVoting.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace KaraokeVoting.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CompetitorsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMemoryCache _cache;

        public CompetitorsController(AppDbContext context, IMemoryCache cache)
        {
            _context = context;
            _cache = cache;
        }

        // 1. Tüm yarışmacıları listele (Admin veya Jüri paneli için)
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var competitors = await _context.Competitors.OrderBy(c => c.PerformanceOrder).ToListAsync();
            return Ok(competitors);
        }

        // 2. Sadece aktif olan (o an sahnede olan) yarışmacıyı getir (İzleyici QR okuttuğunda bu çalışacak)
        [HttpGet("active")]
        public async Task<IActionResult> GetActiveCompetitor()
        {
            // Veriyi önce "ActiveCompetitor" adıyla RAM'de (Cache) ara
            if (!_cache.TryGetValue("ActiveCompetitor", out Competitor? activeCompetitor))
            {
                // Eğer RAM'de yoksa (veya süresi dolduysa) veritabanına git
                activeCompetitor = await _context.Competitors.FirstOrDefaultAsync(c => c.IsActive);

                if (activeCompetitor != null)
                {
                    // Veritabanından aldığın bu bilgiyi 5 saniyeliğine RAM'e kaydet!
                    var cacheOptions = new MemoryCacheEntryOptions()
                        .SetAbsoluteExpiration(TimeSpan.FromSeconds(5));

                    _cache.Set("ActiveCompetitor", activeCompetitor, cacheOptions);
                }
            }

            if (activeCompetitor == null)
            {
                return NotFound(new { message = "Şu an oylamaya açık bir yarışmacı bulunmuyor." });
            }

            return Ok(activeCompetitor);
        }

        // 3. Yeni yarışmacı ekle
        [HttpPost]
        public async Task<IActionResult> AddCompetitor([FromBody] Competitor competitor)
        {
            _context.Competitors.Add(competitor);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetAll), new { id = competitor.Id }, competitor);
        }

        // 4. BİR YARIŞMACIYI AKTİF ET (Diğer herkesi pasif yapar)
        [HttpPost("{id}/activate")]
        public async Task<IActionResult> ActivateCompetitor(int id)
        {
            var competitorToActivate = await _context.Competitors.FindAsync(id);
            if (competitorToActivate == null)
            {
                return NotFound("Yarışmacı bulunamadı.");
            }

            // Önce tüm yarışmacıların IsActive durumunu false yapıyoruz
            var allCompetitors = await _context.Competitors.ToListAsync();
            foreach (var comp in allCompetitors)
            {
                comp.IsActive = false;
            }

            // Sadece seçilen yarışmacıyı true yapıyoruz
            competitorToActivate.IsActive = true;

            await _context.SaveChangesAsync();

            return Ok(new { message = $"{competitorToActivate.FullName} oylamaya açıldı." });
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            if (file == null || file.Length == 0) return BadRequest("Dosya seçilmedi.");

            // Klasör kontrolü (wwwroot/images/competitors)
            var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images", "competitors");
            if (!Directory.Exists(folderPath)) Directory.CreateDirectory(folderPath);

            // Dosya adını benzersiz yap (Örn: guid_resim.jpg)
            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            var filePath = Path.Combine(folderPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Angular'ın erişeceği URL'yi dön (Örn: /images/competitors/abc.jpg)
            var fileUrl = $"/images/competitors/{fileName}";
            return Ok(new { url = fileUrl });
        }


        // 5. YARIŞMACIYI SİL (Oylarıyla birlikte)
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCompetitor(int id)
        {
            var competitor = await _context.Competitors.FindAsync(id);
            if (competitor == null)
            {
                return NotFound("Yarışmacı bulunamadı.");
            }

            _context.Competitors.Remove(competitor);
            await _context.SaveChangesAsync();

            // Cascade delete sayesinde oylar da SQL tarafından otomatik silindi
            return Ok(new { message = $"{competitor.FullName} ve ona ait tüm oylar başarıyla silindi." });
        }
    }


}