import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VotingService } from '../../services/voting.service';

@Component({
  selector: 'app-audience-vote',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audience-vote.component.html',
  styleUrls: ['./audience-vote.component.css']
})
export class AudienceVoteComponent implements OnInit {
  activeCompetitor: any = null;
  message: string = '';
  sessionId: string = '';
  scores: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  isVoting: boolean = false; // Spam tıklamaları engellemek için

  // KONUM KONTROL DEĞİŞKENLERİ
  isInAllowedLocation: boolean = false;
  locationMessage: string = "Oylama alanı konumu doğrulanıyor, lütfen bekleyin...";
  allowedRadiusMeters: number = 150; // Oylama yapılabilecek maksimum uzaklık (Metre)

  constructor(private votingService: VotingService) { }

  ngOnInit(): void {
    this.setSessionId();
    // Sayfa açıldığında direkt yarışmacıyı getirmek yerine, önce konumu doğruluyoruz
    this.fetchTargetLocationAndCheck();
  }

  // Cihaza özel benzersiz bir ID oluşturur veya olanı alır
  setSessionId() {
    let storedSession = localStorage.getItem('voterSessionId');
    if (!storedSession) {
      storedSession = Math.random().toString(36).substring(2, 15);
      localStorage.setItem('voterSessionId', storedSession);
    }
    this.sessionId = storedSession;
  }

  // 1. Adminin API'ye kaydettiği merkez konumu çeker
  fetchTargetLocationAndCheck() {
    this.votingService.getCenterLocation().subscribe({
      next: (targetCoords) => {
        // Hedef koordinatlar geldiyse izleyicinin konumunu kontrol et
        this.checkUserLocation(targetCoords.latitude, targetCoords.longitude);
      },
      error: (err) => {
        this.locationMessage = "Oylama henüz başlamadı veya yönetici merkez konumu ayarlamadı.";
      }
    });
  }

  // 2. İzleyicinin GPS konumunu alır ve merkez ile karşılaştırır
  checkUserLocation(targetLat: number, targetLng: number) {
    if (!navigator.geolocation) {
      this.locationMessage = "Tarayıcınız konum özelliğini desteklemiyor.";
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;

        // Merkez ile izleyici arasındaki mesafeyi hesapla
        const distance = this.calculateDistance(userLat, userLng, targetLat, targetLng);

        if (distance <= this.allowedRadiusMeters) {
          this.isInAllowedLocation = true;
          this.locationMessage = ""; // Hata mesajını temizle
          this.getActiveCompetitor(); // Konum doğruysa oylamayı başlat!
        } else {
          this.locationMessage = `Amfi dışında olduğunuz tespit edildi. Etkinlik alanına yaklaşık ${Math.round(distance)} metre uzaklıktasınız.`;
        }
      },
      (error) => {
        this.locationMessage = "Konum izni vermediğiniz için oylamaya katılamazsınız. Lütfen tarayıcı ayarlarından izin verip sayfayı yenileyin.";
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  // 3. İki koordinat arası mesafeyi hesaplayan Kuş Uçuşu (Haversine) Formülü
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Dünya yarıçapı (metre)
    const p1 = lat1 * Math.PI / 180;
    const p2 = lat2 * Math.PI / 180;
    const dp = (lat2 - lat1) * Math.PI / 180;
    const dl = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(dp / 2) * Math.sin(dp / 2) +
      Math.cos(p1) * Math.cos(p2) *
      Math.sin(dl / 2) * Math.sin(dl / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Sonuç Metre cinsinden
  }

  // Sahnede aktif olan yarışmacıyı getirir
  getActiveCompetitor() {
    this.votingService.getActiveCompetitor().subscribe({
      next: (data) => {
        this.activeCompetitor = data;
      },
      error: (err) => {
        this.activeCompetitor = null;
        this.message = "Şu an oylamaya açık bir yarışmacı bulunmuyor.";
      }
    });
  }

  // Oyu API'ye gönderir
  vote(score: number) {
    if (!this.activeCompetitor || this.isVoting) return;

    this.isVoting = true; // Kullanıcı butona basınca sistemi KİLİTLE

    const voteData = {
      competitorId: this.activeCompetitor.id,
      score: score,
      voterType: 'Audience',
      voterSessionId: this.sessionId
    };

    this.votingService.castAudienceVote(voteData).subscribe({
      next: (res) => {
        this.message = "Oyunuz başarıyla kaydedildi, teşekkürler!";
        this.activeCompetitor = null;
        this.isVoting = false; // İşlem bitince KİLİDİ AÇ
      },
      error: (err) => {
        this.message = err.error || "Hata oluştu.";
        this.activeCompetitor = null; // Mükerrer oysa kartı ekrandan gizle
        this.isVoting = false; // KİLİDİ AÇ
      }
    });
  }
}
