import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Objekat, Teren } from '../models/objekat';

@Injectable({
  providedIn: 'root',
})
export class ObjekatService {
  private http = inject(HttpClient)

  pretraziObjekte(filterNazivObjekta: string, filterGradovi: string[],
      filterSport: string, filterTeren: string, samoSlobodniDanas: boolean=false
  ){
    const data={
      naziv: filterNazivObjekta,
      gradovi: filterGradovi,
      sport: filterSport,
      tipTerena: filterTeren,
      samoSlobodniDanas: samoSlobodniDanas
    }
    return this.http.post<any>(`http://localhost:4000/objekti/pretraga`, data)
  }

  dohvatiAktivneGradove(){
    return this.http.get<string[]>(`http://localhost:4000/objekti/dohvatiAktivneGradove`)
  }

  dohvatiObjekte(){
    return this.http.get<Objekat[]>(`http://localhost:4000/objekti/dohvatiSveObjekte`)
  }

  dohvatiOsnovneInfo(){
    return this.http.get<any>(`http://localhost:4000/objekti/osnovneInfo`)
  }

  dohvatiObjekat(id: string){
    const data={
      id: id
    }
    return this.http.post<Objekat>(`http://localhost:4000/objekti/dohvatiObjekat`, data)
  }

  dohvatiZahteveZaObjekte(){
    return this.http.get<Objekat[]>(`http://localhost:4000/objekti/dohvatiZahteve`);
  }

  odobriObjekat(obj: string){
    const data={
      id: obj
    }
    return this.http.post<Objekat>(`http://localhost:4000/objekti/odobriObjekat`, data)
  }

   odbijObjekat(obj: string){
    const data={
      id: obj
    }
    return this.http.post<Objekat>(`http://localhost:4000/objekti/odbijObjekat`, data)
    }
  postojiObjekat(pib: number){
    const data={
      pib: pib
    };
    return this.http.post<any>(`http://localhost:4000/objekti/postojiObjekat`, data)
  }

  dodajNoviObjekat(nazivNoviObjekat: string, gradNoviObjekat: string, adresaNoviObjekat: string, pibNoviObjekat: number,
          opisNoviObjekat: string, cenaNoviObjekat: number, radnoVremeNoviObjekat: string, brojNepojavljivanjaNoviObjekat: number, 
          sportoviNoviObjekat: string[], tereni: Teren[], slikaObjekta: File, korIme: string, isForMe: boolean){
        const formData = new FormData();
          formData.append("sportovi", JSON.stringify(sportoviNoviObjekat));
          formData.append("nazivObjekta", nazivNoviObjekat);
          formData.append("grad", gradNoviObjekat);
          formData.append("adresaSedista", adresaNoviObjekat);
          formData.append("pib", pibNoviObjekat.toString());
          formData.append("cenaRezervacije", cenaNoviObjekat.toString());
          formData.append("radnoVreme", radnoVremeNoviObjekat);
          formData.append("maxBrojNepojavljivanja", brojNepojavljivanjaNoviObjekat.toString());
          formData.append("tereni", JSON.stringify(tereni));
          formData.append("korisnickoIme", korIme);
          formData.append("opis", opisNoviObjekat);
          formData.append("isForMe", JSON.stringify(isForMe));
          if(slikaObjekta){
            formData.append("slikaObjekta", slikaObjekta, slikaObjekta.name);
          }

        return this.http.post<any>(`http://localhost:4000/objekti/dodajNovi`, formData)
  }

  azurirajObjekat(korisnickoIme: string, idObj: string, noviTeren: Teren, novaSlika: File|null){
    const formdata=new FormData()
    formdata.append("korisnickoIme", korisnickoIme);
    formdata.append("id", idObj);
    if(noviTeren.naziv.trim()!==""){
      formdata.append("teren", JSON.stringify(noviTeren))
    }
    if(novaSlika){
      formdata.append("slika", novaSlika, novaSlika.name)
    }
    
    return this.http.post<any>(`http://localhost:4000/objekti/azurirajObjekat`, formdata)
  }


}
