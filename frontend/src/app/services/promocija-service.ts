import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Promocija } from '../models/promocija';

@Injectable({
  providedIn: 'root',
})
export class PromocijaService {
  private http = inject(HttpClient) 

  dohvatiPromocijeObjekta(objekatId: string){
    const data={ objekatId: objekatId }
    return this.http.post<Promocija[]>(`http://localhost:4000/promocije/dohvatiPromocijeObjekta`, data)
  }

  dodajPromociju(naziv: string, objekatId: string, sport: string, tipPopusta: string,
    vrednostPopusta: number, periodOd: string, periodDo: string
  ){
    const data={
      naziv: naziv, objekatId: objekatId, sport: sport, tipPopusta: tipPopusta,
      vrednostPopusta: vrednostPopusta, periodOd: periodOd, periodDo: periodDo
    }
    return this.http.post<Promocija>(`http://localhost:4000/promocije/dodajPromociju`, data)
  }

  azurirajPromociju(id: string, naziv: string, sport: string, tipPopusta: string,
    vrednostPopusta: number, periodOd: string, periodDo: string
  ){
    const data={
      id: id, naziv: naziv, sport: sport, tipPopusta: tipPopusta,
      vrednostPopusta: vrednostPopusta, periodOd: periodOd, periodDo: periodDo
    }
    return this.http.post<Promocija>(`http://localhost:4000/promocije/azurirajPromociju`, data)
  }
}
