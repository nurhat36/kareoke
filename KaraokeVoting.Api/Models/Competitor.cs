namespace KaraokeVoting.Api.Models
{
    public class Competitor
        {
            public int Id { get; set; }
            public string FullName { get; set; } = string.Empty;

            // Yarışmacının fotoğraf adresi
            public string ImageUrl { get; set; } = string.Empty;

            // Yarışmacının sahneye çıkış sırası
            public int PerformanceOrder { get; set; }

            // O an sahnede olan ve oylanabilen yarışmacı mı?
            public bool IsActive { get; set; } = false;
        }
    
}
