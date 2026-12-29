import { Component, inject } from '@angular/core';
import { KorisnikService } from '../services/korisnik-service';
import { ObjekatService } from '../services/objekat-service';
import { ActivatedRoute, Router } from '@angular/router';
import { Objekat, Teren } from '../models/objekat';
import { FormsModule } from '@angular/forms';
import { Korisnik } from '../models/korisnik';
import { Rezervacija } from '../models/rezervacija';
import { RezervacijaService } from '../services/rezervacija-service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-detalji-objekta-component',
  imports: [FormsModule, DatePipe],
  templateUrl: './detalji-objekta-component.html',
  styleUrl: './detalji-objekta-component.css',
})
export class DetaljiObjektaComponent {
  //Ruter i servis-------------------
    private korisnikService = inject(KorisnikService)
    private objekatService=inject(ObjekatService)
    private rezervacijaService=inject(RezervacijaService)
    private router = inject(Router);
    private route=inject(ActivatedRoute)
    objekat: Objekat=new Objekat()
    ulogovan: Korisnik=new Korisnik()


    aktivniTerenIndex: number=0;
    pocetakNedelje: Date=new Date()
    daniNedelje: Date[]=[]
    satiUDanu: string[]=[]
    zauzetiTermini: Rezervacija[]=[]

    //forma za rezervaciju
    izabraniSport: string=""
    noviDatum: string=""
    noviVremeOd: string=""
    noviVremeDo: string=""
    porukaGreske: string=""
    porukaUspeha: string=""

    ngOnInit(): void{
      let korisnikObj=localStorage.getItem("ulogovan")
      this.izabraniSport=localStorage.getItem("sport")!
      if(korisnikObj){
        this.ulogovan=JSON.parse(korisnikObj)
      }
      let id=this.route.snapshot.paramMap.get('id');
      if(id){
        this.objekatService.dohvatiObjekat(id).subscribe((odg)=>{
          this.objekat=odg;
          this.generisiSate();
          if(this.jeSportista && this.objekat.tereni && this.objekat.tereni.length>0){
            this.postaviPocetakNedelje();
            this.ucitajZauzeteTermine();
          }
        },(err)=>{
          console.log("Greska pri ucitavanju objekta", err);
        })
      }
    }

    get aktivniTeren(): Teren | null{
      if(!this.objekat.tereni || this.objekat.tereni.length===0){
        return null
      }
      return this.objekat.tereni[this.aktivniTerenIndex]
    }

    generisiSate(){
      this.satiUDanu=[]
      if(!this.objekat.radnoVreme) return;

      const [odVreme, doVreme]=this.objekat.radnoVreme.split('-');
      const satOd=parseInt(odVreme.split(':')[0]);
      const satDo=parseInt(doVreme.split(':')[0]);
      for(let i=satOd; i<satDo; i++){
        this.satiUDanu.push(`${i.toString().padStart(2,'0')}:00`)
      }
    }

    //---------------------------Kalendar---------------------------------
    postaviPocetakNedelje(){
      let danas=new Date()
      let dan=danas.getDay();//ned-0, pon-1, uto-2, sre-3, cet-4, pet-5, sub-6
      let pomeraj = dan===0? -6: 1-dan;
      let ponedeljak=new Date(danas);
      ponedeljak.setDate(danas.getDate()+pomeraj)
      this.pocetakNedelje=ponedeljak;
      this.izracunajDaneNedelje();
    }

    izracunajDaneNedelje(){
      this.daniNedelje=[];
      for(let i=0; i<7; i++){
        let d=new Date(this.pocetakNedelje);
        d.setDate(this.pocetakNedelje.getDate()+i);
        this.daniNedelje.push(d);
      }
    }

    formatDatum(d: Date): string{
      return d.toISOString().split('T')[0]
    }

    ucitajZauzeteTermine(){
      if(this.daniNedelje.length===0){
        this.izracunajDaneNedelje();
      }
      if(!this.aktivniTeren || !this.aktivniTeren._id){
        return;
      }
      let datumOd=this.formatDatum(this.daniNedelje[0]);
      let datumDo=this.formatDatum(this.daniNedelje[6]);
      this.rezervacijaService.dohvatiZauzeteZaTeren(this.aktivniTeren._id, datumOd, datumDo).subscribe((odg)=>{
        this.zauzetiTermini=odg;
      },(err)=>{
        console.log("Greska pri ucitavanju zauzetih termina", err);
      })
    }

    jeZauzet(dan: Date, sat: string): boolean{
      let datumStr=this.formatDatum(dan);
      return this.zauzetiTermini.some(r=>
      {
        if(r.datum!==datumStr) return false;
        return sat>=r.vremeOd && sat<r.vremeDo
      }
      );
    }

    prethodnaNedelja(){
      let novaNedelja=new Date(this.pocetakNedelje);
      novaNedelja.setDate(this.pocetakNedelje.getDate()-7);
      this.pocetakNedelje=novaNedelja;
      this.izracunajDaneNedelje();
      this.ucitajZauzeteTermine();
    }

    sledecaNedelja(){
      let novaNedelja=new Date(this.pocetakNedelje);
      novaNedelja.setDate(this.pocetakNedelje.getDate()+7);
      this.pocetakNedelje=novaNedelja;
      this.izracunajDaneNedelje();
      this.ucitajZauzeteTermine();
    }

    prethodniTeren(){
      if(!this.objekat.tereni) return;
      this.aktivniTerenIndex=this.aktivniTerenIndex===0?
      this.objekat.tereni.length-1:this.aktivniTerenIndex-1;
      this.ucitajZauzeteTermine()
    }

    sledeciTeren(){
      if(!this.objekat.tereni) return;
      this.aktivniTerenIndex=this.aktivniTerenIndex===this.objekat.tereni.length-1?
      0:this.aktivniTerenIndex+1;
      this.ucitajZauzeteTermine()
    }

    //------------------------------Rezervacija----------------------------
    napraviRezervaciju(){
      this.porukaGreske=""
      this.porukaUspeha=""
      if(!this.ulogovan){
        this.porukaGreske="Prijavite se da biste rezervisali termin";
        return;
      }
      if(!this.aktivniTeren || !this.aktivniTeren._id){
        this.porukaGreske="Niste izabrali teren";
        return;
      }
      if(!this.noviDatum || !this.noviVremeOd || !this.noviVremeDo){
        this.porukaGreske="Izaberite datum i vreme za rezervaciju terena"
        return;
      }
      let pocetakTermina=new Date(`${this.noviDatum}T${this.noviVremeOd}:00`)
      if(pocetakTermina.getTime()<new Date().getTime()){
        this.porukaGreske="Ne mozete rezervisati termin u proslosti"
        return
      }
      if(!this.izabraniSport){
        this.porukaGreske="Izaberite sport za rezervaciju"
        return
      }

      this.rezervacijaService.kreirajRezervaciju(
        this.ulogovan._id!,
        this.objekat._id!,
        this.aktivniTeren._id,
        this.izabraniSport,
        this.noviDatum,
        this.noviVremeOd,
        this.noviVremeDo
      ).subscribe((odg)=>{
        this.porukaUspeha="Termin je uspesno rezervisan"
        this.noviDatum=""
        this.noviVremeOd=""
        this.noviVremeDo=""
        this.ucitajZauzeteTermine()
      },(err)=>{
        this.porukaGreske=err.error?.message || "Greska pri rezervaciji termina"
      })
    }

    get jeSportista(): boolean{
      return !!this.ulogovan && this.ulogovan.tip==='sportista'
    }


    //------------------------------Header----------------------------------
    nazad(): void{
      this.router.navigate(['/sportista'])
      localStorage.removeItem("sport");
    }

    izlogujSe(): void{
      localStorage.clear();
      this.router.navigate([''])
    }

    
}
