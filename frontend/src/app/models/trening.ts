import { Korisnik } from "./korisnik"
import { Objekat } from "./objekat"
import { Trener } from "./trener"

export class Trening{
    _id: string | null = null
    sportista: Korisnik | string = ""
    trener: Trener | string=""
    objekat: Objekat | string=""
    datum: string=""
    vremeOd: string=""
    vremeDo: string=""
    status: string=""
    cena: number=0
}