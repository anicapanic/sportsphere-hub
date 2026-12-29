import mongoose from "mongoose";
const Schema = mongoose.Schema;

let Korisnik = new Schema({
    ime: {type: String, required: true},
    prezime: {type: String, required: true},
    korisnickoIme: {type: String, required: true, unique: true},
    lozinka: {type: String, required: true},
    tip: {type: String, required: true, enum: ["admin", "sportista", "zaposleni"]},
    mejl: {type: String, required: true, unique: true},
    maticniBroj: {type: String, required: true, unique: true, match: /^\d{8}$/},
    telefon: {type: String, required: true},
    sportovi: {type: [String], default: []},
    profilnaSlika: {type: String},
    status: {type: String, required: true, enum: ["odobren", "na cekanju", "odbijen"], default: "na cekanju"},
    objekti: {type: [Schema.Types.ObjectId], ref: "ObjekatModel", required: function(this: any) { return this.tip === "zaposleni"}, default:[]},
    
});

export default mongoose.model("KorisnikModel", Korisnik, "korisnici");
