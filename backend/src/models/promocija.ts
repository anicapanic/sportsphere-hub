import mongoose, { mongo } from "mongoose"
const Schema=mongoose.Schema;

let Promocija=new Schema({
    naziv: {type: String, required: true},
    objekat: {type: Schema.Types.ObjectId, ref: "ObjekatModel", required: true},
    sport: {type: String, required: true},
    tipPopusta: {type: String, required: true, enum:["procenat", "fiksni"]},
    vrednostPopusta: { type: Number, required: true },
    periodOd: {type: String, required: true},
    periodDo: {type: String, required: true}
});

export default mongoose.model("PromocijaModel", Promocija, "promocije");