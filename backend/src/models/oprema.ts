import mongoose from "mongoose";
const Schema=mongoose.Schema;

let Oprema=new Schema({
    naziv: {type: String, required: true},
    sport: {type: String, required: true},
    cena: {type: Number, required: true},
    zalihe: {type: Number, required: true, default: 0},
    slika: {type: String}
});

export default mongoose.model("OpremaModel", Oprema, "oprema")