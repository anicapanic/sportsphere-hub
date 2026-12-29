import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { korisnikGuardGuard } from './korisnik-guard-guard';

describe('korisnikGuardGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => korisnikGuardGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
