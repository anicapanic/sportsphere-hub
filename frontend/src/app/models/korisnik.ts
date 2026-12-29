import { Objekat } from "./objekat"

export class Korisnik{
    _id?: string
    korisnickoIme: string=""
    lozinka: string=""
    mejl: string=""
    ime: string=""
    prezime: string=""
    maticniBroj: string=""
    tip:  "admin" | "sportista" | "zaposleni"  = "sportista"
    telefon: string=""
    sportovi: string[]=[]
    profilnaSlika: string=""
    status:  "odobren" | "na cekanju" | "odbijen" = "na cekanju"
    objekti: Objekat[] | string []=[]
}