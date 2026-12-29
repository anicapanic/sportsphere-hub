import express from 'express'
import { TreningController } from '../controllers/trening.controller';
const treningRouter = express.Router()

treningRouter.route("/dohvatiTrenerePo").post(
    (req, res)=> new TreningController().dohvatiTrenerePo(req, res)
)
treningRouter.route("/zakaziTrening").post(
    (req, res)=> new TreningController().zakaziTrening(req, res)
)
treningRouter.route("/dohvatiMojeTreninge").post(
    (req, res)=> new TreningController().dohvatiMojeTreninge(req, res)
)
treningRouter.route("/otkaziMojTrening").post(
    (req, res)=> new TreningController().otkaziMojTrening(req, res)
)
treningRouter.route("/dohvatiSveTrenere").get(
    (req, res)=> new TreningController().dohvatiSveTrenere(req, res)
)
treningRouter.route("/dohvatiTreningeObjekta").post(
    (req, res)=> new TreningController().dohvatiTreningeObjekta(req, res)
)
treningRouter.route("/potvrdiMojTrening").post(
    (req, res)=> new TreningController().potvrdiMojTrening(req, res)
)












export default treningRouter;