export class Teren{
    _id?: string
    naziv: string=""
    tip:string=""
    kapacitet: number=0
    opisOpreme: string=""
}


export class Objekat{
    _id?: string;
    naziv: string=""
    grad: string=""
    adresa: string=""
    maticniBroj: string = "";
    pib: string = "";
    opis: string = "";
    status:  "na čekanju" | "odobren" | "odbijen" = "na čekanju"
    lajkovi: number=0
    dislajkovi: number=0
    cenaPoSatu: number=0
    radnoVreme: string=""
    brojDozvoljenihNepojavljivanja: number = 0;
    sportovi: string[]=[]
    tereni: Teren[]=[]
    slike: string[]=[]
}



