import mongoose from "mongoose";
const Schema = mongoose.Schema;

let Trening = new Schema({
    sportista: {type: String, required: true},
    trener: {type: Schema.Types.ObjectId, ref: "TrenerModel", required: true},
    objekat: {type: Schema.Types.ObjectId, ref: "ObjekatModel", requuired: true},
    datum: {type: String, required: true},
    vremeOd: {type: String, required: true},
    vremeDo: {type: String, required: true},
    cena: {type: Number, required: true},
    status: {type: String, required: true, enum: ["zakazan", "odrzan", "otkazan"]}
});

export default mongoose.model("TreningModel", Trening, "treninzi");


   