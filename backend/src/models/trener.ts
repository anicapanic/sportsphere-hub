import mongoose from "mongoose";
const Schema = mongoose.Schema;

let Trener = new Schema({
    ime: {type: String, required: true},
    prezime: {type: String, required: true},
    objekat: {type: Schema.Types.ObjectId, ref: "ObjekatModel", required: true},
    sport: {type: String, required: true},
    specijalizacija: {type: String, required: true},
    prosecnaOcena: {type: Number, required: true},
    cenaPoSatu: {type: Number, required: true}
});

export default mongoose.model("TrenerModel", Trener, "treneri");




