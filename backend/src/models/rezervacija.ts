import mongoose from "mongoose";
const Schema = mongoose.Schema;

let Rezervacija = new Schema({
    sportista: {type: Schema.Types.ObjectId, ref: "KorisnikModel", required: true},
    objekat: {type: Schema.Types.ObjectId, ref: "ObjekatModel", required: true},
    terenId: {type: Schema.Types.ObjectId, required: true},
    sport: {type: String, required: true},
    datum: {type: String, required: true},
    vremeOd: {type: String, required: true},
    vremeDo: {type: String, required: true},
    status: {type: String, default: "na cekanju"}
});

export default mongoose.model("RezervacijaModel", Rezervacija, "rezervacije");