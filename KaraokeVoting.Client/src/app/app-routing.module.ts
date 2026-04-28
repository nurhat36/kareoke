import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AudienceVoteComponent } from './components/audience-vote/audience-vote.component';
import { JuryVoteComponent } from './components/jury-vote/jury-vote.component';
import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';

const routes: Routes = [
  { path: '', redirectTo: '/oyla', pathMatch: 'full' }, // Ana dizine giren oylamaya yönlensin
  { path: 'oyla', component: AudienceVoteComponent },   // kareoke.com/oyla
  { path: 'juri', component: JuryVoteComponent },       // kareoke.com/juri
  { path: 'admin', component: AdminPanelComponent }     // kareoke.com/admin
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
