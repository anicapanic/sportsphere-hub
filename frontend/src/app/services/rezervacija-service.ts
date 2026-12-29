import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Korisnik } from '../models/korisnik';
import { Rezervacija } from '../models/rezervacija';

@Injectable({
  providedIn: 'root',
})
export class RezervacijaService {
  private http = inject(HttpClient)

  dohvatiZaSportistu(korisnikId: string){
    const data={
      korisnikId: korisnikId
    }
    return this.http.post<Rezervacija[]>(`http://localhost:4000/rezervacije/dohvatiZaSportistu`, data)
  }

  otkazi(idR: string){
    const data={
      id: idR
    }
    return this.http.post<Rezervacija>(`http://localhost:4000/rezervacije/otkaziRezervaciju`, data)
  }

  dohvatiZauzeteZaTeren(terenId: string, datumOd: string, datumDo: string){
    const data={
      terenId: terenId,
      datumOd: datumOd,
      datumDo: datumDo
    }
    return this.http.post<Rezervacija[]>(`http://localhost:4000/rezervacije/dohvatiZauzeteZaTeren`, data)
  }

  kreirajRezervaciju(sportistaId: string, objekatId: string, terenId: string, sport: string,
    datum: string, vremeOd: string, vremeDo: string
  ){
    const data={
      sportistaId: sportistaId, objekatId: objekatId, terenId: terenId, sport: sport,
      datum: datum, vremeOd: vremeOd, vremeDo: vremeDo
    };
    return this.http.post<Rezervacija>(`http://localhost:4000/rezervacije/kreirajRezervaciju`, data)
  }

  dohvatiRezervacijeObjekta(objekatId: string){
    const data={
      objekatId: objekatId
    }
    return this.http.post<Rezervacija[]>(`http://localhost:4000/rezervacije/dohvatiRezervacijeObjekta`,data)
  }

  potvrdiRezervaciju(id: string){
    const data={
      idRezervacije: id
    }
    return this.http.post<any>(`http://localhost:4000/rezervacije/potvrdi`,data)
  }

  otkaziRezervaciju(id: string){
    const data={
      idRezervacije: id
    }
    return this.http.post<any>(`http://localhost:4000/rezervacije/otkazi`,data)
  }
}
