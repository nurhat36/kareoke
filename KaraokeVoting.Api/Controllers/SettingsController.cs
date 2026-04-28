using Microsoft.AspNetCore.Mvc;

namespace KaraokeVoting.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SettingsController : ControllerBase
    {
        // Tüm uygulamanın erişebileceği RAM üzerindeki merkez konum bilgisi
        public static double CenterLatitude = 0;
        public static double CenterLongitude = 0;
        public static bool IsLocationSet = false;

        [HttpPost("set-location")]
        public IActionResult SetLocation([FromBody] LocationDto dto)
        {
            CenterLatitude = dto.Latitude;
            CenterLongitude = dto.Longitude;
            IsLocationSet = true;
            return Ok(new { message = "Merkez konum başarıyla ayarlandı!" });
        }

        [HttpGet("get-location")]
        public IActionResult GetLocation()
        {
            if (!IsLocationSet)
            {
                return BadRequest("Merkez konum henüz yönetici tarafından belirlenmedi.");
            }

            return Ok(new { latitude = CenterLatitude, longitude = CenterLongitude });
        }
    }

    public class LocationDto
    {
        public double Latitude { get; set; }
        public double Longitude { get; set; }
    }
}