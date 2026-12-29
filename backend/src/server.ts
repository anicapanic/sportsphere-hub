import express from 'express'
import mongoose from 'mongoose';
import userRouter from './routers/user.router';
import cors from 'cors'
import objectRouter from './routers/object.router';
import reservationRouter from './routers/reservation.router';
import oglasRouter from './routers/oglas.router';
import treningRouter from './routers/trening.router';
import prodavnicaRouter from './routers/prodavnica.router';
import promocijaRouter from './routers/promocija.router';
import izvestajRouter from './routers/izvestaj.router';

const app = express()
app.use(cors())
app.use(express.json())

mongoose.connect(process.env.MONGODB_URI!);

const connection = mongoose.connection;
connection.once("open", () => {
    console.log("Connected to MongoDB on port 27017");
})

const router = express.Router()


router.use("/korisnici", userRouter)
router.use("/admin", userRouter)
router.use("/objekti", objectRouter)
router.use("/rezervacije", reservationRouter)
router.use("/oglasi", oglasRouter)
router.use("/treneri", treningRouter)
router.use("/treninzi", treningRouter)
router.use("/prodavnica", prodavnicaRouter)
router.use("/promocije", promocijaRouter)
router.use("/izvestaji", izvestajRouter)

app.use("/", router)
app.use("/slike", express.static("slike"));
app.listen(4000, ()=>console.log("Express running on port 4000!"))