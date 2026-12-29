import { Component, inject } from '@angular/core';
import { Korisnik } from '../models/korisnik';
import { KorisnikService } from '../services/korisnik-service';
import { ObjekatService } from '../services/objekat-service';
import { RezervacijaService } from '../services/rezervacija-service';
import { OglasService } from '../services/oglas-service';
import { TreningService } from '../services/trening-service';
import { Router } from '@angular/router';
import { ProdavnicaService } from '../services/prodavnica-service';
import { Objekat, Teren } from '../models/objekat';
import { FormsModule } from '@angular/forms';
import { Rezervacija } from '../models/rezervacija';
import { Trening } from '../models/trening';
import { Trener } from '../models/trener';
import { PromocijaService } from '../services/promocija-service';
import { Promocija } from '../models/promocija';
import { Oprema } from '../models/oprema';
import { Porudzbina } from '../models/porudzbina';
import { IzvestajService } from '../services/izvestaj-service';

@Component({
  selector: 'app-zaposleni-component',
  imports: [FormsModule],
  templateUrl: './zaposleni-component.html',
  styleUrl: './zaposleni-component.css',
})
export class ZaposleniComponent {
  private korisnikService = inject(KorisnikService);
  private objekatService = inject(ObjekatService);
  private rezervacijaService = inject(RezervacijaService);
  private oglasService = inject(OglasService);
  private treningService = inject(TreningService);
  private router = inject(Router);
  private prodavnicaService = inject(ProdavnicaService);
  private promocijaService = inject(PromocijaService);
  private izvestajService = inject(IzvestajService);

  trenutniTab: string=""
  ulogovan: Korisnik=new Korisnik()
  objekat: Objekat=new Objekat();
  novoIme: string=""
  novoPrezime: string=""
  noviMejl: string=""
  odabranaSlika: File | null = null;
  sviSportovi: string[]=['Kosarka', 'Fudbal', 'Odbojka', 'Tenis', 'Atletika', 'Plivanje', 'Rukomet', 'Ragbi', 'Boks']
  isNew: boolean=false;
  isForMe: boolean=false;
  nazivNoviObjekat: string=""
  gradNoviObjekat: string=""
  adresaNoviObjekat: string=""
  pibNoviObjekat: number=0;
  opisNoviObjekat: string=""
  cenaNoviObjekat: number=0
  radnoVremeNoviObjekat: string=""
  radnoVremeNoviObjekatOd: string=""
  radnoVremeNoviObjekatDo: string=""
  brojDozvoljenihNepojavljivanjaNoviObjekat: number=0
  sportoviNoviObjekat: string[]=[]
  tereni: Teren[]=[]
  noviTeren: Teren=new Teren()
  slikaObjektaFajl: File|null=null

  //--------tab za azuriranje vec postojeceg objekta--------------
  mojiObjekti: Objekat[]=[]
  izabraniObjekatZaAzuriranje: Objekat|null=null
  noviTerenAzuriranje: Teren=new Teren()
  novaSlikaAzuriranje: File|null=null

  //---------tab za kalendar-----------------------------
  mojObjekatZaKalendar: Objekat|null=null
  prikazTipKalendar: 'rezervacije'|'treninzi'='rezervacije'
  kalendarTerenId: string=""
  kalendarTrenerId: string=""
  treneriZaKalendar: Trener[]=[]
  kalendarPocetakNedelje: Date=this.pocetakNedelje(new Date());
  rezervacijeKalendar: Rezervacija[]=[]
  treninziKalendar: Trening[]=[]

  //------------tab za promocije i opremu-------------------------
  objekatZaPromocije: Objekat|null=null
  promocijeObjekta: Promocija[]=[]
  novaPromocijaNaziv: string=""
  novaPromocijaSport: string=""
  novaPromocijaTip: "procenat"|"fiksni"="procenat"
  novaPromocijaVrednost: number=0;
  novaPromocijaPeriodOd: string=""
  novaPromocijaPeriodDo: string=""
  izabranaPromocijaZaIzmenu: Promocija|null=null

  katalogOpreme: Oprema[]=[]
  novaOpremaNaziv: string=""
  novaOpremaSport: string=""
  novaOpremaCena: number=0
  novaOpremaZalihe: number=0
  novaOpremaSlika: File|null=null

  svePorudzbine: Porudzbina[]=[]

  //------------tab za izvestaje-------------------
  izvestajObjekatId: string=""
  izvestajMesec: string=""


  ngOnInit(): void{
    let korisnikObj=localStorage.getItem("ulogovan");
    if(korisnikObj){
      this.ulogovan=JSON.parse(korisnikObj);
      this.ucitajMojeObjekte();
      this.novoIme = this.ulogovan.ime;
     this.novoPrezime = this.ulogovan.prezime;
      this.noviMejl = this.ulogovan.mejl;
      this.ucitajCeoKatalogOpreme();
      this.ucitajSvePorudzbine();
    }else{
      this.router.navigate([''])
    }
  }

  //--------------------Izvestaji----------------------------
  preuzmiPopunjenostTerena(){
    if(!this.izvestajObjekatId || !this.izvestajMesec){
      alert("Izaberite objekat i mesec");
      return;
    }
    this.izvestajService.preuzmiIzvestajPopunjenosti(this.izvestajObjekatId, this.izvestajMesec).subscribe((odg)=>{
      let objekat=this.mojiObjekti.find(o=>o._id===this.izvestajObjekatId);
      let nazivFajla=`popunjenost-${objekat?.naziv || 'objekat'}-${this.izvestajMesec}.pdf`;
      this.preuzmiFajl(odg, nazivFajla);
    },(err)=>{
      alert("Greska pri generisanju izvestaja o popunjenosti terena");
    })
  }

  preuzmiPrometOpreme(){
    if(!this.izvestajMesec){
      alert("Izaberite mesec");
      return;
    }
    this.izvestajService.preuzmiIzvestajPrometaOpreme(this.izvestajMesec).subscribe((odg)=>{
      let nazivFajla=`promet-opreme-${this.izvestajMesec}.pdf`;
      this.preuzmiFajl(odg, nazivFajla);
    },(err)=>{
      alert("Greska pri generisanju izvestaja o prometu opreme");
    })
  }

  preuzmiFajl(blob: Blob, nazivFajla: string){
    let url=window.URL.createObjectURL(blob);
    let a=document.createElement('a');
    a.href=url;
    a.download=nazivFajla;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  //------------za json-----------------
  tereniIzJson: Teren[] = [];
  jsonUcitan: boolean = false;

ucitajObjekatIzJson(event: any){
    let fajl = event.target.files?.[0];
    if(!fajl) return;

    if(fajl.type !== 'application/json' && !fajl.name.endsWith('.json')){
      alert("Molimo izaberite fajl u JSON formatu");
      event.target.value = "";
      return;
    }

    let citac = new FileReader();
    citac.onload = () => {
      try{
        let podaci = JSON.parse(citac.result as string);

        if(!podaci.naziv || !podaci.grad || !podaci.adresa || !podaci.pib ||
           !podaci.opis || !podaci.cenaPoSatu || !podaci.radnoVremeOd || !podaci.radnoVremeDo ||
           !podaci.brojDozvoljenihNepojavljivanja  || !Array.isArray(podaci.sportovi) || podaci.sportovi.length===0 ||
           !Array.isArray(podaci.tereni) || podaci.tereni.length===0
        ){
          alert("JSON fajl ne sadrzi sve potrebne podatke o objektu");
          event.target.value = "";
          return;
        }

        for(let t of podaci.tereni){
          if(!t.naziv || !t.tip || !t.kapacitet || t.kapacitet<=0){
            alert("Svaki teren u JSON fajlu mora imati naziv, tip i kapacitet veci od 0");
            event.target.value = "";
            return;
          }
          if(t.opisOpreme && t.opisOpreme.length>300){
            alert(`Opis opreme za teren "${t.naziv}" prelazi 300 karaktera`);
            event.target.value = "";
            return;
          }
        }

        let naziviTerena = podaci.tereni.map((t: any)=>t.naziv.trim().toLowerCase());
        if(new Set(naziviTerena).size !== naziviTerena.length){
          alert("Nazivi terena u JSON fajlu moraju biti jedinstveni");
          event.target.value = "";
          return;
        }

        this.nazivNoviObjekat = podaci.naziv;
        this.gradNoviObjekat = podaci.grad;
        this.adresaNoviObjekat = podaci.adresa;
        this.pibNoviObjekat = podaci.pib;
        this.opisNoviObjekat = podaci.opis;
        this.cenaNoviObjekat = podaci.cenaPoSatu;
        this.radnoVremeNoviObjekatOd = podaci.radnoVremeOd;
        this.radnoVremeNoviObjekatDo = podaci.radnoVremeDo;
        this.brojDozvoljenihNepojavljivanjaNoviObjekat = podaci.brojDozvoljenihNepojavljivanja ;
        this.sportoviNoviObjekat = podaci.sportovi;
        this.tereniIzJson = podaci.tereni.map((t: any)=>({
          naziv: t.naziv, tip: t.tip, kapacitet: t.kapacitet, opisOpreme: t.opisOpreme || ""
        }));
        this.noviTeren = new Teren();
        this.jsonUcitan = true;

        
      }catch(err){
        alert("Fajl nije validan JSON");
        event.target.value = "";
      }
    };
    citac.readAsText(fajl);
  }



  
  //-------------Oprema i promocije-----------------
  izaberiObjekatZaPromocije(id: string){
    this.objekatZaPromocije=this.mojiObjekti.find(o=>o._id===id)||null;
    if(this.objekatZaPromocije){
      this.ucitajPromocijeObjekta();
    }
  }

  ucitajPromocijeObjekta(){
    if(!this.objekatZaPromocije) return
    this.promocijaService.dohvatiPromocijeObjekta(this.objekatZaPromocije._id!).subscribe((odg)=>{
      this.promocijeObjekta=odg
    },(err)=>{
      console.log("Greska pri ucitavanju promocija")
    })
  }

  dodajPromociju(){
    if(!this.objekatZaPromocije) return;
    if(!this.novaPromocijaNaziv || !this.novaPromocijaSport || !this.novaPromocijaVrednost ||
      !this.novaPromocijaPeriodOd || !this.novaPromocijaPeriodDo
    ){
      alert("Popunite sve podatke za promociju");
      return;
    }
    this.promocijaService.dodajPromociju(
      this.novaPromocijaNaziv, this.objekatZaPromocije._id!, this.novaPromocijaSport,
      this.novaPromocijaTip, this.novaPromocijaVrednost, this.novaPromocijaPeriodOd, this.novaPromocijaPeriodDo
    ).subscribe((odg)=>{
      alert("Promocija uspesno kreirana");
      this.novaPromocijaNaziv="";
      this.novaPromocijaSport="";
      this.novaPromocijaVrednost=0;
      this.novaPromocijaPeriodOd="";
      this.novaPromocijaPeriodDo="";
      this.ucitajPromocijeObjekta();
    },(err)=>{
      alert(err.error?.message || "Greska pri kreiranju promocije")
    })
  }

  izaberiPromocijuZaIzmenu(p: Promocija){
    this.izabranaPromocijaZaIzmenu={...p};
  }

  sacuvajIzmenuPromocije(){
    if(!this.izabranaPromocijaZaIzmenu) return;
    let p=this.izabranaPromocijaZaIzmenu;
    this.promocijaService.azurirajPromociju(
      p._id!, p.naziv, p.sport, p.tipPopusta, p.vrednostPopusta, p.periodOd, p.periodDo
    ).subscribe((odg)=>{
      alert("Promocija uspesno azurirana");
      this.izabranaPromocijaZaIzmenu=null;
      this.ucitajPromocijeObjekta();
    },(err)=>{
      alert(err.error?.message || "Greska pri azuriranju promocije")
    })
  }

  //--------------------Oprema----------------------------
  ucitajCeoKatalogOpreme(){
    this.prodavnicaService.dohvatiOpremu("").subscribe((odg)=>{
      this.katalogOpreme=odg;
    },(err)=>{
      console.log("Greska pri ucitavanju opreme", err)
    })
  }

  slikaZaNovuOpremu(event: any){
    if(event.target.files && event.target.files.length>0){
      this.novaOpremaSlika=event.target.files[0];
    }
  }

  dodajOpremu(){
    if(!this.novaOpremaNaziv || !this.novaOpremaSport || this.novaOpremaCena<=0 || this.novaOpremaZalihe<0){
      alert("Popunite sve podatke za opremu ispravno");
      return;
    }
    this.prodavnicaService.dodajOpremu(
      this.novaOpremaNaziv, this.novaOpremaSport, this.novaOpremaCena, this.novaOpremaZalihe, this.novaOpremaSlika
    ).subscribe((odg)=>{
      alert("Oprema uspesno dodata");
      this.novaOpremaNaziv="";
      this.novaOpremaSport="";
      this.novaOpremaCena=0;
      this.novaOpremaZalihe=0;
      this.novaOpremaSlika=null;
      this.ucitajCeoKatalogOpreme();
    },(err)=>{
      alert(err.error?.message || "Greska pri dodavanju opreme")
    })
  }

  azurirajOpremu(oprema: Oprema){
    this.prodavnicaService.azurirajOpremu(oprema._id!, oprema.cena, oprema.zalihe).subscribe((odg)=>{
      alert("Oprema uspesno azurirana");
      this.ucitajCeoKatalogOpreme();
    },(err)=>{
      alert(err.error?.message || "Greska pri azuriranju opreme")
    })
  }

  //--------------------Porudzbine----------------------------
  ucitajSvePorudzbine(){
    this.prodavnicaService.dohvatiSvePorudzbine().subscribe((odg)=>{
      this.svePorudzbine=odg;
    },(err)=>{
      console.log("Greska pri ucitavanju porudzbina", err)
    })
  }

  nazivStavkeIzPorudzbine(stavka: any): string{
    return typeof stavka.oprema==='string' ? '' : stavka.oprema.naziv;
  }

  azurirajStatusPorudzbine(id: string, noviStatus: string){
    this.prodavnicaService.azurirajStatusPorudzbine(id, noviStatus).subscribe((odg)=>{
      this.ucitajSvePorudzbine();
    },(err)=>{
      alert(err.error?.message || "Greska pri azuriranju statusa porudzbine")
    })
  }

  //--------Kalendar--------------------------
  pocetakNedelje(datum: Date){
    let d=new Date(datum);
    let dan=d.getDay();
    let pomeraj=dan===0? -6: 1-dan;
    d.setDate(d.getDate()+pomeraj);
    d.setHours(0,0,0,0);
    return d;
  }
  formatDatum(datum: Date){
    return datum.toISOString().split('T')[0];
  }

  get kalendarDani(){
    let dani=['PON','UTO','SRE','CET','PET','SUB','NED']
    let rezultat=[];
    for(let i=0; i<7; i++){
      let d=new Date(this.kalendarPocetakNedelje);
      d.setDate(d.getDate()+i);
      rezultat.push({naziv:dani[i], datum: this.formatDatum(d)})
    }
    return rezultat;
  }

  get kalendarSati(): number[]{
    if(!this.mojObjekatZaKalendar || !this.mojObjekatZaKalendar.radnoVreme){
      return []
    }
    let delovi=this.mojObjekatZaKalendar.radnoVreme.split('-')
    if(delovi.length!==2) return [];
    let odVreme=parseInt(delovi[0].split(':')[0]);
    let doVreme=parseInt(delovi[1].split(':')[0]);
    let sati=[];
    for(let s=odVreme; s<doVreme; s++){
      sati.push(s);
    }
    return sati;
  }

  izaberiObjekatZaKalendar(id: string){
    this.mojObjekatZaKalendar=this.mojiObjekti.find(o=>o._id===id) || null;
    if(this.mojObjekatZaKalendar){
      this.kalendarTerenId=this.mojObjekatZaKalendar.tereni.length>0
        ? this.mojObjekatZaKalendar.tereni[0]._id!
        : "";
      this.ucitajRezervacijeKalendar();
      this.ucitajTreningeKalendar();
      this.ucitajTrenereKalendar();
    }
  }

  promeniPrikazTipKalendar(tip: 'rezervacije'|'treninzi'){
    this.prikazTipKalendar=tip;
    if(tip==='rezervacije' && this.mojObjekatZaKalendar){
      this.kalendarTerenId=this.mojObjekatZaKalendar.tereni.length>0
        ? this.mojObjekatZaKalendar.tereni[0]._id!
        : "";
    }
  }

  ucitajRezervacijeKalendar(){
    if(!this.mojObjekatZaKalendar) return;
    this.rezervacijaService.dohvatiRezervacijeObjekta(this.mojObjekatZaKalendar._id!).subscribe((odg)=>{
      this.rezervacijeKalendar=odg;
    },(err)=>{
      console.log("Greska pri ucitavanju rezervacija za kalendar", err)
    })
  }

  ucitajTreningeKalendar(){
    if(!this.mojObjekatZaKalendar) return;
    this.treningService.dohvatiTreningeObjekta(this.mojObjekatZaKalendar._id!).subscribe((odg)=>{
      this.treninziKalendar=odg;
    },(err)=>{
      console.log("Greska pri ucitavanju treninga za kalendar", err)
    })
  }

  ucitajTrenereKalendar(){
     if(!this.mojObjekatZaKalendar) return;
    this.treningService.dohvatiTrenerePo(this.mojObjekatZaKalendar._id!, "").subscribe((odg)=>{
      this.treneriZaKalendar=odg;
      this.kalendarTrenerId=this.treneriZaKalendar.length>0
        ? this.treneriZaKalendar[0]._id!
        : "";
    },(err)=>{
      console.log("Greska pri ucitavanju trenera za kalendar", err)
    })
  }

  trenerIdIzTreninga(t: Trening): string{
    return typeof t.trener==='string'? t.trener: t.trener._id!;
  }

  prethodnaNedelja(){
    let d=new Date(this.kalendarPocetakNedelje);
    d.setDate(d.getDate()-7);
    this.kalendarPocetakNedelje=d;
  }

  sledecaNedelja(){
    let d=new Date(this.kalendarPocetakNedelje);
    d.setDate(d.getDate()+7);
    this.kalendarPocetakNedelje=d;
  }

  krajNedelje(): Date{
    let d=new Date(this.kalendarPocetakNedelje);
    d.setDate(d.getDate()+6);
    return d;
  }

  sadrzajCelije(datum: string, sat: number): string{
    let vreme=(sat<10?'0':'')+sat+':00';
    if(this.prikazTipKalendar==='rezervacije'){
      let rez=this.rezervacijeKalendar.find(r=>r.terenId===this.kalendarTerenId && r.datum===datum &&
        r.vremeOd<=vreme && r.vremeDo>vreme && r.status!=='otkazana');
      return rez? 'Rezervacija ' + rez.vremeOd + '-' + rez.vremeDo : '';
    }else{
      let tren=this.treninziKalendar.find(t=>this.trenerIdIzTreninga(t)===this.kalendarTrenerId &&
        t.datum===datum && t.vremeOd<=vreme && t.vremeDo>vreme && t.status!=='otkazan');
      return tren? 'Trening ' + tren.vremeOd + '-' + tren.vremeDo : '';
    }
  }

  bojaCelije(datum: string, sat: number): string{
    let sadrzaj=this.sadrzajCelije(datum, sat);
    if(sadrzaj.startsWith('Trening')) return '#a1c9e6';
    if(sadrzaj.startsWith('Rezervacija')) return '#a8e6a1';
    return '#f5f5f5';
  }

  //--------Azuriranje izabranog objetka-------------------
  ucitajMojeObjekte(){
    this.mojiObjekti=[];
    for(let id of this.ulogovan.objekti){
      this.objekatService.dohvatiObjekat(id as string).subscribe((obj)=>{
        if(!this.mojiObjekti.some(o=>o._id===obj._id)){
          this.mojiObjekti.push(obj);
          console.log("stigao", obj._id);
          console.log(this.mojiObjekti);
        }
      })
    }
  }

  tereniZaPrikaz(obj: Objekat): Teren[] {
    return obj.tereni.filter(t => t.tip !== 'otvoreni' || t.kapacitet >= 4);
  }

  izaberiObjekatZaAzuriranje(obj: Objekat){
    this.izabraniObjekatZaAzuriranje=obj;
  }

  dodajTerenUAzuriranje(){
    if(!this.izabraniObjekatZaAzuriranje){
      return;
    }
    if(this.noviTerenAzuriranje.naziv.trim()===""){
      alert("Unesite naziv terena/hale/dvorane")
      return
    }
    if(this.noviTerenAzuriranje.kapacitet<=0){
      alert("Kapacitet mora biti veci od 0")
      return
    }
    if(this.noviTerenAzuriranje.opisOpreme &&
      this.noviTerenAzuriranje.opisOpreme.length>300
    ){
      alert("Opis opreme ne sme imati vise od 300 karaktera")
      return
    }
    let postojiVec=this.izabraniObjekatZaAzuriranje.tereni.some(
      t=>t.naziv.toLowerCase()===this.noviTerenAzuriranje.naziv.toLowerCase()
    );
    if(postojiVec){
      alert("Teren sa tim nazivom vec postoji");
      return;
    }
    
    
  }

  slikaZaAzuriranje(event: any){
    if(event.target.files && event.target.files.length>0){
      this.novaSlikaAzuriranje=event.target.files[0];
    }
  }

  sacuvajAzuriranje(){
    if(!this.izabraniObjekatZaAzuriranje){
      return;
    }
    if(this.noviTerenAzuriranje.naziv.trim()==="" &&!this.novaSlikaAzuriranje){
        alert("Niste dodali ni novi teren ni novu sliku.");
        return;
    }
    this.objekatService.azurirajObjekat(this.ulogovan.korisnickoIme, this.izabraniObjekatZaAzuriranje._id!, this.noviTerenAzuriranje, this.novaSlikaAzuriranje!).subscribe((odg)=>{
      if(odg){
        alert("Uspesno azuriran objekat")
        this.ucitajMojeObjekte();
        this.noviTerenAzuriranje=new Teren()
        this.novaSlikaAzuriranje = null;
        this.izabraniObjekatZaAzuriranje=null;
      }else{
        alert("Desila se greska prilikom azuriranja objekta.")
      }
    },(err)=>{
      alert(err.error?.message || "Greska")
    })
    
  }




  dodajNoviObjekat(){
    if(this.radnoVremeNoviObjekatOd >= this.radnoVremeNoviObjekatDo){
      alert("Pocetak radnog vremena mora biti pre kraja radnog vremena");
      return;
    }
    this.radnoVremeNoviObjekat = this.radnoVremeNoviObjekatOd + '-' + this.radnoVremeNoviObjekatDo;

    if(this.tereniIzJson.length > 0){
      this.tereni = [...this.tereniIzJson];
    }else{
      this.tereni = [];
      if(
        this.noviTeren.naziv.trim() &&
        this.noviTeren.tip.trim() &&
        this.noviTeren.kapacitet > 0 &&
        this.noviTeren.opisOpreme.trim()
      ){
        this.tereni.push({ ...this.noviTeren });
      }
    }

    if(this.nazivNoviObjekat==="" || this.gradNoviObjekat==="" ||
      this.adresaNoviObjekat==="" || this.pibNoviObjekat===0 ||
      this.opisNoviObjekat==="" || this.cenaNoviObjekat===0 || this.radnoVremeNoviObjekat==="" ||
      this.brojDozvoljenihNepojavljivanjaNoviObjekat===0 || this.sportoviNoviObjekat.length==0 ||
      this.tereni.length==0 || !this.slikaObjektaFajl
    ){
      alert("Niste uneli sve podatke neophodne za pravljenje objekta");
      return
    }

    const pibRegex=/^[1-9]\d{8}$/;
    if(!pibRegex.test(this.pibNoviObjekat.toString())){
      alert("PIB nije unet u ispravnom formatu (9 cifara, ne pocinje nulom).")
      return;
    }

    this.objekatService.postojiObjekat(this.pibNoviObjekat).subscribe((odg)=>{
      if(odg.message=="Postoji"){
        alert("Objekat vec postoji, predjite na deo za azuriranje");
        return;
      }else{
        this.objekatService.dodajNoviObjekat(this.nazivNoviObjekat, this.gradNoviObjekat, this.adresaNoviObjekat, this.pibNoviObjekat,
          this.opisNoviObjekat, this.cenaNoviObjekat, this.radnoVremeNoviObjekat, this.brojDozvoljenihNepojavljivanjaNoviObjekat, this.sportoviNoviObjekat,
          this.tereni, this.slikaObjektaFajl!, this.ulogovan.korisnickoIme, this.isForMe
        ).subscribe((odg2)=>{
          if(odg2.message=="Uspeh"){
            alert("Uspesno dodat objekat");
            this.tereniIzJson = [];
          }else{
            alert("Greska u dodavanju objekta. Pokusajte ponovo")
          }
        },(err)=>{
          alert(err.error?.message || "Greska pri dodavanju objekta")
        })
      }
    },(err)=>{
      console.log(err)
    })
  }

  slikaObjekta(event: any){
    if(event.target.files && event.target.files.length>0){
      this.slikaObjektaFajl=event.target.files[0]
    }
  }

  izabranObjekatZaPregled: Objekat|null=null;

  izaberiObjekatZaPregled(obj: Objekat){
    this.izabranObjekatZaPregled=obj;
    this.ucitajRezervacijeObjekta()
    this.ucitajTreningeObjekta();
  }

  //--------------------Rezervacije i treninzi------------------
  rezervacijeObjekta: Rezervacija[]=[]
  treninziObjekta: Trening[]=[]

  ucitajRezervacijeObjekta(){
    if(!this.izabranObjekatZaPregled){
      return;
    }
    this.rezervacijaService.dohvatiRezervacijeObjekta(this.izabranObjekatZaPregled._id!).subscribe((odg)=>{
      this.rezervacijeObjekta=odg
    },(err)=>{
      console.log("Greska pri ucitavanju rezervacija objekta", err)
    })
  }

  ucitajTreningeObjekta(){
    if(!this.izabranObjekatZaPregled){
      return;
    }
    this.treningService.dohvatiTreningeObjekta(this.izabranObjekatZaPregled._id!).subscribe((odg)=>{
      this.treninziObjekta=odg
    },(err)=>{
      console.log("Greska pri ucitavanju treninga objekta", err)
    })
  }
  
  imeSportisteRezervacija(r: Rezervacija): string{
    return typeof r.sportista==='string'?r.sportista: `${r.sportista.ime} ${r.sportista.prezime}`
  }

  imeSportisteTrening(t: Trening): string{
    return typeof t.sportista==='string'?t.sportista: `${t.sportista.ime} ${t.sportista.prezime}`
  }

  imeTrenera(t: Trening): string{
    return typeof t.trener==='string'? t.trener: `${t.trener.ime} ${t.trener.prezime}`
  }

  nazivTerena(id: string): string{
    if(!this.izabranObjekatZaPregled){
      return ""
    }
    return this.izabranObjekatZaPregled.tereni.find(t=>t._id===id)?.naziv || ''
  }

  moguceOznacitiDolazak(datum: string, vremeOd: string, status: string): boolean{
    if(status!=='na cekanju' && status!=='zakazan') return false;
    let pocetak=new Date(`${datum}T${vremeOd}:00`)
    let sada=new Date()
    let proteklihMinuta=(sada.getTime()-pocetak.getTime())/(1000*60);
    return proteklihMinuta>=0 && proteklihMinuta<=10
  }

  potvrdiRezervaciju(id: string){
    if(!id) return ;
    this.rezervacijaService.potvrdiRezervaciju(id).subscribe((odg)=>{
      this.ucitajRezervacijeObjekta()
    },(err)=>{
      alert(err.error?.message || "Greska pri potvrdjivanju rezervacije")
    })
  }

  otkaziRezervaciju(id: string){
    if(!id) return ;
    this.rezervacijaService.otkaziRezervaciju(id).subscribe((odg)=>{
      this.ucitajRezervacijeObjekta()
    },(err)=>{
      alert(err.error?.message || "Greska pri otkazivanju rezervacije")
    })
  }

  potvrdiTrening(id: string){
    if(!id) return;
    this.treningService.potvrdiTrening(id).subscribe(()=>{
      this.ucitajTreningeObjekta()
    },(err)=>{
      alert(err.error?.message || "Greska pri potvrdjivanju treninga")
    })
  }

  otkaziTrening(id: string){
    if(!id) return;
    this.treningService.otkaziTrening(id).subscribe(()=>{
      this.ucitajTreningeObjekta()
    },(err)=>{
      alert(err.error?.message || "Greska pri otkazivanju treninga")
    })
  }


  

  
  //----------------------Profil-----------------------------------------
  promeniSliku(event: any){
    let fajl=event.target.files[0];
    if(fajl){
      this.odabranaSlika=fajl;
    }
  }

  
  sacuvajIzmene(){
    this.korisnikService.azurirajProfil(
      this.ulogovan.korisnickoIme,
      this.novoIme,
      this.novoPrezime,
      this.noviMejl,
      [],
      this.odabranaSlika
    ).subscribe((odg: Korisnik)=>{
      this.ulogovan=odg;
      this.novoIme=this.ulogovan.ime;
      this.novoPrezime=this.ulogovan.prezime;
      this.noviMejl=this.ulogovan.mejl;
      localStorage.setItem("ulogovan", JSON.stringify(this.ulogovan))
      this.odabranaSlika=null;
      alert("Uspesno azurirani podaci")
    })
  }

  putanjaSlike(): string {
    return `http://localhost:4000/slike/${this.ulogovan.profilnaSlika}`;
  }
  
  nazad(): void{
    this.router.navigate(['/zaposleni'])
  }

  izlogujSe(): void {
    localStorage.clear();
    this.router.navigate(['']);
  }

  promeniTab(imeTaba: string){
    this.trenutniTab=imeTaba;
    if(imeTaba==='promocijeIOprema'){
      this.ucitajCeoKatalogOpreme();
        this.ucitajSvePorudzbine();

        if(!this.objekatZaPromocije && this.mojiObjekti.length){
            this.objekatZaPromocije=this.mojiObjekti[0];
            this.ucitajPromocijeObjekta();
        }
    }

    if(imeTaba==='interaktiviKalendar'){
      if(this.mojiObjekti.length>0){
        this.mojObjekatZaKalendar=this.mojiObjekti[0];

        this.kalendarTerenId =
          this.mojObjekatZaKalendar.tereni.length > 0
          ? this.mojObjekatZaKalendar.tereni[0]._id!
          : "";

        this.ucitajRezervacijeKalendar();
        this.ucitajTreningeKalendar();
        this.ucitajTrenereKalendar();
      }
    }
  }
}
