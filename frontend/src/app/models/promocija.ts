export class Promocija{
    _id?: string
    naziv: string=""
    objekat: string=""
    sport: string=""
    tipPopusta: "procenat" | "fiksni" = "procenat"
    vrednostPopusta: number=0
    periodOd: string=""
    periodDo: string=""
}