import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VotingService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // 1. Aktif (Sahnede olan) yarışmacıyı getir
  getActiveCompetitor(): Observable<any> {
    return this.http.get(`${this.baseUrl}/competitors/active`);
  }

  // 2. Tüm yarışmacıları getir (Admin için)
  getAllCompetitors(): Observable<any> {
    return this.http.get(`${this.baseUrl}/competitors`);
  }

  // 3. Yarışmacıyı aktif et (Admin için)
  activateCompetitor(id: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/competitors/${id}/activate`, {});
  }

  // 4. İzleyici Oyu Gönder
  castAudienceVote(voteData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/votes`, voteData);
  }

  // 5. Jüri Oyu Gönder (Header ile şifre yolluyoruz)
  castJuryVote(voteData: any, juryPin: string): Observable<any> {
    const headers = new HttpHeaders({
      'X-Jury-Pin': juryPin
    });
    return this.http.post(`${this.baseUrl}/votes`, voteData, { headers });
  }

  // 6. Oylama Sonuçlarını Getir (Admin/Sunucu için)
  getResults(competitorId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/votes/results/${competitorId}`);
  }
  addCompetitor(competitor: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/competitors`, competitor);
  }
  // Resim yükleme servisi
  uploadImage(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/competitors/upload`, formData);
  }
  // Yarışmacıyı sil
  deleteCompetitor(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/competitors/${id}`);
  }


  setCenterLocation(lat: number, lng: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/settings/set-location`, { latitude: lat, longitude: lng });
  }

  // Seyircilerin merkez konumu çekmesi için
  getCenterLocation(): Observable<any> {
    return this.http.get(`${this.baseUrl}/settings/get-location`);
  }
}
