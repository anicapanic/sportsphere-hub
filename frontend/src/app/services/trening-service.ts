import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Objekat } from '../models/objekat';
import { Trener } from '../models/trener';
import { Trening } from '../models/trening';

@Injectable({
  providedIn: 'root',
})
export class TreningService {
  private http = inject(HttpClient)

  dohvatiTrenerePo(objId: string, sport: string){
    const data={
      objId: objId,
      sport: sport
    }
    return this.http.post<Trener[]>(`http://localhost:4000/treneri/dohvatiTrenerePo`,data)
  }

  dohvatiSveTrenere(){
    return this.http.get<Trener[]>(`http://localhost:4000/treneri/dohvatiSveTrenere`)
  }

  zakaziTrening(
    ulogovanKorisnikId: string,
    idTrenera: string,
    idObjekta: string,
    noviTreningDatum: string,
    noviTreningVremeOd: string,
    noviTreningVremeDo: string,
    izabraniTrenerCenaPoSatu: number
  ){
    const data={
      ulogovanKorisnikId: ulogovanKorisnikId,
      idTrenera: idTrenera,
      idObjekta: idObjekta,
      noviTreningDatum: noviTreningDatum,
      noviTreningVremeOd: noviTreningVremeOd,
      noviTreningVremeDo: noviTreningVremeDo,
      izabraniTrenerCenaPoSatu: izabraniTrenerCenaPoSatu
    };
    return this.http.post<Trening>(`http://localhost:4000/treneri/zakaziTrening`,data)
  }

  dohvatiMojeTreninge(ulogovanKorisnikId: string){
    const data={
      ulogovanKorisnikId: ulogovanKorisnikId
    }
    return this.http.post<Trening[]>(`http://localhost:4000/treninzi/dohvatiMojeTreninge`,data)
  }

  otkaziTrening(idT: string){
    const data={
      idTreninga: idT
    };
    return this.http.post<Trening>(`http://localhost:4000/treninzi/otkaziMojTrening`,data)
  }

  potvrdiTrening(idT: string){
    const data={ 
      idTreninga: idT
    };
    return this.http.post<Trening>(`http://localhost:4000/treninzi/potvrdiMojTrening`,data)
  }

  dohvatiTreningeObjekta(objekatId: string){
    const data={
          objekatId: objekatId
        }
        return this.http.post<Trening[]>(`http://localhost:4000/treninzi/dohvatiTreningeObjekta`,data)
  }
}
