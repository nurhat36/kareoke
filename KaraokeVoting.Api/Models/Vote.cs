namespace KaraokeVoting.Api.Models
{
    public class Vote
    {
        public int Id { get; set; }
        public int CompetitorId { get; set; }
        public int Score { get; set; }

        // "Audience" (İzleyici) veya "Jury" (Jüri)
        public string VoterType { get; set; } = string.Empty;

        // Aynı cihazdan/tarayıcıdan mükerrer oy gelmesini engellemek için
        public string VoterSessionId { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Navigasyon property'si (İlişki için)
        public Competitor? Competitor { get; set; }
    }
}