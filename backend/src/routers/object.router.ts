import express from 'express'
import { ObjectController } from '../controllers/object.controller';

import multer from 'multer'
import path from 'path'

const skladiste=multer.diskStorage({
    destination: 'slike/',
    filename: (req, file, cb)=>{
        const jedinstvenoIme = Date.now()+ '-' +Math.round(Math.random() * 1e9)+ path.extname(file.originalname);
        cb(null, jedinstvenoIme)
    }
});
const slike=multer({storage: skladiste})


const objectRouter = express.Router()


objectRouter.route("/osnovneInfo").get(
    (req, res)=> new ObjectController().osnovneInfo(req, res)
)
objectRouter.route("/dohvatiSveObjekte").get(
    (req, res)=> new ObjectController().dohvatiSveObjekte(req, res)
)
objectRouter.route("/pretraga").post(
    (req, res)=> new ObjectController().pretraga(req, res)
)
objectRouter.route("/dohvatiObjekat").post(
    (req, res)=> new ObjectController().dohvatiObjekat(req, res)
)
objectRouter.route("/dohvatiZahteve").get(
    (req, res)=> new ObjectController().dohvatiZahteve(req, res)
)
objectRouter.route("/odobriObjekat").post(
    (req, res)=> new ObjectController().odobriObjekat(req, res)
)
objectRouter.route("/odbijObjekat").post(
    (req, res)=> new ObjectController().odbijObjekat(req, res)
)
objectRouter.route("/dohvatiAktivneGradove").get(
    (req, res)=> new ObjectController().dohvatiAktivneGradove(req, res)
)
objectRouter.route("/postojiObjekat").post(
    (req, res)=> new ObjectController().postojiObjekat(req, res)
)


objectRouter.route("/dodajNovi").post(
    slike.single('slikaObjekta'),
    (req, res)=> new ObjectController().dodajNovi(req, res)
)
objectRouter.route("/azurirajObjekat").post(
    slike.single('slika'),
    (req, res)=> new ObjectController().azurirajObjekat(req, res)
)






export default objectRouter;