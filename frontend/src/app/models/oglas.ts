import { Korisnik } from "./korisnik";

export class Zahtev{
    sportista: Korisnik | string=""
    status: string="na cekanju"
}

export class Oglas{
    _id?: string;
    autor: Korisnik | string=""
    sport: string=""
    grad: string=""
    datum: string=""
    vremeOd: string=""
    vremeDo: string=""
    brojIgraca: number=0
    status: string="aktivan"
    prijavljeni: (Korisnik | string)[]=[]
    zahtevi: Zahtev[]=[]
}