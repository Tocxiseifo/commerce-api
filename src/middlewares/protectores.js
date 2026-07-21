import {verify} from "jsonwebtoken"
import { userModel } from "../Models/userModel.js"

export const routerProtector = async(req , res , next) =>{
    const headerValue = req.headers['authorization']
    if (!headerValue) {
        req.user = null
        return res.status(401).json({msg:"missing invalid"})        
    }
    if (!headerValue.startsWith("Bearer ")) {
        return res.status(401).json({msg:"error in syntext of token"})
    }
    const token = headerValue.split(' ')[1]
    if (!token) {
        req.user = null
        return res.status(401).json({msg:"your token is invalid"})
    }
    try {
        const decoded = verify(token , process.env.JWT_SECRET)
        const user = await userModel.findById(decoded.id)
        if (!user) {
            return res.status(401).json({msg:"couldn't find user"})
        }
        req.user = user
        next()
    } catch (error) {
        req.user = null; 
        res.status(401).json({msg:"Token invalid"});
    }
}