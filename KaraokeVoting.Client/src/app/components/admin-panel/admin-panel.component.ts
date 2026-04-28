import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // 1. BUNU EKLEDİK
import { VotingService } from '../../services/voting.service';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule], // 2. BURAYA FormsModule EKLEDİK
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.css']
})
export class AdminPanelComponent implements OnInit {
  isAdminLoggedIn: boolean = false;
  adminPin: string = '';
  selectedFile: File | null = null;
  competitors: any[] = [];
  selectedResult: any = null;
  message: string = '';
  audienceVotingUrl: string = '';
  juryVotingUrl: string = '';
  magnifiedQr: { title: string, url: string } | null = null; // Hangi QR'ın büyütüldüğünü tutar

  

  // Yeni yarışmacı için boş bir obje
  newCompetitor = {
    fullName: '',
    imageUrl: '',
    performanceOrder: 1
  };

  constructor(private votingService: VotingService) { }

  ngOnInit(): void {
    this.loadCompetitors();
    this.generateVotingUrls();
  }

  magnifyQr(title: string, votingUrl: string) {
    // QR API linkini oluşturup değişkene atıyoruz
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${votingUrl}`;
    this.magnifiedQr = { title, url: qrImageUrl };
  }

  // Büyütülmüş karekodu kapatan metod
  closeMagnifier() {
    this.magnifiedQr = null;
  }


  generateVotingUrls() {
    // window.location.origin kodu o anki adresi alır (Örn: https://kareoke.com veya http://localhost:57838)
    const baseUrl = window.location.origin;

    // Yönlenecek tam linkleri oluşturuyoruz
    this.audienceVotingUrl = `${baseUrl}/oyla`;
    this.juryVotingUrl = `${baseUrl}/juri`;
  }
  login(pin: string) {
    const correctPin = 'Admin123!'; // Bunu normalde API'den doğrulamak daha güvenli
    if (pin === correctPin) {
      this.isAdminLoggedIn = true;
      this.message = '';
    } else {
      this.message = "Hatalı Admin Şifresi!";
    }
  }


  // Yeni Yarışmacı Ekleme Metodu
  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  // Yarışmacı Kaydet (Resimle Birlikte)
  async addNewCompetitor() {
    if (this.selectedFile) {
      // Önce resmi yükle
      this.votingService.uploadImage(this.selectedFile).subscribe({
        next: (res) => {
          this.newCompetitor.imageUrl = res.url; // API'den gelen resim URL'sini modele ata
          this.saveCompetitorToDb(); // Sonra veritabanına kaydet
        },
        error: () => this.message = "Resim yüklenemedi!"
      });
    } else {
      this.saveCompetitorToDb();
    }
  }

  saveCompetitorToDb() {
    this.votingService.addCompetitor(this.newCompetitor).subscribe({
      next: () => {
        this.message = "Yarışmacı kaydedildi!";
        this.loadCompetitors();
        this.newCompetitor = { fullName: '', imageUrl: '', performanceOrder: this.competitors.length + 1 };
        this.selectedFile = null;
      }
    });
  }

  loadCompetitors() {
    this.votingService.getAllCompetitors().subscribe({
      next: (data) => {
        this.competitors = data;
        // Yeni eklenecek kişi için varsayılan sırayı belirle
        this.newCompetitor.performanceOrder = this.competitors.length + 1;
      },
      error: (err) => this.message = "Yarışmacılar yüklenirken hata oluştu."
    });
  }

  activate(id: number) {
    this.votingService.activateCompetitor(id).subscribe({
      next: (res: any) => {
        this.message = res.message || "Yarışmacı oylamaya açıldı.";
        this.selectedResult = null;
        this.loadCompetitors();
      },
      error: (err) => this.message = "Aktifleştirme işlemi başarısız."
    });
  }

  showResults(id: number) {
    this.votingService.getResults(id).subscribe({
      next: (data) => {
        this.selectedResult = data;
        const comp = this.competitors.find(c => c.id === id);
        if (comp) {
          this.selectedResult.fullName = comp.fullName;
        }
      },
      error: (err) => this.message = "Sonuçlar getirilirken hata oluştu."
    });
  }

  // Yarışmacıyı Silme İşlemi
  deleteCompetitor(id: number, fullName: string) {
    const isConfirmed = confirm(`${fullName} isimli yarışmacıyı ve ona ait tüm oyları kalıcı olarak silmek istediğinize emin misiniz?`);

    if (isConfirmed) {
      this.votingService.deleteCompetitor(id).subscribe({
        next: (res: any) => {
          this.message = res.message || "Yarışmacı silindi.";

          // Eğer silinen yarışmacının sonucu sağ tarafta açıksa, onu ekrandan kaldır
          if (this.selectedResult && this.selectedResult.competitorId === id) {
            this.selectedResult = null;
          }

          this.loadCompetitors(); // Listeyi yenile
        },
        error: (err) => {
          this.message = "Silme işlemi sırasında bir hata oluştu.";
        }
      });
    }
  }
  setCenterLocation() {
    this.message = "Konumunuz alınıyor, lütfen bekleyin...";

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          this.votingService.setCenterLocation(lat, lng).subscribe({
            next: (res) => this.message = "📍 Başarılı! Amfi konumu merkez olarak ayarlandı.",
            error: (err) => this.message = "Konum kaydedilirken hata oluştu."
          });
        },
        (error) => {
          this.message = "Konum izni reddedildi. Lütfen tarayıcıdan izin verin.";
        },
        { enableHighAccuracy: true } // En yüksek hassasiyeti zorla
      );
    } else {
      this.message = "Tarayıcınız konum özelliğini desteklemiyor.";
    }
  }
}
