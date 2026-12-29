import { Component, inject } from '@angular/core';
import { KorisnikService } from '../services/korisnik-service';
import { Router } from '@angular/router';
import { Korisnik } from '../models/korisnik';
import { FormsModule } from '@angular/forms';
import { Rezervacija } from '../models/rezervacija';
import { RezervacijaService } from '../services/rezervacija-service';
import { Oglas } from '../models/oglas';
import { OglasService } from '../services/oglas-service';
import { Objekat } from '../models/objekat';
import { Trener } from '../models/trener';
import { Trening } from '../models/trening';
import { ObjekatService } from '../services/objekat-service';
import { TreningService } from '../services/trening-service';
import { Oprema } from '../models/oprema';
import { Porudzbina, Stavka } from '../models/porudzbina';
import { ProdavnicaService } from '../services/prodavnica-service';

@Component({
  selector: 'app-sportista-component',
  imports: [FormsModule],
  templateUrl: './sportista-component.html',
  styleUrl: './sportista-component.css',
})
export class SportistaComponent {
  
  private korisnikService = inject(KorisnikService);
  private objekatService = inject(ObjekatService);
  private rezervacijaService = inject(RezervacijaService);
  private oglasService = inject(OglasService);
  private treningService = inject(TreningService);
  private router = inject(Router);
  private prodavnicaService = inject(ProdavnicaService);

  trenutniTab: string=""
  ulogovan: Korisnik=new Korisnik()
  novoIme: string=""
  novoPrezime: string=""
  noviMejl: string=""
  noviSport: string=""
  odabranaSlika: File | null = null;

  mojeRezervacije: Rezervacija[]=[]
  sortKolona: string=""
  sortSmer: number=1;

  sviOglasi: Oglas[]=[]
  noviOglas: Oglas = new Oglas();

  //Individualni trening
  sviObjekti: Objekat[]=[]
  sviSportovi: string[]=['Kosarka', 'Fudbal', 'Odbojka', 'Tenis', 'Atletika', 'Plivanje', 'Rukomet', 'Ragbi', 'Boks']
  filterObjekat: string=""
  filterSport: string=""
  mojiTreninzi: Trening[]=[]
  sviTreneri: Trener[]=[]
  treneriZaPretragu: Trener[]=[]
  izabraniTrener: Trener=new Trener()
  noviTrening: Trening=new Trening()

  //Prodavnica
  filterSportProdavnica: string=""
  korpa: Stavka[]=[]
  mojePorudzbine: Porudzbina[]=[]
  katalogOpreme: Oprema[]=[]
  svaOprema: Oprema[] = [];

  //Pretraga objekata
  filterNazivObjekta: string=""
  filterGradovi: string[]=[]
  filterSportPretraga: string=""
  filterTerenPretraga: string=""
  filterSamoSlobodniDanas: boolean=false;
  aktivniGradovi: string[]=[]
  rezultatiPretrageObjekata: Objekat[]=[]
  prikaziRezultatePretrage: boolean=false;

  ngOnInit(): void{
    let korisnikObj=localStorage.getItem("ulogovan");
    if(korisnikObj){
      this.ulogovan=JSON.parse(korisnikObj);
      this.novoIme = this.ulogovan.ime;
     this.novoPrezime = this.ulogovan.prezime;
      this.noviMejl = this.ulogovan.mejl;
      this.ucitajRezervacije();
      this.ucitajOglase();
      this.ucitajObjekte();
      this.ucitajSveTrenere();
      this.ucitajSvuOpremu();
      this.ucitajOpremu();
      this.ucitajMojePorudzbine();
      this.ucitajMojeTreninge();
      this.ucitajAktivneGradove()
    }else{
      this.router.navigate([''])
    }
  }

  //-------------------------Pretraga objekata--------------------------
  ucitajAktivneGradove(){
    this.objekatService.dohvatiAktivneGradove().subscribe((odg)=>{
      this.aktivniGradovi=odg;
    },(err)=>{
      console.log("Greska pro ucitavanju aktivnih gradova", err)
    })
  }

  pretraziObjekte(){
    this.objekatService.pretraziObjekte(
      this.filterNazivObjekta, this.filterGradovi, this.filterSportPretraga,
      this.filterTerenPretraga, this.filterSamoSlobodniDanas
    ).subscribe((odg)=>{
      this.rezultatiPretrageObjekata=odg;
      this.prikaziRezultatePretrage=true;
    },(err)=>{
      console.log("Greska pri pretrazi objekata", err)
    })
  }

  pogledajDetaljeObjekta(id: string){
    localStorage.setItem("sport", this.filterSportPretraga);
    this.router.navigate(['/objekat', id])
  }


  //------------------------Prodavnica------------------------------

  putanjaOpreme(oprema: Oprema): string {
    return `http://localhost:4000/slike/oprema/${oprema.slika}`;
  }

  ucitajOpremu(){
    this.prodavnicaService.dohvatiOpremu(this.filterSportProdavnica).subscribe((odg)=>{
      this.katalogOpreme=odg;
    },(err)=>{
      console.log("Greska pri ucitavanju opreme", err)
    })
  }

  
  ucitajSvuOpremu() {
  this.prodavnicaService.dohvatiOpremu("").subscribe((odg) => {
    this.svaOprema = odg;
  }, (err) => {
    console.log("Greska pri ucitavanju cele opreme", err);
  });
  }

  pretraziOpremu(){
    this.ucitajOpremu()
  }

  dodajUKorpu(oprema: Oprema){
    let postojeca = this.korpa.find(s=>s.oprema===oprema._id);
    if(postojeca){
      if(postojeca.kolicina<oprema.zalihe){
        postojeca.kolicina++;
      }else{
        alert("Nema vise na stanju")
      }
    }else{
      let nova=new Stavka();
      nova.oprema=oprema._id!;
      nova.cena=oprema.cena;
      nova.kolicina=1;
      this.korpa.push(nova);

    }
  }

  nazivIzKorpe(stavka: Stavka): string{
    return this.svaOprema.find(o=>o._id===stavka.oprema)?.naziv || '';
  }

  ukloniIzKorpe(index: number){
    this.korpa.splice(index, 1);
  }

  ukupnaCenaKorpe(){
    return this.korpa.reduce((zbir, s)=>zbir+s.cena * s.kolicina,0);
  }

  posaljiPorudzbinu(){
    if(this.korpa.length===0){
      return
    }
    let danas=new Date().toISOString().split('T')[0];
    this.prodavnicaService.posaljiPorudzbinu(this.ulogovan.korisnickoIme,
      danas, this.korpa, this.ukupnaCenaKorpe()
    ).subscribe((odg)=>{
      this.korpa=[]
      this.ucitajMojePorudzbine()
      this.ucitajSvuOpremu();
      this.ucitajOpremu()
      alert("Porudzbina uspesno poslata")
    },(err)=>{
      alert(err.error?.poruka || "Greska pri slanju porudzbine")
    })
  }

  ucitajMojePorudzbine(){
    this.prodavnicaService.dohvatiMojePorudzbine(this.ulogovan.korisnickoIme).subscribe((odg)=>{
      this.mojePorudzbine=odg;
    },(err)=>{
      console.log("Greska pri ucitavanju mojih porudzbina", err)
    })
  }

  otkaziPorudzbinu(id?: string){
    if(!id) return;
    this.prodavnicaService.otkaziPorudzbinu(id).subscribe((odg)=>{
      this.ucitajMojePorudzbine();
      this.ucitajSvuOpremu();
      this.ucitajOpremu();
      alert("Porudzbina uspesno otkazana")
    },(err)=>{
      alert(err.error?.poruka || "Greska pri otkazivanju porudzbine")
    })
  }


  //---------------individualni Treninzi-----------------------
  ucitajObjekte(){
    this.objekatService.dohvatiObjekte().subscribe((odg)=>{
      this.sviObjekti=odg;
    },(err)=>{
      console.error('Greska pri ucitavanju objekata', err)
    })
  }

  pretraziTrenere(){
    this.treningService.dohvatiTrenerePo(this.filterObjekat, this.filterSport).subscribe((odg)=>{
      this.treneriZaPretragu=odg;
    },(err)=>{
      console.error('Greska pri ucitavanju trenera', err)
    })
  }

  izaberiTrenera(id: string){
    console.log(id);
    console.log(this.treneriZaPretragu);
    if(this.treneriZaPretragu.length>0){
      this.izabraniTrener = this.treneriZaPretragu.find(t => t._id === id)!
    }
    console.log(this.izabraniTrener);
  }

  zakaziTrening(){
    if(!this.izabraniTrener || !this.izabraniTrener._id){
      return
    }
    if(!this.noviTrening.datum || !this.noviTrening.vremeOd || !this.noviTrening.vremeDo){
      alert("Popunite podatke za termin!")
      return
    }

    let idObjektaTrenera = typeof this.izabraniTrener.objekat==='string'? 
    this.izabraniTrener.objekat: this.izabraniTrener.objekat._id!

    this.treningService.zakaziTrening(
      this.ulogovan.korisnickoIme,
      this.izabraniTrener._id!,
      idObjektaTrenera,
      this.noviTrening.datum,
      this.noviTrening.vremeOd,
      this.noviTrening.vremeDo,
      this.izabraniTrener.cenaPoSatu
    ).subscribe((odg)=>{
      this.otkaziIzborTrenera()
      this.ucitajMojeTreninge()
    },(err)=>{
      console.log("Greska pri zakazivanju treninga", err)
    })
  }

  ucitajSveTrenere(){
     this.treningService.dohvatiSveTrenere().subscribe((odg)=>{ 
      this.sviTreneri=odg;
    },(err)=>{
      console.log("Greska pri ucitavanju svih trenera", err)
    })
  }

  ucitajMojeTreninge(){
    this.treningService.dohvatiMojeTreninge(this.ulogovan.korisnickoIme).subscribe((odg)=>{
      this.mojiTreninzi=odg;
    },(err)=>{
      console.log("Greska pri ucitavanju mojih treninga", err)
    })
  }

  otkaziTrening(id: string){
    this.treningService.otkaziTrening(id).subscribe((odg)=>{
      this.ucitajMojeTreninge();
    },(err)=>{
      console.log("greska pri otkazivanju treninga", err)
    })
  }

  otkaziIzborTrenera(){
    this.izabraniTrener= new Trener();
    this.noviTrening=new Trening(); 
  }

  //---------------------Rezervacije-----------------------------------
  ucitajRezervacije(){
    this.rezervacijaService.dohvatiZaSportistu(this.ulogovan._id!).subscribe((odg)=>{
      this.mojeRezervacije=odg;
    }, (err)=>{
      console.log("Greska pri ucitavanju rezervacija", err);
    })
  }

  nazivTerena(rez:Rezervacija){
    if(typeof rez.objekat === 'string'){
      return ''
    }
    return rez.objekat.tereni.find(t=>t._id===rez.terenId)?.naziv||''
  }

  sortiraj(kolona: string){
    if(this.sortKolona===kolona){
      this.sortSmer=this.sortSmer*-1;
    }else{
      this.sortKolona=kolona;
      this.sortSmer=1
    }
    this.mojeRezervacije=[...this.mojeRezervacije].sort((a,b)=>{
      let vrednostA: any;
      let vrednostB: any;

      if(kolona==='vremeOd'){
        vrednostA=new Date(`${a.datum}T${a.vremeOd}:00`).getTime();
        vrednostB=new Date(`${b.datum}T${b.vremeOd}:00`).getTime();
      }else if(kolona==='nazivObjekta'){
        vrednostA=typeof a.objekat==='string' ? '' : a.objekat.naziv;
        vrednostB=typeof b.objekat==='string' ? '' : b.objekat.naziv;
      }else if(kolona==='grad'){
        vrednostA=typeof a.objekat==='string' ? '' : a.objekat.grad;
        vrednostB=typeof b.objekat==='string' ? '' : b.objekat.grad;
      }else if(kolona==='teren'){
        vrednostA=this.nazivTerena(a);
        vrednostB=this.nazivTerena(b);
      }else{
        vrednostA=(a as any)[kolona];
        vrednostB=(b as any)[kolona];
      }
      if(vrednostA<vrednostB) return -1 * this.sortSmer;
      if(vrednostA>vrednostB) return 1 * this.sortSmer;
      return 0;
    })
  }

  moguceOtkazati(rez: Rezervacija): boolean{
    if(rez.status==="otkazana" || rez.status==="odrzana"){
      return false;
    }
    let termin = new Date(`${rez.datum}T${rez.vremeOd}:00`);
    let sada=new Date();
    let razlikaSati=(termin.getTime()-sada.getTime())/(1000*60*60);
    return razlikaSati>=12;
  }

  otkaziRezervaciju(id?: string){
    if(!id){
      return
    }
    this.rezervacijaService.otkazi(id).subscribe((odg)=>{
      this.ucitajRezervacije();
      alert("Rezervacija je uspesno otkazana");
    },(err)=>{
      alert(err.error?.message || "Greska pri otkazivanju")
    })
  }

  //----------------Saigraci oglasi-------------------------------------
  ucitajOglase(){
    this.oglasService.dohvatiSveAktivneOglase().subscribe((odg)=>{
      this.sviOglasi=odg;
    })
  }

  objaviOglas(){
    if(!this.noviOglas.sport || !this.noviOglas.grad ||
      !this.noviOglas.datum || !this.noviOglas.vremeOd ||
      !this.noviOglas.vremeDo || this.noviOglas.brojIgraca<=0
    ){
      alert("Popunite ispravno sve podatke za oglas")
      return
    }
    this.oglasService.objaviOglas(this.ulogovan._id!, this.noviOglas.sport,
      this.noviOglas.grad, this.noviOglas.datum, this.noviOglas.vremeOd,
      this.noviOglas.vremeDo, this.noviOglas.brojIgraca
    ).subscribe((odg)=>{
      alert("Uspesno objavljen oglas")
      this.noviOglas=new Oglas();
      this.ucitajOglase();
    },(err)=>{
      console.log("Greska pri objavi oglasa", err)
      alert(err.error?.poruka || "Greska pri objavi oglasa")
    })
  }

  posaljiZahtev(oglasId?: string){
    if(!oglasId) return;
    this.oglasService.posaljiZahtevZaPridruzivanje(oglasId, this.ulogovan._id!).subscribe((odg)=>{
      alert("Zahtev uspesno poslat")
      this.ucitajOglase();
    }, (err)=>{
      alert(err.error?.poruka || "Greska pri slanju zahteva")
    })
  }

  zatvoriOglas(oglasId?: string){
    if(!oglasId) return;
    this.oglasService.zatvoriOglas(oglasId, this.ulogovan._id!).subscribe((odg)=>{
      alert("Oglas uspesno zatvoren")
      this.ucitajOglase();
    }, (err)=>{
      alert(err.error?.poruka || "Greska pri otkazivanju oglasa")
    })
  }

  odbijZahtev(sportistaId: string, oglasId?: string){
    if(!oglasId) return;
    this.oglasService.odbijZahtev(oglasId, sportistaId).subscribe((odg)=>{
      alert("Zahtev uspesno odbijen")
      this.ucitajOglase();
    }, (err)=>{
      alert(err.error?.poruka || "Greska pri odbijanju zahteva")
    })

  }
  
  odobriZahtev(sportistaId: string, oglasId?: string){
    if(!oglasId) return;
    this.oglasService.odobriZahtev(oglasId, sportistaId).subscribe((odg)=>{
      alert("Zahtev uspesno odobren")
      this.ucitajOglase();
    }, (err)=>{
      alert(err.error?.poruka || "Greska pri odobrenju zahteva")
    })
  }

  prijavljeniIgraci(oglas: Oglas): string {
    if(!oglas.prijavljeni || oglas.prijavljeni.length===0){
      return "Niko još uvek";
    }
    return oglas.prijavljeni
      .map(p => typeof p === "string" ? p : p.korisnickoIme)
      .join(", ");
}

  
  //----------------------Profil-----------------------------------------
  promeniSliku(event: any){
    let fajl=event.target.files[0];
    if(fajl){
      this.odabranaSlika=fajl;
    }
  }
  sacuvajIzmene(){
    let azuriraniSportovi=[...this.ulogovan.sportovi]
    if(this.noviSport.trim()!==''){
      if(!azuriraniSportovi.includes(this.noviSport.trim())){
        azuriraniSportovi.push(this.noviSport.trim())
      }
    }
    this.korisnikService.azurirajProfil(
      this.ulogovan.korisnickoIme,
      this.novoIme,
      this.novoPrezime,
      this.noviMejl,
      azuriraniSportovi,
      this.odabranaSlika
    ).subscribe((odg: Korisnik)=>{
      this.ulogovan=odg;
      this.novoIme=this.ulogovan.ime;
      this.novoPrezime=this.ulogovan.prezime;
      this.noviMejl=this.ulogovan.mejl;
      this.noviSport="";
      localStorage.setItem("ulogovan", JSON.stringify(this.ulogovan))
      this.odabranaSlika=null;
      alert("Uspesno azurirani podaci")
    })
  }

  putanjaSlike(): string {
    return `http://localhost:4000/slike/${this.ulogovan.profilnaSlika}`;
  }
  
  nazad(): void{
    this.router.navigate([''])
  }

  izlogujSe(): void {
    localStorage.clear();
    this.router.navigate(['']);
  }

  promeniTab(imeTaba: string){
    this.trenutniTab=imeTaba;
  }
}
