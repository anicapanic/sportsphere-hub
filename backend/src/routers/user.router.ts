import express from 'express'
import { UserController } from '../controllers/user.controller'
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

const userRouter = express.Router()


userRouter.route("/prijava").post(
    (req, res)=> new UserController().prijava(req, res)
)
userRouter.route("/zatraziReset").post(
    (req, res)=> new UserController().zatraziReset(req, res)
)
userRouter.route("/potvrdiReset").post(
    (req, res)=> new UserController().potvrdiReset(req, res)
)
userRouter.route("/registracija").post(
    slike.single('profilnaSlika'),
    (req, res)=> new UserController().registracija(req, res)
)
userRouter.route("/azurirajProfil").post(
    slike.single('profilnaSlika'),
    (req, res)=> new UserController().azurirajProfil(req, res)
)
userRouter.route("/proveriKorisnickoIme").post(
    (req, res)=> new UserController().proveriKorisnickoIme(req, res)
)

userRouter.route("/dohvatiSveKorisnike").get(
    (req, res)=> new UserController().dohvatiSveKorisnike(req, res)
)
userRouter.route("/izmeniKorisnika").post(
    (req, res)=> new UserController().izmeniKorisnika(req, res)
)
userRouter.route("/obrisiKorisnika").post(
    (req, res)=> new UserController().obrisiKorisnika(req, res)
)
userRouter.route("/dohvatiSveZahteve").get(
    (req, res)=> new UserController().dohvatiSveZahteve(req, res)
)
userRouter.route("/odbijZahtev").post(
    (req, res)=> new UserController().odbijZahtev(req, res)
)
userRouter.route("/odobriZahtev").post(
    (req, res)=> new UserController().odobriZahtev(req, res)
)
export default userRouter;