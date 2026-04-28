import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AudienceVoteComponent } from './audience-vote.component';

describe('AudienceVoteComponent', () => {
  let component: AudienceVoteComponent;
  let fixture: ComponentFixture<AudienceVoteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AudienceVoteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AudienceVoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
