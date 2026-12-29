import mongoose from "mongoose";
const Schema=mongoose.Schema;
let Stavka = new Schema({
    oprema: {type: Schema.Types.ObjectId, ref: "OpremaModel", required: true},
    cena: {type: Number, required: true},
    kolicina: {type: Number, required: true}
})
let Porudzbina=new Schema({
    sportista: {type: String, required: true},
    datum: {type: String, required: true},
    stavke: {type: [Stavka], required: true},
    ukupnaCena: {type: Number, required: true},
    status: {type: String, required: true, enum: [
        "naruceno", "prihvaceno", "preuzeto", "otkazano"
    ]}
});

export default mongoose.model("PorudzbinaModel", Porudzbina, "porudzbine")