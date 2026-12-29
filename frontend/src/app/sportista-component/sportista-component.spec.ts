import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SportistaComponent } from './sportista-component';

describe('SportistaComponent', () => {
  let component: SportistaComponent;
  let fixture: ComponentFixture<SportistaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SportistaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SportistaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
