export class Stavka{
    oprema: string=""
    cena: number=0
    kolicina: number=0
}

export class Porudzbina{
    _id?: string
    sportista: string=""
    datum: string=""
    stavke: Stavka[]=[]
    ukupnaCena: number=0
    status: string=""
}

