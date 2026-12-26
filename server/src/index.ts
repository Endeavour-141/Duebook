import express from "express";
import mongoose from "mongoose"
import clientRoutes from "./routes/client.js"
import authRoutes from "./routes/auth.js"
import cookieParser from "cookie-parser";
import { requireAuth } from "./middleware/auth.js";
import invoiceRoutes from "./routes/invoice.js";
import publicRoutes from "./routes/public.js";

const app = express();
app.use(express.json());
app.use(cookieParser())
app.use("/api/auth", authRoutes)
app.use("/api/public", publicRoutes)
app.use("/api/clients", requireAuth, clientRoutes)    
app.use("/api/invoices", requireAuth, invoiceRoutes)


//signing up a new user

//error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction)=>{
    console.error(err)
    const status = err.status ?? 500
    const message = status < 500 ? "Invalid request" :"SOmething went wrong"
    res.status(status).json({ error: message})
})

//connect to mongodb
await mongoose.connect(process.env.MONGODB_URI!)
console.log("MongoDB connected successfully")


//listen to server
app.listen(4000, () => {
  console.log("Server is running on port 4000");
}) 


