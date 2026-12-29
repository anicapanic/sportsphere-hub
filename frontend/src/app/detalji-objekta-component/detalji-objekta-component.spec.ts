import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetaljiObjektaComponent } from './detalji-objekta-component';

describe('DetaljiObjektaComponent', () => {
  let component: DetaljiObjektaComponent;
  let fixture: ComponentFixture<DetaljiObjektaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetaljiObjektaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetaljiObjektaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
