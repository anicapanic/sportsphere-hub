import express from 'express'
import OglasModel from '../models/oglas';

export class OglasController{

    dohvatiAktivne = (req: express.Request, res: express.Response) => {
          OglasModel.find({status:"aktivan"})
          .populate("autor").populate("prijavljeni")
          .populate("zahtevi.sportista")
          .then((oglasi)=>{
            res.json(oglasi)
          }).catch((err)=>{
            console.log("Error on dohvatiAktivne",err);
            res.status(500).json({message:"Greska pri dohvatanju oglasa"})
          })
       
    }

    posaljiZahtevZaPridruzivanje = (req: express.Request, res: express.Response) => {
          let oglasId=req.body.oglasId;
          let sportistaId=req.body.sportistaId;
          OglasModel.findOne({_id: oglasId,
            $or: [{prijavljeni: sportistaId},{"zahtevi.sportista":sportistaId}]
          }).then((postoji)=>{
            if(postoji){
                return res.status(400).json({message: "Vec ste poslali zahtev"})
            }
            OglasModel.findByIdAndUpdate(oglasId, {
                $push: {
                    zahtevi: {
                        sportista: sportistaId, status: "na cekanju"
                    }
                }
            },{new: true}).then((oglas)=>{
                res.json(oglas)
            }).catch((err)=>{
                console.log("Error on posaljiZahtev", err)
                res.status(500).json({message: "Greska pri slanju zahteva"})
            })
            }).catch((err)=>{
                console.log("Error findBy posaljiZahtev", err)
                res.status(500).json({message: "Greska na serveru"})
            })
    }

    objaviOglas= (req: express.Request, res: express.Response) => {
        let autorId=req.body.autorId;
        let sport=req.body.sport;
        let grad=req.body.grad;
        let datum=req.body.datum;
        let vremeOd=req.body.vremeOd;
        let vremeDo=req.body.vremeDo;
        let brojIgraca=req.body.brojIgraca;

        let noviOglas = new OglasModel({
            autor: autorId,
            sport: sport,
            grad: grad,
            datum: datum,
            vremeOd: vremeOd,
            vremeDo: vremeDo,
            brojIgraca: brojIgraca,
            status: "aktivan",
            prijavljeni: [],
            zahtevi: []
        });
       noviOglas.save().then((oglas)=>{
        return OglasModel.findById(oglas._id).populate("autor").populate("prijavljeni")
        .populate("zahtevi.sportista")
       }).then((oglas)=>{
        res.json(oglas);
       }).catch((err)=>{
        console.log("Erron on objaviOglas", err);
        res.status(500).json({message: "Greska pri objavljivanju oglasa"})
       })
    }

    zatvoriOglas = (req: express.Request, res: express.Response) => {
          let oglasId=req.body.oglasId;
          let autorId=req.body.autorId;
         OglasModel.findByIdAndUpdate({
            _id: oglasId,
            autor: autorId
         },{$set: {status: "zatvoren"}},{new:true}).then((oglas)=>{
            if(oglas){
                res.json(oglas);
            }else{
                res.status(404).json({message: "Oglas nije pronadjen"})
            }
         }).catch((err)=>{
            console.log("Error on zatvoriOglas", err)
            res.status(500).json({message: "Greska pri zatvaranju oglasa"})
         })
       
    }

    odbijZahtev = (req: express.Request, res: express.Response) => {
        let oglasId=req.body.oglasId;
        let sportistaId=req.body.sportistaId;

        OglasModel.findByIdAndUpdate(oglasId, {$pull: {
            zahtevi: {sportista: sportistaId}
        }},{new: true}).then((oglas)=>{
            if(oglas){
                res.json(oglas);
            }else{
                res.status(404).json({message: "Oglas nije pronadjen"})
            }
        }).catch((err)=>{
            console.log("Error on odbijZahtev", err)
            res.status(500).json({message: "Greska pri odbijanju oglasa"})
         })
       
    }

    odobriZahtev = (req: express.Request, res: express.Response) => {
        let oglasId=req.body.oglasId;
        let sportistaId=req.body.sportistaId;

        OglasModel.findByIdAndUpdate(oglasId, 
            {
                $pull: {zahtevi: {sportista: sportistaId}},
                $push: {prijavljeni: sportistaId},
                $inc: {brojIgraca: -1}
            },
            {new: true}).then((oglas)=>{
                if(!oglas){
                    return res.status(404).json({message: "Oglas nije pronadjen"})
                }
                if(oglas.brojIgraca<=0){
                    OglasModel.findByIdAndUpdate(oglasId, 
                        {
                            $set: {status: "zatvoren"}
                        },
                        {new: true}).then((zatvorenOglas)=>{
                            res.json(zatvorenOglas);
                    }).catch((err)=>{
                        console.log("Error on zatvaranje oglassa", err)
                        res.status(500).json({message: "Greska pri zatvaranju oglasa"})
                    })
                }else{
                    res.json(oglas)
                }
        }).catch((err)=>{
            console.log("Error on odbijZahtev", err)
            res.status(500).json({message: "Greska pri odbijanju oglasa"})
         })
       
    }

    

}