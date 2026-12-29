import { Routes } from '@angular/router';
import { LoginComponent } from './login-component/login-component';
import { AdminComponent } from './admin-component/admin-component';
import { ZaposleniComponent } from './zaposleni-component/zaposleni-component';
import { SportistaComponent } from './sportista-component/sportista-component';
import { korisnikGuardGuard } from './guards/korisnik-guard-guard';
import { ZaboravljenaLozinkaComponent } from './zaboravljena-lozinka-component/zaboravljena-lozinka-component';
import { ResetLozinkeComponent } from './reset-lozinke-component/reset-lozinke-component';
import { DetaljiObjektaComponent } from './detalji-objekta-component/detalji-objekta-component';

export const routes: Routes = [
    {path: "", component: LoginComponent},
    {path: "adminSkrivenaRuta", component: LoginComponent},
    {path: "admin", component: AdminComponent, canActivate: [korisnikGuardGuard], data: {ocekivaniTip: "admin"}},
    {path: "zaposleni", component: ZaposleniComponent, canActivate: [korisnikGuardGuard], data: {ocekivaniTip: "zaposleni"}},
    {path: "sportista", component: SportistaComponent, canActivate: [korisnikGuardGuard], data: {ocekivaniTip: "sportista"}},
    {path: "zaboravljenaLozinka", component: ZaboravljenaLozinkaComponent},
    {path: "novaLozinka", component: ResetLozinkeComponent},
    {path: "objekat/:id", component: DetaljiObjektaComponent}
];
