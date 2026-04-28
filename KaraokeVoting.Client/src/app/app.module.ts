import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Bileşenlerimiz
import { AudienceVoteComponent } from './components/audience-vote/audience-vote.component';
import { JuryVoteComponent } from './components/jury-vote/jury-vote.component';
import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';

@NgModule({
  declarations: [
    AppComponent
    // DİKKAT: Diğer 3 bileşeni buradan SİLDİK
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,

    // DİKKAT: Standalone (Bağımsız) oldukları için onları buraya EKLİYORUZ
    AudienceVoteComponent,
    JuryVoteComponent,
    AdminPanelComponent
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
