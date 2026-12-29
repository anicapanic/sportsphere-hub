import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Korisnik } from '../models/korisnik';

@Injectable({
  providedIn: 'root',
})
export class KorisnikService {
  private http = inject(HttpClient)

  prijava(k: string, l: string, a: boolean){
    const data={
      korisnickoIme: k,
      lozinka: l,
      isAdminRuta: a
    };
    return this.http.post<any>("http://localhost:4000/korisnici/prijava", data)
  }

  zatraziReset(pod: string){
    const data={
      unetPodatak: pod
    }
    return this.http.post<any>("http://localhost:4000/korisnici/zatraziReset", data)
  }

  potvrdiReset(token: string, novaLozinka: string){
    const data={
      token: token,
      novaLozinka: novaLozinka
    };
    return this.http.post<any>("http://localhost:4000/korisnici/potvrdiReset", data)
  }

  registracija(regIme: string, regPrezime: string, 
      regKorisnickoIme: string, regLozinka: string, regMejl: string, 
      regTelefon: string, regTip: string, izabraniSportovi: string[], 
      fajlSlika: File | null, nazivObjekta: string, grad: string, adresaSedista: string,
      maticniBroj: string, pib: string){
        const formData = new FormData();
        formData.append("tip", regTip);
        formData.append("ime", regIme);
        formData.append("prezime", regPrezime);
        formData.append("korisnickoIme", regKorisnickoIme);
        formData.append("lozinka", regLozinka);
        formData.append("mejl", regMejl);
        formData.append("telefon", regTelefon);
        formData.append("maticniBroj", maticniBroj);
        if(regTip==="sportista"){
          formData.append("sportovi", JSON.stringify(izabraniSportovi));
        }
        if(regTip==="zaposleni"){
          formData.append("nazivObjekta", nazivObjekta);
          formData.append("grad", grad);
          formData.append("adresaSedista", adresaSedista);
          formData.append("pib", pib);
        }
        
        if(fajlSlika){
          formData.append("profilnaSlika", fajlSlika, fajlSlika.name);
        }

        return this.http.post<any>(`http://localhost:4000/korisnici/registracija`, formData)
  }

  proveriKorisnickoIme(kor: string){
    const data={
      korisnickoIme: kor
    };
    return this.http.post<boolean>(`http://localhost:4000/korisnici/proveriKorisnickoIme`, data)
  }

  azurirajProfil(korisnickoIme: string, ime: string, prezime: string,
    mejl: string, sportovi: string[], fajlSlika: File | null
  ){
    const formData=new FormData();
    formData.append("korisnickoIme", korisnickoIme);
    formData.append("ime", ime);
    formData.append("prezime", prezime);
    formData.append("mejl", mejl);
    formData.append("sportovi", JSON.stringify(sportovi));
    if(fajlSlika){
      formData.append("profilnaSlika", fajlSlika, fajlSlika.name);
    }
    return this.http.post<Korisnik>("http://localhost:4000/korisnici/azurirajProfil", formData)

  }

  dohvatiSveKorisnike(){
    return this.http.get<Korisnik[]>(`http://localhost:4000/admin/dohvatiSveKorisnike`)
  }

  izmeniKorisnika(korisnickoIme: string, ime: string, prezime:string, mejl: string,
    telefon:string, sportovi:string[]
  ){
    const data={
      korisnickoIme: korisnickoIme,
      ime: ime,
      prezime: prezime,
      mejl: mejl,
      telefon: telefon,
      sportovi: sportovi
    }
    return this.http.post<any>("http://localhost:4000/admin/izmeniKorisnika", data)
  }

  obrisiKorisnika(korisnickoIme: string){
    const data={
      korisnickoIme: korisnickoIme
    }
    return this.http.post<any>("http://localhost:4000/admin/obrisiKorisnika", data)
  }

  odobriZahtev(korisnickoIme: string){
    const data={
      korisnickoIme: korisnickoIme
    }
    return this.http.post<any>("http://localhost:4000/admin/odobriZahtev", data)
  }

  odbijZahtev(korisnickoIme: string){
    const data={
      korisnickoIme: korisnickoIme
    }
    return this.http.post<any>("http://localhost:4000/admin/odbijZahtev", data)
  }

  dohvatiZahteveZaRegistraciju(){
    return this.http.get<Korisnik[]>(`http://localhost:4000/admin/dohvatiSveZahteve`)
  }

}
