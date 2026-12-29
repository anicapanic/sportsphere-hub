import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const korisnikGuardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token=localStorage.getItem("token");
  const tip=localStorage.getItem("tip");

  if(!token){
    router.navigate(["/"])
    return false;
  }

  const ocekivaniTip=route.data["ocekivaniTip"]

  if(ocekivaniTip!==tip){
    router.navigate([""]);
    return false;
  }
  
  return true;
};
