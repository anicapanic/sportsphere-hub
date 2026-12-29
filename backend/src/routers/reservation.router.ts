import express from 'express'
import { ReservationController } from '../controllers/reservation.controller';
const reservationRouter = express.Router()

reservationRouter.route("/dohvatiZaSportistu").post(
    (req, res)=> new ReservationController().dohvatiZaSportistu(req, res)
)
reservationRouter.route("/otkaziRezervaciju").post(
    (req, res)=> new ReservationController().otkaziRezervaciju(req, res)
)
reservationRouter.route("/dohvatiZauzeteZaTeren").post(
    (req, res)=> new ReservationController().dohvatiZauzeteZaTeren(req, res)
)
reservationRouter.route("/kreirajRezervaciju").post(
    (req, res)=> new ReservationController().kreirajRezervaciju(req, res)
)
reservationRouter.route("/dohvatiRezervacijeObjekta").post(
    (req, res)=> new ReservationController().dohvatiRezervacijeObjekta(req, res)
)
reservationRouter.route("/potvrdi").post(
    (req, res)=> new ReservationController().potvrdi(req, res)
)

reservationRouter.route("/otkazi").post(
    (req, res)=> new ReservationController().otkazi(req, res)
)












export default reservationRouter;