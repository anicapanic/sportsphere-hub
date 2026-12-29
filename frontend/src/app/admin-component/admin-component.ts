import { Component, inject } from '@angular/core';
import { Korisnik } from '../models/korisnik';
import { KorisnikService } from '../services/korisnik-service';
import { RezervacijaService } from '../services/rezervacija-service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Objekat } from '../models/objekat';
import { ObjekatService } from '../services/objekat-service';

@Component({
  selector: 'app-admin-component',
  imports: [FormsModule],
  templateUrl: './admin-component.html',
  styleUrl: './admin-component.css',
})
export class AdminComponent {

  private korisnikService = inject(KorisnikService);
  private objekatService = inject(ObjekatService);
  private rezervacijaService = inject(RezervacijaService);
  private router = inject(Router);
  
  selektovanKorisnik: Korisnik | null = null
  novoIme: string=""
  novoPrezime: string=""
  noviMejl: string=""
  noviTelefon: string=""
  noviSportovi: string=""
  sviKorisnici: Korisnik[]=[]
  trenutniTab: string='korisnici'
  zahteviZaRegistraciju: Korisnik[]=[]
  zahteviZaObjekte: Objekat[]=[]

  ngOnInit(): void{
    this.osveziKorisnike();
  }

  promeniTab(tab: string){
    this.trenutniTab=tab;
    this.selektovanKorisnik=null;
    if(tab === 'korisnici'){
      this.osveziKorisnike();
    }

    if(tab === 'zahtevi'){
      this.osveziZahteve();
    }

    if(tab === 'objekti'){
      this.osveziObjekte();
    }
  }
  nazad(): void{
    localStorage.clear();
    this.router.navigate(['/adminSkrivenaRuta'])
  }

  izlogujSe(): void {
    localStorage.clear();
    this.router.navigate(['']);
  }

  osveziKorisnike(){
    this.korisnikService.dohvatiSveKorisnike().subscribe((odg)=>{
      this.sviKorisnici=odg;
    })
  }

  osveziZahteve(){
    this.korisnikService.dohvatiZahteveZaRegistraciju().subscribe((odg)=>{
      this.zahteviZaRegistraciju=odg;
    })
  }

  osveziObjekte(){
    this.objekatService.dohvatiZahteveZaObjekte().subscribe((odg)=>{
      console.log(odg);
      this.zahteviZaObjekte=odg;
    })
  }


  odobriObjekat(obj?: string){
    if(!obj) {
      return
    }
    this.objekatService.odobriObjekat(obj).subscribe((odg)=>{
      console.log(odg);
      this.osveziObjekte();
      alert("Objekat je odobren");
    })
  }

   odbijObjekat(obj?: string){
    if(!obj) {
      return
    }
    this.objekatService.odbijObjekat(obj).subscribe((odg)=>{
      this.osveziObjekte();
      alert("Objekat je odbijen");
    })
  }

  odobriZahtev(zahtev: Korisnik){
    this.korisnikService.odobriZahtev(zahtev.korisnickoIme).subscribe((odg)=>{
      this.osveziZahteve();
      alert("Zahtev je odobren");
    })
  }

  odbijZahtev(zahtev: Korisnik){
    this.korisnikService.odbijZahtev(zahtev.korisnickoIme).subscribe((odg)=>{
      this.osveziZahteve();
      alert("Zahtev je odbijen");
    })
  }

  obrisiKorisnika(korisnik: Korisnik){
    this.korisnikService.obrisiKorisnika(korisnik.korisnickoIme).subscribe((odg)=>{
      this.osveziKorisnike();
      alert("Korisnik uspesno obrisan")
    })
  }
  izaberiZaIzmenu(korisnik: Korisnik){
    this.selektovanKorisnik=korisnik;
    this.novoIme=korisnik.ime;
    this.novoPrezime=korisnik.prezime;
    this.noviMejl=korisnik.mejl;
    this.noviTelefon=korisnik.telefon;
    if(korisnik.tip==='sportista'){
      this.noviSportovi=korisnik.sportovi?korisnik.sportovi.join(', '):"";
    }
  }

  nazivObjekataKorisnika(k: Korisnik): string{
    if(!k.objekti || k.objekti.length===0){
      return '-';
    }
    return k.objekti
      .map(o => typeof o==='string' ? o : o.naziv)
      .join(', ');
  }

  nazivObjekataZahteva(zahtev: Korisnik): string{
    return this.nazivObjekataKorisnika(zahtev);
  }

  sacuvajIzmenuKorisnika(){
    let k=this.selektovanKorisnik;
    if(!k) return;

    let sportoviNiz: string[]=[]
    if(k.tip==='sportista' && this.noviSportovi.trim()!==""){
      sportoviNiz=this.noviSportovi.split(',').map(s=>s.trim())
    }
    this.korisnikService.izmeniKorisnika(
      k.korisnickoIme,
      this.novoIme,
      this.novoPrezime,
      this.noviMejl,
      this.noviTelefon,
      k.tip==='sportista'? sportoviNiz:k.sportovi
    ).subscribe((odg)=>{
      this.selektovanKorisnik=null;
      this.osveziKorisnike();
      alert("Uspesno izmenjen korisnik")
    })
  }
}
