namespace KaraokeVoting.Api.DTOs
{
    public class SubmitVoteDto
    {
        public int CompetitorId { get; set; }
        public int Score { get; set; }
        public string VoterType { get; set; } = string.Empty; // "Audience" veya "Jury"
        public string VoterSessionId { get; set; } = string.Empty; // İzleyici için cihaz kimliği
    }
}