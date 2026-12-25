import { Router } from "express";
import mongoose from "mongoose";
import { clientModel } from "../models/clients.js";
import clientSchema from "../validation/client.js";

const router = Router();

// your five routes go here
//list all clients
router.get("/", async(req, res) => {
    const allClients = await clientModel.find({userId: res.locals.userId})
    res.json(allClients)
})

//add a client
router.post("/", async (req, res) => {
    const result = clientSchema.safeParse(req.body)

    if(!result.success){
        res.status(400).json({error: result.error.issues[0].message})
        return;
    }
    
    const newClient = await clientModel.create({...result.data, userId: res.locals.userId})
    res.status(201).json(newClient)
})

//get a client
router.get("/:id", async (req, res) => {
    if(!mongoose.isValidObjectId(req.params.id)){
        res.status(400).json({error: "No Valid Id"})
        return;
    }

    const client = await clientModel.findOne({_id: req.params.id, userId: res.locals.userId})

    if(!client){
        res.status(404).json({error: "Client not found"})
        return;
    }
    res.json(client)

})

//update a client
router.patch("/:id", async (req, res) => {
    if(!mongoose.isValidObjectId(req.params.id)){
        res.status(400).json({error: "No valid ID"})
        return;
    }
    const result = clientSchema.partial().safeParse(req.body)
    if(!result.success){
        res.status(400).json({error: result.error.issues[0]?.message})
        return;
    }
    const client = await clientModel.findOneAndUpdate(
        {_id: req.params.id, userId: res.locals.userId},
        result.data,
        {returnDocument: "after", runValidators: true}
    )
    if(!client){
        res.status(404).json({error:"No Client found"})
        return;
    }
    res.json(client)
})

//delete a client
router.delete("/:id", async (req, res) => {
    if(!mongoose.isValidObjectId(req.params.id)){
        res.status(400).json({error: "No Valid Id"})
        return
    }
    const client = await clientModel.findOneAndDelete({_id: req.params.id, userId: res.locals.userId})
    if(!client){
        res.status(404).json({error: "No Client found"})
        return
    }
    res.status(204).send()
})

export default router;