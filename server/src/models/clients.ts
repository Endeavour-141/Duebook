import {Schema, model} from "mongoose"

const clientSchema = new Schema({
    userId: {type: Schema.Types.ObjectId, ref: "User", required: true},
    name: {type: String, required: true},
    email: {type: String, required: true}
})

export const clientModel = model("Client", clientSchema)