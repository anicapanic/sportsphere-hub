import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { KorisnikService } from '../services/korisnik-service';
import { ObjekatService } from '../services/objekat-service';

@Component({
  selector: 'app-login-component',
  imports: [RouterLink, FormsModule],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  //Ruter i servis-------------------
  private korisnikService = inject(KorisnikService)
  private objekatService=inject(ObjekatService)
  private router = inject(Router);

  //Za login-----------------------
  korisnickoIme: string=""
  lozinka: string=""
  isAdminRuta: boolean=false;
  porukaGreske: string=""

  //Za registraciju------------------
  regTip: string="sportista"
  regIme: string=""
  regPrezime: string=""
  regKorisnickoIme: string=""
  regLozinka: string=""
  regMejl: string=""
  regTelefon: string=""
  sportovi: string[]=['Kosarka', 'Fudbal', 'Odbojka', 'Tenis', 'Atletika', 'Plivanje', 'Rukomet', 'Ragbi', 'Boks']
  izabraniSportovi: string[]=[]
  fajlSlika: File | null=null;
  generisaniAvatarUrl: string=""
  regPorukaGreske: string=""
  regPorukaUspeha: string=""
  //dodatno za zaposlenog
  regNazivObjekta: string=""
  regGrad: string=""
  regAdresaSedista: string=""
  regMaticniBroj: string=""
  regPib: string=""

  //Za info i pretragu objekata
  ukupanBrojObjekata: number=0;
  top3Objekti: any[]=[]
  aktivniGradovi: string[]=[]
  filterNazivObjekta: string=""
  filterGradovi: string[]=[]
  filterSport: string=""
  filterTeren: string=""
  prikaziTabelu: boolean=false;
  rezultatiPretrage: any[]=[]

  //Inicijalizacija stranice-----------------------------
  ngOnInit(): void{
    this.isAdminRuta=this.router.url.includes('adminSkrivenaRuta');
    if(!this.isAdminRuta){
      this.ucitajOsnovneInfo();
    }
  }

  //Ucitavanje osnovnih informacija kod neregistrovanog korisnika
  ucitajOsnovneInfo(){
    this.objekatService.dohvatiOsnovneInfo().subscribe(
      (odg)=>{
      this.ukupanBrojObjekata=odg.ukupanBrojObjekata;
      this.top3Objekti=odg.top3Objekti;
      this.aktivniGradovi=odg.aktivniGradovi;
    },(err)=>{
      console.log("Greska pri ucitavanju osnovnih info", err)
    }
  );
  }

  pretraziObjekte(){
    this.objekatService.pretraziObjekte(this.filterNazivObjekta, this.filterGradovi,
      this.filterSport, this.filterTeren
    ).subscribe((odg)=>{
      this.rezultatiPretrage=odg;
      this.prikaziTabelu=true;
    },(err)=>{
      console.log("Greska pri pretrazi objekata", err)
    })
  }

  pogledajDetalje(id: string){
    this.router.navigate(['/objekat',id]);
  }
  

  //Loginovanje-------------------------------------------------
  prijavaKorisnika(): void{
    if(this.korisnickoIme.trim()==="" || this.lozinka.trim()===""){
      this.porukaGreske="Niste uneli sve podatke!"
      return;
    }
    this.porukaGreske="";
    this.korisnikService.prijava(this.korisnickoIme, this.lozinka, this.isAdminRuta).subscribe((odg)=>{
      if(odg){
        localStorage.setItem("token", odg.token);
        localStorage.setItem("tip", odg.korisnik.tip);
        localStorage.setItem("korisnickoIme", odg.korisnik.korisnickoIme);
        localStorage.setItem("ulogovan", JSON.stringify(odg.korisnik));

        if(odg.korisnik.tip==="admin"){
          this.router.navigate(['/admin'])
        }else if(odg.korisnik.tip==="sportista"){
          this.router.navigate(['/sportista'])
        }else if(odg.korisnik.tip==="zaposleni"){
          this.router.navigate(['/zaposleni'])
        }
      }else{
        this.porukaGreske="Niste uneli ispravne podatke!"
      }
    },(err) => {
        console.log("Greška pri prijavi:", err);
        this.porukaGreske = err.error?.message || "Niste uneli ispravne podatke!";
      })
  }

  //Za sliku--------------------------------------------------------
  selektovanFajl(event: any){
    this.regPorukaGreske=""
    if(event.target.files && event.target.files.length>0){
      this.fajlSlika=event.target.files[0]
    }
  }

  //Registracija novog korisnika-------------------------------
  registrujSe(){
    this.regPorukaGreske=""
    this.regPorukaUspeha=""
    if(this.regIme=="" || this.regPrezime=="" || this.regKorisnickoIme==""
      || this.regMejl=="" || this.regLozinka=="" || this.regTelefon=="" || this.regMaticniBroj==""
    ){
      this.regPorukaGreske="Niste popunili sva polja!"
      return;
    }
    //provera da je lozinka u pravom formatu
    if(this.regLozinka.length<8 || this.regLozinka.length>12){
      this.regPorukaGreske="Lozinka mora imati 8-12 karaktera."
      return;
    }
    const lozinkaRegex=/^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>\-])[a-zA-Z].*$/;
    if(!lozinkaRegex.test(this.regLozinka)){
      this.regPorukaGreske="Lozinka mora početi slovom, sadržati bar jedno veliko slovo, jedan broj i jedan specijalni karakter!";
      return;
      }

    //provera da je izabrano max 5 sportova
    if(this.regTip==="sportista"){
      if(this.izabraniSportovi.length>5){
        this.regPorukaGreske="Izabrali ste vise od 5 sportova. Pokusajte ponovo."
        return;
      }
    }

    //provera za zaposlenog
    if(this.regTip==="zaposleni"){
      if(this.regNazivObjekta=="" || this.regGrad=="" || this.regAdresaSedista=="" || this.regMaticniBroj=="" ||
        this.regPib==""
      ){
        this.regPorukaGreske="Niste popunili sva polja za sportski objekat. Pokusajte ponovo."
        return;
      }
      const maticniRegex=/^\d{8}$/;
      if(!maticniRegex.test(this.regMaticniBroj)){
        this.regPorukaGreske="Maticni broj nije unet u ispravnom formatu. Pokusajte ponovo";
        return;
      }
      const pibRegex=/^[1-9]\d{8}$/;
      if(!pibRegex.test(this.regPib)){
        this.regPorukaGreske="PIB nije unet u ispravnom formatu. Pokusajte ponovo";
        return;
      }
    }

    //ako je sve okej, registrujemo se
    this.korisnikService.registracija(this.regIme, this.regPrezime, 
      this.regKorisnickoIme, this.regLozinka, this.regMejl, this.regTelefon, 
      this.regTip, this.izabraniSportovi, this.fajlSlika,this.regNazivObjekta, this.regGrad, this.regAdresaSedista, this.regMaticniBroj,
      this.regPib
    ).subscribe((odg)=>{
      if(odg){
        this.regPorukaUspeha="Zahtev za registraciju uspesno poslat."
        this.regIme="";
        this.regPrezime=""
        this.regKorisnickoIme=""
        this.regLozinka=""
        this.regMejl=""
        this.regTelefon=""
        this.regTip=""
        this.izabraniSportovi=[]
        this.fajlSlika=null
        this.regNazivObjekta=""
        this.regAdresaSedista=""
        this.regMaticniBroj=""
        this.regPib=""

      }else{
        this.porukaGreske="Greska pri slanju zahteva na server"
      }
    },(err)=>{
      this.regPorukaGreske=err.error?.message || "Greska pri registraciji";
    })
  }
  proveriKorisnickoIme(){
    if(this.regKorisnickoIme==""){
      return;
    }

    this.korisnikService.proveriKorisnickoIme(this.regKorisnickoIme).subscribe((odg: any)=>{
      if(odg){
        if(odg.postoji===true){
          this.regPorukaGreske="Korisnicko ime je vec zauzeto"
        }else{
          this.regPorukaGreske=""
        }
      }else{
        alert("Neka greska sa becka")
      }
    })
  }


  sacuvajKaoProfilnuSliku(){
    if(!this.generisaniAvatarUrl){
      return;
    }
    const img=new Image();
    img.onload=()=>{
      const canvas=document.createElement('canvas');
      canvas.width=200
      canvas.height=200;
      const ctx=canvas.getContext('2d');
      if(ctx){
        ctx.drawImage(img, 0, 0, 200, 200);
      }
      canvas.toBlob((blob)=>{
        if(blob){
          this.fajlSlika=new File([blob],`${this.regKorisnickoIme}_avatar.png`)
          this.regPorukaUspeha="Avatar je uspesno sacuvan"
          this.generisaniAvatarUrl=""
        }
      }, 'image/png')
    }
    img.src=this.generisaniAvatarUrl;
  }
}
