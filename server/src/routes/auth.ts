import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { userModel } from "../models/user.js";
import { signUpSchema, loginSchema } from "../validation/auth.js";
import { loginLimiter, signupLimiter } from "../middleware/rateLimit.js";

const router = Router();

// your two routes go here
router.post("/signup", signupLimiter, async (req, res) => {
    const result = signUpSchema.safeParse(req.body)
    if(!result.success){
        res.status(400).json({error: result.error.issues[0]?.message})
        return
    }

    const {name, email, password} = result.data

    const existing = await userModel.findOne({email: email.toLowerCase() })
    if(existing){
        res.status(409).json({error: "User with this email already exist"})
        return
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await userModel.create({name, email, passwordHash})

    res.status(201).json({id: user._id, name: user.name, email: user.email})
})

//login a user
router.post("/login", loginLimiter, async (req, res) => {
    const result = loginSchema.safeParse(req.body)
    if(!result.success){
        res.status(400).json({error: result.error.issues[0].message})
        return
    }

    const{ email, password } = result.data
    const user = await userModel.findOne({email: email.toLowerCase()})
    const passwordOk = user ? await bcrypt.compare(password, user.passwordHash): false
    
    if(!user || !passwordOk){
        res.status(401).json({error: "Incorrect email or password"})
        return
    }
    const token = jwt.sign({userId: user._id.toString()}, process.env.JWT_SECRET!, { expiresIn: "7d" })
    res.cookie("token", token,{
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    res.json({ id: user._id, name: user.name, email: user.email });

})
router.post("/logout", (req, res) => {
    res.clearCookie("token")
    res.status(204).send()
})

export default router;