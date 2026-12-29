import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Oglas } from '../models/oglas';

@Injectable({
  providedIn: 'root',
})
export class OglasService {
  private http = inject(HttpClient)

  dohvatiSveAktivneOglase(){
    return this.http.get<Oglas[]>(`http://localhost:4000/oglasi/dohvatiAktivne`)
  }

  posaljiZahtevZaPridruzivanje(oglasId: string, sportistaId: string){
    const data={
      oglasId: oglasId,
      sportistaId: sportistaId
    }
    return this.http.post<any>(`http://localhost:4000/oglasi/posaljiZahtevZaPridruzivanje`,data)
  }

  objaviOglas(autorId: string, sport: string, grad: string, datum: string,
    vremeOd: string, vremeDo: string, brojIgraca: number
  ){
    const data={
      autorId: autorId,
      sport: sport,
      grad: grad,
      datum: datum,
      vremeOd: vremeOd,
      vremeDo: vremeDo,
      brojIgraca: brojIgraca
    }
    return this.http.post<any>(`http://localhost:4000/oglasi/objaviOglas`,data)
  } 

  zatvoriOglas(oglasId: string, autorId: string){
    const data={
      oglasId: oglasId,
      autorId: autorId
    }
    return this.http.post<any>(`http://localhost:4000/oglasi/zatvoriOglas`,data)
  }

  odbijZahtev(oglasId: string, sportistaId: string){
    const data={
      oglasId: oglasId,
      sportistaId: sportistaId
    }
    return this.http.post<any>(`http://localhost:4000/oglasi/odbijZahtev`,data)
  }

  odobriZahtev(oglasId: string, sportistaId: string){
    const data={
      oglasId: oglasId,
      sportistaId: sportistaId
    }
    return this.http.post<any>(`http://localhost:4000/oglasi/odobriZahtev`,data)
  }
}
