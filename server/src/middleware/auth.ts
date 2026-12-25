import type {Request, Response, NextFunction} from "express"
import jwt from "jsonwebtoken"

export function requireAuth(req:Request, res:Response, next:NextFunction){
    try{
        const payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as {userId: string}
        res.locals.userId = payload.userId
        next()
    } catch (error) {
        res.status(401).json({ error: "Please log in" })
    }
}