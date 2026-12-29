import mongoose from "mongoose";
const Schema = mongoose.Schema;

let Zahtev=new Schema({
    sportista: {type: Schema.Types.ObjectId, ref: "KorisnikModel"},
    status: {type: String, default: "na cekanju"}
})

let Oglas = new Schema({
    autor: {type: Schema.Types.ObjectId, ref: "KorisnikModel", required: true},
    sport: {type: String},
    grad: {type: String},
    datum: {type: String},
    vremeOd: {type: String},
    vremeDo: {type: String},
    brojIgraca: { type: Number, required: true},
    status: {type:String, default: "aktivan"},
    prijavljeni: [{type: Schema.Types.ObjectId, ref: "KorisnikModel"}],
    zahtevi: [Zahtev]

});

export default mongoose.model("OglasModel", Oglas, "oglasi");