import express from 'express'
import TrenerModel from '../models/trener';
import TreningModel from '../models/trening';

export class TreningController{
    dohvatiTrenerePo = (req: express.Request, res: express.Response) => {

    let objId = req.body.objId;
    let sport = req.body.sport;

    let query: any = {};

    if (objId) {
        query.objekat = objId;
    }

    if (sport) {
        query.sport = sport;
    }

    TrenerModel.find(query)
        .populate("objekat")
        .then((treneri) => {
            res.json(treneri);
        })
        .catch((err) => {
            console.log(err);
            res.status(500).json(err);
        });
}

    dohvatiSveTrenere= (req: express.Request, res: express.Response) => {
       TrenerModel.find().populate("objekat").then((treneri)=>{
        res.json(treneri)
       }).catch((err)=>{
        console.log("Error on dohvatiSveTrenere", err)
        res.status(500).json({message: "Greska pri dohvatanju svih trenera"})
       })
    }

    zakaziTrening= (req: express.Request, res: express.Response) => {
       let ulogovanKorisnikId=req.body.ulogovanKorisnikId;
       let idTrenera=req.body.idTrenera;
       let idObjekta=req.body.idObjekta;
       let noviTreningDatum=req.body.noviTreningDatum;
       let noviTreningVremeOd=req.body.noviTreningVremeOd;
       let noviTreningVremeDo=req.body.noviTreningVremeDo;
       let izabraniTrenerCenaPoSatu=req.body.izabraniTrenerCenaPoSatu;

       let NoviTrening=new TreningModel({
        sportista: ulogovanKorisnikId,
        trener: idTrenera,
        objekat: idObjekta,
        datum: noviTreningDatum,
        vremeOd: noviTreningVremeOd,
        vremeDo: noviTreningVremeDo,
        cena:izabraniTrenerCenaPoSatu,
        status: "zakazan"
       });

       NoviTrening.save().then((odg)=>{
        res.json(odg)
       }).catch((err)=>{
        console.log("Error on zakaziTrening", err)
        res.status(500).json({message: "Greska pri zakazivanju treninga"})
       })
    }

    dohvatiMojeTreninge= (req: express.Request, res: express.Response) => {
       let mojKorisnikId = req.body.ulogovanKorisnikId;
       TreningModel.find({sportista: mojKorisnikId}).populate("trener").populate("objekat").then((mojiTreninzi)=>{
        res.json(mojiTreninzi)
       }).catch((err)=>{
        console.log("Error on dohvatiMojeTreninge", err)
        res.status(500).json({message: "Greska pri dohvatanju mojih treninga"})
       })
    }

    otkaziMojTrening= (req: express.Request, res: express.Response) => {
       let id=req.body.idTreninga;
        TreningModel.findById(id).then((trening)=>{
        if(!trening){
            return res.status(404).json({message: "Trening nije pronadjena"})
        }
        let termin = new Date(`${trening.datum}T${trening.vremeOd}:00`);
        let sada=new Date();
        let proteklihMinuta=(sada.getTime()-termin.getTime())/(1000*60);
        if(proteklihMinuta<0 || proteklihMinuta>10){
            return res.status(400).json({message: "Isteklo je vise od 10min od pocetka termina"})
        }
        trening.status="otkazan";
        trening.save().then((az)=>{
            res.json(az);
        }).catch((err)=>{
        console.log("Error on  otkazi za trening save", err)
        res.status(500).json({message: "Greska pri otkazivanju treninga"})
        })
        }).catch((err)=>{
        console.log("Error on otkazi za trening findById", err)
        res.status(500).json({message: "Greska na serveru"})
        })
    }

    potvrdiMojTrening= (req: express.Request, res: express.Response) => {
       let id=req.body.idTreninga;
        TreningModel.findById(id).then((trening)=>{
        if(!trening){
            return res.status(404).json({message: "Trening nije pronadjena"})
        }
        let termin = new Date(`${trening.datum}T${trening.vremeOd}:00`);
        let sada=new Date();
        let proteklihMinuta=(sada.getTime()-termin.getTime())/(1000*60);
        if(proteklihMinuta<0 || proteklihMinuta>10){
            return res.status(400).json({message: "Isteklo je vise od 10min od pocetka termina"})
        }
        trening.status="odrzan";
        trening.save().then((az)=>{
            res.json(az);
        }).catch((err)=>{
        console.log("Error on  potvrdi za trening save", err)
        res.status(500).json({message: "Greska pri potvrdjivanju treninga"})
        })
        }).catch((err)=>{
        console.log("Error on potvrdi za trening findById", err)
        res.status(500).json({message: "Greska na serveru"})
        })
    }

    dohvatiTreningeObjekta= (req: express.Request, res: express.Response) => {
           let objekatId = req.body.objekatId;
           TreningModel.find({objekat: objekatId}).populate("trener").populate("objekat").then((rez)=>{
                res.json(rez)
           }).catch((err)=>{
            console.log("Error on dohvatiTreningeObjekta",err)
            res.status(500).json({message: "Greska pri ucitavanju treninga objekta"})
           })
       
        }

     
  
} 