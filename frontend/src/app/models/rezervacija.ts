import { Korisnik } from "./korisnik"
import { Objekat } from "./objekat"

export class Rezervacija{
    _id?: string
    sportista: Korisnik | string=""
    objekat: Objekat | string=""
    terenId: string=""
    sport: string=""
    datum: string=""
    vremeOd: string=""
    vremeDo: string=""
    status: string="na cekanju"
}