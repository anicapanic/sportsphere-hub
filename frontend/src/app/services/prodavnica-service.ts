import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Oprema } from '../models/oprema';
import { Porudzbina, Stavka } from '../models/porudzbina';

@Injectable({
  providedIn: 'root',
})
export class ProdavnicaService {
  private http = inject(HttpClient)

  dohvatiOpremu(sportFilter: string){
    const data={
      sportFilter: sportFilter
    }
    return this.http.post<Oprema[]>(`http://localhost:4000/prodavnica/dohvatiOpremuPo`,data)
  }

  posaljiPorudzbinu(sportista: string, datum: string, stavke: Stavka[],
    ukupnaCena: number
  ){
    const data={
      sportista:sportista,
      datum: datum,
      stavke: stavke,
      ukupnaCena: ukupnaCena
    }
    return this.http.post<any>(`http://localhost:4000/prodavnica/posaljiPorudzbinu`,data)
  }

  dohvatiMojePorudzbine(korisnik: string){
    const data={
      mojeKorisnickoIme: korisnik
    };
    return this.http.post<Porudzbina[]>(`http://localhost:4000/prodavnica/dohvatiMojePorudzbine`,data)
  }

  otkaziPorudzbinu(id: string){
    const data={
      id: id
    }
    return this.http.post<any>(`http://localhost:4000/prodavnica/otkaziPorudzbinu`,data)
  }

  //------------oprema i promocije
  dodajOpremu(naziv: string, sport: string, cena: number, zalihe: number, slika: File|null){
    const formData=new FormData();
    formData.append("naziv", naziv);
    formData.append("sport", sport);
    formData.append("cena", cena.toString());
    formData.append("zalihe", zalihe.toString());
    if(slika){
      formData.append("slikaOpreme", slika, slika.name);
    }
    return this.http.post<Oprema>(`http://localhost:4000/prodavnica/dodajOpremu`, formData)
  }

  azurirajOpremu(id: string, cena: number, zalihe: number){
    const data={ id: id, cena: cena, zalihe: zalihe }
    return this.http.post<Oprema>(`http://localhost:4000/prodavnica/azurirajOpremu`, data)
  }

  dohvatiSvePorudzbine(){
    return this.http.get<Porudzbina[]>(`http://localhost:4000/prodavnica/dohvatiSvePorudzbine`)
  }

  azurirajStatusPorudzbine(id: string, noviStatus: string){
    const data={ id: id, noviStatus: noviStatus }
    return this.http.post<Porudzbina>(`http://localhost:4000/prodavnica/azurirajStatusPorudzbine`, data)
  }


}
