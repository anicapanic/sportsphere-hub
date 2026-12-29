import express from 'express'
import { PromocijaController } from '../controllers/promocija.controller';
const promocijaRouter = express.Router()

promocijaRouter.route("/dohvatiPromocijeObjekta").post(
    (req, res)=> new PromocijaController().dohvatiPromocijeObjekta(req, res)
)
promocijaRouter.route("/dodajPromociju").post(
    (req, res)=> new PromocijaController().dodajPromociju(req, res)
)
promocijaRouter.route("/azurirajPromociju").post(
    (req, res)=> new PromocijaController().azurirajPromociju(req, res)
)
export default promocijaRouter;
