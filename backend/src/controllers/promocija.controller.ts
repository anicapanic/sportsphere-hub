import express from 'express'
import OpremaModel from '../models/oprema';
import PromocijaModel from '../models/promocija';

export class PromocijaController{
    dohvatiPromocijeObjekta = (req: express.Request, res: express.Response) => {
        let objekatId = req.body.objekatId;
        PromocijaModel.find({objekat: objekatId}).then((promocije)=>{
            res.json(promocije);
        }).catch((err)=>{
            console.log("Error on dohvatiPromocijeObjekta", err);
            res.status(500).json({message: "Greska pri ucitavanju promocija"});
        })
    }

    dodajPromociju = (req: express.Request, res: express.Response) => {
        let naziv = req.body.naziv;
        let objekatId = req.body.objekatId;
        let sport = req.body.sport;
        let tipPopusta = req.body.tipPopusta;
        let vrednostPopusta = req.body.vrednostPopusta;
        let periodOd = req.body.periodOd;
        let periodDo = req.body.periodDo;

        if(!naziv || !objekatId || !sport || !tipPopusta || !vrednostPopusta ||
            !periodOd || !periodDo
        ){
            return res.status(400).json({message: "Popunite sve podatke za promociju"});
        }
        if(tipPopusta!=='procenat' && tipPopusta!=='fiksni'){
            return res.status(400).json({message: "Tip popusta mora biti procenat ili fiksni"});
        }
        if(vrednostPopusta<=0){
            return res.status(400).json({message: "Vrednost popusta mora biti veca od 0"});
        }
        if(tipPopusta==='procenat' && vrednostPopusta>100){
            return res.status(400).json({message: "Procenat popusta ne moze biti veci od 100"});
        }
        if(periodOd>=periodDo){
            return res.status(400).json({message: "Datum pocetka mora biti pre datuma zavrsetka"});
        }

        let novaPromocija = new PromocijaModel({
            naziv: naziv,
            objekat: objekatId,
            sport: sport,
            tipPopusta: tipPopusta,
            vrednostPopusta: vrednostPopusta,
            periodOd: periodOd,
            periodDo: periodDo
        });

        novaPromocija.save().then((sacuvana)=>{
            res.json(sacuvana);
        }).catch((err)=>{
            console.log("Error on dodajPromociju", err);
            res.status(500).json({message: "Greska pri kreiranju promocije"});
        })
    }

    azurirajPromociju = (req: express.Request, res: express.Response) => {
        let id = req.body.id;
        let naziv = req.body.naziv;
        let sport = req.body.sport;
        let tipPopusta = req.body.tipPopusta;
        let vrednostPopusta = req.body.vrednostPopusta;
        let periodOd = req.body.periodOd;
        let periodDo = req.body.periodDo;

        if(!naziv || !sport || !tipPopusta || !vrednostPopusta || !periodOd || !periodDo){
            return res.status(400).json({message: "Popunite sve podatke za promociju"});
        }
        if(tipPopusta!=='procenat' && tipPopusta!=='fiksni'){
            return res.status(400).json({message: "Tip popusta mora biti procenat ili fiksni"});
        }
        if(vrednostPopusta<=0){
            return res.status(400).json({message: "Vrednost popusta mora biti veca od 0"});
        }
        if(tipPopusta==='procenat' && vrednostPopusta>100){
            return res.status(400).json({message: "Procenat popusta ne moze biti veci od 100"});
        }
        if(periodOd>=periodDo){
            return res.status(400).json({message: "Datum pocetka mora biti pre datuma zavrsetka"});
        }

        PromocijaModel.findByIdAndUpdate(id, {
            naziv: naziv,
            sport: sport,
            tipPopusta: tipPopusta,
            vrednostPopusta: vrednostPopusta,
            periodOd: periodOd,
            periodDo: periodDo
        }, {new: true}).then((azurirana)=>{
            if(azurirana){
                res.json(azurirana);
            }else{
                res.status(404).json({message: "Promocija nije pronadjena"});
            }
        }).catch((err)=>{
            console.log("Error on azurirajPromociju", err);
            res.status(500).json({message: "Greska pri azuriranju promocije"});
        })
    }
}