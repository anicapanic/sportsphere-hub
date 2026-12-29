import express from 'express'
import OpremaModel from '../models/oprema';
import PorudzbinaModel from '../models/porudzbina';

export class ProdavnicaController{
    
    dohvatiOpremuPo = (req: express.Request, res: express.Response) => {
        const filter = req.body.sportFilter;
        const query = filter ? { sport: filter } : {};
        OpremaModel.find(query).then((oprema)=>{
            res.json(oprema)
        }).catch((err)=>{
            console.log("Error on dohvatiOpremuPo", err)
            res.status(500).json({message: "Greska pri ucitavanju opreme za sport"})
        })
    }

    dohvatiMojePorudzbine= (req: express.Request, res: express.Response) => {
        let mojeKorisnickoIme=req.body.mojeKorisnickoIme;
        PorudzbinaModel.find({sportista: mojeKorisnickoIme}).populate('stavke.oprema').then((mojePorudzbine)=>{
            res.json(mojePorudzbine)
        }).catch((err)=>{
            console.log("Error on dohvatiMojePorudzbine", err);
            res.status(500).json({message:"Greska pri ucitavanju mojih porudzbina"})
        })
    }

    otkaziPorudzbinu= (req: express.Request, res: express.Response) => {
        let idPorudzbine=req.body.id;
        PorudzbinaModel.findById(idPorudzbine).then((porudzbina)=>{
            if(!porudzbina){
                return res.status(404).json({message:"Porudzbina nije pronadjena"})
            }
            if(porudzbina.status==='preuzeto' || porudzbina.status==='otkazano'){
                return res.status(400).json({message: "Porudzbina se ne moze otkazati"})
            }
            let nizUpita=porudzbina.stavke.map((trenutnaStavka)=>{
                return OpremaModel.updateOne(
                    {_id: trenutnaStavka.oprema},
                    {$inc: {zalihe: trenutnaStavka.kolicina}}
                );
            });
            Promise.all(nizUpita).then(()=>{
                porudzbina.status="otkazano";
                return porudzbina.save().then((azurirana)=>{
                    res.json(azurirana)
                })
            }).catch((err) => {
            console.log("Error inside Promise.all", err);
            res.status(500).json({ message: "Greska pri cuvanju podataka" });
            });
            
        }).catch((err)=>{
            console.log("Error on otkaziPorudzbinu", err);
            res.status(500).json({message: "Greska na serveru"})
        })

    }

    posaljiPorudzbinu= (req: express.Request, res: express.Response) => {
        let sportista=req.body.sportista;
        let datum=req.body.datum;
        let stavke=req.body.stavke;
        let ukupnaCena=req.body.ukupnaCena;
        
        if(!sportista || !datum || !stavke || stavke.length===0){
            return res.status(400).json({message:"Nedostaju podaci za porudzbinu"})
        }

        let nizProvera=stavke.map((trenutnaStavka:any)=>{
            return OpremaModel.findById(trenutnaStavka.oprema);
        });

        Promise.all(nizProvera).then((sveOpreme)=>{
            for(let i=0; i<sveOpreme.length; i++){
                let oprema=sveOpreme[i];
                let trenutnaStavka=stavke[i];
                if(!oprema || oprema.zalihe<trenutnaStavka.kolicina){
                    return res.status(400).json({message:"Nema dovoljno opreme na stanju"})
                }
            }
            let nizUpita=stavke.map((trenutnaStavka:any)=>{
                return OpremaModel.updateOne(
                    {_id: trenutnaStavka.oprema},
                    {$inc: {zalihe: -trenutnaStavka.kolicina}})
            })
            Promise.all(nizUpita).then(()=>{
                let novaPorudzbina=new PorudzbinaModel({
                    sportista: sportista,
                    datum: datum,
                    stavke: stavke,
                    ukupnaCena: ukupnaCena,
                    status: "naruceno"
                })
                novaPorudzbina.save().then((sacuvana)=>{
                    res.json(sacuvana)
                }).catch((err)=>{
                    console.log("Error on posaljiPorudzbinu save", err);
                    res.status(500).json({message: "Greska pri kreiranju porudzbin"})
                })
            }).catch((err)=>{
            console.log("Error on posaljiPorudzbinu umanjenje zaliha", err)
            res.status(500).json({message: "Greska pri azuriranju zaliha"})
            })
        }).catch((err)=>{
        console.log("Error on posaljiPorudzbinu provera zaliha", err)
        res.status(500).json({message: "Greska pri proveri zaliha"})
        })
    }

    dodajOpremu = (req: express.Request, res: express.Response) => {
        const requ = req as any;
        let naziv = req.body.naziv;
        let sport = req.body.sport;
        let cena = req.body.cena;
        let zalihe = req.body.zalihe;
        let slika = "";

        if(requ.file){
            slika = requ.file.filename;
        }

        if(!naziv || !sport || !cena || cena<=0 || zalihe===undefined || zalihe<0){
            return res.status(400).json({message: "Popunite sve podatke za opremu ispravno"});
        }

        let novaOprema = new OpremaModel({
            naziv: naziv,
            sport: sport,
            cena: cena,
            zalihe: zalihe,
            slika: slika
        });

        novaOprema.save().then((sacuvana)=>{
            res.json(sacuvana);
        }).catch((err)=>{
            console.log("Error on dodajOpremu", err);
            res.status(500).json({message: "Greska pri dodavanju opreme"});
        })
    }

    azurirajOpremu = (req: express.Request, res: express.Response) => {
        let id = req.body.id;
        let cena = req.body.cena;
        let zalihe = req.body.zalihe;

        if(cena===undefined || cena<=0 || zalihe===undefined || zalihe<0){
            return res.status(400).json({message: "Cena i zalihe moraju biti ispravno uneti"});
        }

        OpremaModel.findByIdAndUpdate(id, {
            cena: cena,
            zalihe: zalihe
        }, {new: true}).then((azurirana)=>{
            if(azurirana){
                res.json(azurirana);
            }else{
                res.status(404).json({message: "Oprema nije pronadjena"});
            }
        }).catch((err)=>{
            console.log("Error on azurirajOpremu", err);
            res.status(500).json({message: "Greska pri azuriranju opreme"});
        })
    }

    //---------------------- Obrada porudzbina (zaposleni) ----------------------

    dohvatiSvePorudzbine = (req: express.Request, res: express.Response) => {
        PorudzbinaModel.find().populate('stavke.oprema').then((porudzbine)=>{
            res.json(porudzbine);
        }).catch((err)=>{
            console.log("Error on dohvatiSvePorudzbine", err);
            res.status(500).json({message: "Greska pri ucitavanju porudzbina"});
        })
    }

    azurirajStatusPorudzbine = (req: express.Request, res: express.Response) => {
        let id = req.body.id;
        let noviStatus = req.body.noviStatus;

        let dozvoljeni = ["prihvaceno", "preuzeto", "otkazano"];
        if(!dozvoljeni.includes(noviStatus)){
            return res.status(400).json({message: "Nedozvoljen status"});
        }

        PorudzbinaModel.findById(id).then((porudzbina)=>{
            if(!porudzbina){
                return res.status(404).json({message: "Porudzbina nije pronadjena"});
            }
            if(porudzbina.status==='preuzeto' || porudzbina.status==='otkazano'){
                return res.status(400).json({message: "Porudzbina je vec zavrsena, status se ne moze menjati"});
            }

            if(noviStatus==='otkazano'){
                let nizUpita = porudzbina.stavke.map((trenutnaStavka)=>{
                    return OpremaModel.updateOne(
                        {_id: trenutnaStavka.oprema},
                        {$inc: {zalihe: trenutnaStavka.kolicina}}
                    );
                });
                Promise.all(nizUpita).then(()=>{
                    porudzbina.status = "otkazano";
                    porudzbina.save().then((azurirana)=>{
                        res.json(azurirana);
                    })
                }).catch((err)=>{
                    console.log("Error on azurirajStatusPorudzbine otkazivanje", err);
                    res.status(500).json({message: "Greska pri vracanju zaliha"});
                })
            }else{
                porudzbina.status = noviStatus;
                porudzbina.save().then((azurirana)=>{
                    res.json(azurirana);
                }).catch((err)=>{
                    console.log("Error on azurirajStatusPorudzbine save", err);
                    res.status(500).json({message: "Greska pri azuriranju statusa"});
                })
            }
        }).catch((err)=>{
            console.log("Error on azurirajStatusPorudzbine findById", err);
            res.status(500).json({message: "Greska na serveru"});
        })
    }


    
}