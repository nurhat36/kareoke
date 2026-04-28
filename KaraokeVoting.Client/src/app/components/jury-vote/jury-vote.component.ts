import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VotingService } from '../../services/voting.service';

@Component({
  selector: 'app-jury-vote',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './jury-vote.component.html',
  styleUrls: ['./jury-vote.component.css']
})
export class JuryVoteComponent implements OnInit {
  juryPin: string = '';
  isPinEntered: boolean = false;
  activeCompetitor: any = null;
  message: string = '';
  scores: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  sessionId: string = ''; // 1. Session ID değişkeni eklendi

  constructor(private votingService: VotingService) { }

  ngOnInit(): void {
    this.setSessionId(); // 2. Sayfa açıldığında ID üret
    this.getActiveCompetitor();
  }

  // 3. Jüri için cihaza özel benzersiz ID üreten metod
  setSessionId() {
    let storedSession = localStorage.getItem('jurySessionId');
    if (!storedSession) {
      storedSession = 'jury_' + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('jurySessionId', storedSession);
    }
    this.sessionId = storedSession;
  }

  enterPin(pin: string) {
    if (pin.trim() !== '') {
      this.juryPin = pin;
      this.isPinEntered = true;
      this.message = '';
    }
  }

  getActiveCompetitor() {
    this.votingService.getActiveCompetitor().subscribe({
      next: (data) => this.activeCompetitor = data,
      error: (err) => {
        this.activeCompetitor = null;
        this.message = "Şu an oylamaya açık bir yarışmacı bulunmuyor.";
      }
    });
  }

  vote(score: number) {
    if (!this.activeCompetitor) return;

    const voteData = {
      competitorId: this.activeCompetitor.id,
      score: score,
      voterType: 'Jury',
      voterSessionId: this.sessionId // 4. Sabit metin yerine üretilen ID'yi gönderiyoruz
    };

    this.votingService.castJuryVote(voteData, this.juryPin).subscribe({
      next: (res) => {
        this.message = "Jüri oyunuz başarıyla kaydedildi!";
        this.activeCompetitor = null;
      },
      error: (err) => {
        if (err.status === 401) {
          this.message = "Geçersiz Jüri Şifresi! Lütfen tekrar giriş yapın.";
          this.isPinEntered = false;
          this.juryPin = '';
        } else {
          // Mükerrer oy durumu burada yakalanıp mesaj olarak gösterilecek
          this.message = err.error || "Oy gönderilirken bir hata oluştu.";
        }
      }
    });
  }
}
