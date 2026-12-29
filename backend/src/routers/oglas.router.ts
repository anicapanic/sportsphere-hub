import express from 'express'
import { OglasController } from '../controllers/oglas.controller'
const oglasRouter = express.Router()

oglasRouter.route("/odobriZahtev").post(
    (req, res)=> new OglasController().odobriZahtev(req, res)
)

oglasRouter.route("/odbijZahtev").post(
    (req, res)=> new OglasController().odbijZahtev(req, res)
)
oglasRouter.route("/zatvoriOglas").post(
    (req, res)=> new OglasController().zatvoriOglas(req, res)
)

oglasRouter.route("/dohvatiAktivne").get(
    (req, res)=> new OglasController().dohvatiAktivne(req, res)
)
oglasRouter.route("/posaljiZahtevZaPridruzivanje").post(
    (req, res)=> new OglasController().posaljiZahtevZaPridruzivanje(req, res)
)
oglasRouter.route("/objaviOglas").post(
    (req, res)=> new OglasController().objaviOglas(req, res)
)




export default oglasRouter;