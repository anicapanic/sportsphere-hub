import express from 'express'
import { IzvestajController } from '../controllers/izvestaj.controller';
const izvestajRouter = express.Router()

izvestajRouter.route("/popunjenostTerena").post(
    (req, res)=> new IzvestajController().popunjenostTerena(req, res)
)

izvestajRouter.route("/prometOpreme").post(
    (req, res)=> new IzvestajController().prometOpreme(req, res)
)

export default izvestajRouter;