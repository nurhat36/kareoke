import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JuryVoteComponent } from './jury-vote.component';

describe('JuryVoteComponent', () => {
  let component: JuryVoteComponent;
  let fixture: ComponentFixture<JuryVoteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JuryVoteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JuryVoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
