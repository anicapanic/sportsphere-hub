import mongoose from "mongoose";
const Schema = mongoose.Schema;

let Teren = new Schema({
    naziv: {type: String, required: true},
    tip: {type: String, required: true, enum: ["otvoreni", "zatvoreni", "dvorana"]},
    kapacitet: {type: Number, required: true},
    opisOpreme: { type: String, maxlength: 300}
});

let Objekat = new Schema({
    naziv: {type: String, required: true},
    grad: {type: String},
    adresa: {type: String, required: true},
    pib:  {type: String, required: true, unique: true},
    opis: {type: String},
    status: {type: String, required: true, default: "na cekanju",
        enum: ["na cekanju", "odobren", "odbijen"]
    },
    lajkovi: {type: Number, default: 0},
    dislajkovi: {type: Number, default: 0},
    cenaPoSatu: {type: Number, default: 0},
    radnoVreme: {type: String, default:""},
    brojDozvoljenihNepojavljivanja: {type: Number, default: 0},
    sportovi: {type: [String], default: []},
    tereni: {type: [Teren], default: []},
    slike: {type: [String], default: []}
});

export default mongoose.model("ObjekatModel", Objekat, "objekti");