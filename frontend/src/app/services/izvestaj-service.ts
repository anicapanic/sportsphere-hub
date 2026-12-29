import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class IzvestajService {
  private http = inject(HttpClient)

  preuzmiIzvestajPopunjenosti(objekatId: string, mesec: string){
    const data={
      objekatId: objekatId,
      mesec: mesec
    }
    return this.http.post(`http://localhost:4000/izvestaji/popunjenostTerena`, data, {responseType: 'blob'})
  }

  preuzmiIzvestajPrometaOpreme(mesec: string){
    const data={
      mesec: mesec
    }
    return this.http.post(`http://localhost:4000/izvestaji/prometOpreme`, data, {responseType: 'blob'})
  }
}
