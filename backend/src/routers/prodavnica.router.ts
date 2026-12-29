import express from 'express'
import { ProdavnicaController } from '../controllers/prodavnica.controller';
const prodavnicaRouter = express.Router()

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

prodavnicaRouter.route("/dohvatiOpremuPo").post(
    (req, res)=> new ProdavnicaController().dohvatiOpremuPo(req, res)
)
prodavnicaRouter.route("/posaljiPorudzbinu").post(
    (req, res)=> new ProdavnicaController().posaljiPorudzbinu(req, res)
)
prodavnicaRouter.route("/dohvatiMojePorudzbine").post(
    (req, res)=> new ProdavnicaController().dohvatiMojePorudzbine(req, res)
)
prodavnicaRouter.route("/otkaziPorudzbinu").post(
    (req, res)=> new ProdavnicaController().otkaziPorudzbinu(req, res)
)
prodavnicaRouter.route("/azurirajOpremu").post(
    (req, res)=> new ProdavnicaController().azurirajOpremu(req, res)
)
prodavnicaRouter.route("/dohvatiSvePorudzbine").get(
    (req, res)=> new ProdavnicaController().dohvatiSvePorudzbine(req, res)
)
prodavnicaRouter.route("/azurirajStatusPorudzbine").post(
    (req, res)=> new ProdavnicaController().azurirajStatusPorudzbine(req, res)
)

prodavnicaRouter.route("/dodajOpremu").post(
    slike.single('slikaOpreme'),
    (req, res)=> new ProdavnicaController().dodajOpremu(req, res)
)













export default prodavnicaRouter;



