import express from 'express'
import RezervacijaModel from '../models/rezervacija';
import ObjekatModel from '../models/objekat';

export class ReservationController{
    dohvatiZaSportistu = (req: express.Request, res: express.Response) => {
       let korisnikId=req.body.korisnikId;
       RezervacijaModel.find({sportista: korisnikId}).populate("objekat").then((rez)=>{
        res.json(rez)
       }).catch((err)=>{
        console.log("Error on dohvatiZaSportistu find", err)
        res.status(500).json({message: "greska pri ucitavanju rezervacija"})
       })
   
    }

    otkaziRezervaciju = (req: express.Request, res: express.Response) => {
       let id=req.body.id;
       RezervacijaModel.findById(id).then((rez)=>{
        if(!rez){
            return res.status(404).json({message: "Rezervacija nije pronadjena"})
        }
         let termin = new Date(`${rez.datum}T${rez.vremeOd}:00`);
        let sada=new Date();
        let razlikaSati=(termin.getTime()-sada.getTime())/(1000*60*60);
        if(razlikaSati<12){
            return res.status(400).json({message: "Otkazivanje nije dozvoljeno, manje od 12h"})
        }
        rez.status="otkazana";
        rez.save().then((az)=>{
            res.json(az);
        }).catch((err)=>{
        console.log("Error on  otkaziRezervaciju save", err)
        res.status(500).json({message: "greska pri otkazivanju rezervacija"})
       })
       }).catch((err)=>{
        console.log("Error on otkaziRezervaciju findById", err)
        res.status(500).json({message: "greska na serveru"})
       })
   
    }

    dohvatiZauzeteZaTeren= (req: express.Request, res: express.Response) => {
       let terenId = req.body.terenId;
       let datumOd = req.body.datumOd;
       let datumDo = req.body.datumDo;

       RezervacijaModel.find({
        terenId: terenId,
        datum: {$gte: datumOd, $lte: datumDo},
        status:{$ne: "otkazana"}
       }).then((rezervacije)=>{
        res.json(rezervacije);
       }).catch((err)=>{
        console.log("Error on dohvatiZauzeteZaTeren", err);
        res.status(500).json({message: "Greska pri dohvatanju zauzetih termina"})
       })
   
    }

    kreirajRezervaciju= (req: express.Request, res: express.Response) => {
       let sportistaId = req.body.sportistaId;
       let objekatId = req.body.objekatId;
       let terenId = req.body.terenId;
       let sport = req.body.sport;
       let datum = req.body.datum;
       let vremeOd = req.body.vremeOd;
       let vremeDo = req.body.vremeDo;

       if(!sportistaId || !objekatId || !terenId || !sport ||
        !datum || !vremeOd || !vremeDo
        ){
            return res.status(400).json({message: "Fale podaci za rezervaciju"})
        }
         if(!/^\d{2}:00$/.test(vremeOd) || !/^\d{2}:00$/.test(vremeDo)){
            return res.status(400).json({message: "Rezervacije mogu poceti i zavrsiti se samo na pun sat"});
        }
        let satOd=parseInt(vremeOd.split(':')[0]);
        let satDo=parseInt(vremeDo.split(':')[0])
        if(satDo-satOd<1){
            return res.status(400).json({message: "Minimalno trajanje rezervacije je sat vremena"})
        }
        let pocetakTermina=new Date(`${datum}T${vremeOd}:00`)
        if(pocetakTermina.getTime()<new Date().getTime()){
            return res.status(400).json({message:"Ne mozete rezervisati termin u proslosti"})
        }
        ObjekatModel.findById(objekatId).then((objekat)=>{
            if(!objekat){
                return res.status(404).json({message: "Objekat nije pornadjen"})
            }
            let delovi = objekat.radnoVreme ? objekat.radnoVreme.split('-') : [];
            let radnoOd = delovi.length===2 ? parseInt(delovi[0].split(':')[0]) : NaN;
            let radnoDo = delovi.length===2 ? parseInt(delovi[1].split(':')[0]) : NaN;
            if(isNaN(radnoOd) || isNaN(radnoDo)){
                return res.status(400).json({message: "Objekat nema ispravno definisano radno vreme"})
            }
            if(satOd < radnoOd || satDo > radnoDo){
                return res.status(400).json({message: `Objekat radi od ${delovi[0]} do ${delovi[1]}, izaberite termin u tom opsegu`})
            }
             RezervacijaModel.find({
            terenId: terenId,
            datum: datum,
            status: {$ne: "otkazana"},
            $and:[{vremeOd: {$lt: vremeDo}}, {vremeDo: {$gt: vremeOd}}]
        }).then((preklapanje)=>{
            if(preklapanje.length>0){
                return res.status(400).json({message: "Termin je vec zauzet"})
            }
            let novaRezervacija=new RezervacijaModel({
                sportista: sportistaId,
                objekat: objekatId,
                terenId: terenId,
                sport: sport,
                datum: datum,
                vremeOd: vremeOd,
                vremeDo: vremeDo,
                status: "na cekanju"
            });
            novaRezervacija.save().then((sacuvana)=>{
                res.json(sacuvana);
            }).catch((err)=>{
                console.log("Error on kreirajRezervaciju save",err)
                res.status(500).json({message: "Greska pri kreiranju rezervacije"})
            })
            
        })
        }).catch((err)=>{
            console.log("Error on kreirajRezervaciju provera preklapanja",err)
            res.status(500).json({message: "Greska na serveru"})
        })



       
   
    }
    
    dohvatiRezervacijeObjekta= (req: express.Request, res: express.Response) => {
       let objekatId = req.body.objekatId;
       RezervacijaModel.find({objekat: objekatId}).populate("sportista").populate("objekat").then((rez)=>{
            res.json(rez)
       }).catch((err)=>{
        console.log("Error on dohvatiRezervacijeObjekta",err)
        res.status(500).json({message: "Greska pri ucitavanju rezervacija objekta"})
       })
   
    }


    potvrdi = (req: express.Request, res: express.Response) => {
       let id=req.body.idRezervacije;
       RezervacijaModel.findById(id).then((rez)=>{
        if(!rez){
            return res.status(404).json({message: "Rezervacija nije pronadjena"})
        }
        let termin = new Date(`${rez.datum}T${rez.vremeOd}:00`);
        let sada=new Date();
        let proteklihMinuta=(sada.getTime()-termin.getTime())/(1000*60);
        if(proteklihMinuta<0 || proteklihMinuta>10){
            return res.status(400).json({message: "Isteklo je vise od 10min od pocetka termina"})
        }
        rez.status="odrzana";
        rez.save().then((az)=>{
            res.json(az);
        }).catch((err)=>{
        console.log("Error on  potvrdi za rezervaciju save", err)
        res.status(500).json({message: "greska pri potvrdjivanju rezervacije"})
       })
       }).catch((err)=>{
        console.log("Error on potvrdi za rezervaciju findById", err)
        res.status(500).json({message: "Greska na serveru"})
       })
    }

    otkazi = (req: express.Request, res: express.Response) => {
       let id=req.body.idRezervacije;
       RezervacijaModel.findById(id).then((rez)=>{
        if(!rez){
            return res.status(404).json({message: "Rezervacija nije pronadjena"})
        }
        let termin = new Date(`${rez.datum}T${rez.vremeOd}:00`);
        let sada=new Date();
        let proteklihMinuta=(sada.getTime()-termin.getTime())/(1000*60);
        if(proteklihMinuta<0 || proteklihMinuta>10){
            return res.status(400).json({message: "Isteklo je vise od 10min od pocetka termina"})
        }
        rez.status="otkazana";
        rez.save().then((az)=>{
            res.json(az);
        }).catch((err)=>{
        console.log("Error on  otkazi za rezervaciju save", err)
        res.status(500).json({message: "Greska pri otkazivanju rezervacije"})
       })
       }).catch((err)=>{
        console.log("Error on otkazi za rezervaciju findById", err)
        res.status(500).json({message: "Greska na serveru"})
       })
    }
  
}