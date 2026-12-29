import { Objekat } from "./objekat"

export class Trener{
    _id: string|null=null
    ime: string=""
    prezime: string=""
    objekat: Objekat | string=""
    sport: string=""
    specijalizacija: string=""
    prosecnaOcena: number=0
    cenaPoSatu:  number=0
}