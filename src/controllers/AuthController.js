import {userModel} from '../Models/userModel.js'
import {hash , compare} from 'bcrypt'
import jwt from 'jsonwebtoken'
//=================Register========================
export const register = async (req , res) =>{
    try {
        const {name , password} = req.body
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : req.body.email
        if (!name || !email || !password) {
            return res.status(400).json({msg:"please complete the fields"})
        }
        if (password.length < 8) {
            return res.status(400).json({ msg: "Password must be at least 8 characters" })
        }
        const userEmail = await userModel.findOne({email})
        if (userEmail) {
            return res.status(409).json({msg:"this email used"})
        }
        const hashPassword = await hash(password , 10)
        const newUser = await userModel.create({name , email , password:hashPassword}) 
        const accessToken = jwt.sign({id:newUser._id , role:newUser.role}, process.env.JWT_SECRET , {expiresIn:'30d'})
        res.status(201).json({msg:"user made successfully" , user:{id:newUser._id , name:newUser.name , email:newUser.email} , accessToken})
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}

//=================Login========================
export const login = async(req , res) =>{
    try {
        const {password} = req.body
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : req.body.email
        if (!email || !password) {
            return res.status(400).json({msg:"please complete the fields"})
        }
        const findEmail = await userModel.findOne({email})
        if (!findEmail) {
            return res.status(401).json({msg:"invalid email or password"})
        }
        const comparePassword =await compare(password , findEmail.password)
        if (comparePassword) {
            const accessToken = jwt.sign({id:findEmail._id , role:findEmail.role}, process.env.JWT_SECRET , {expiresIn:'7d'})
            res.status(200).json({msg:'user login successfully' , user:{id:findEmail._id ,name:findEmail.name , role:findEmail.role , email:findEmail.email} , accessToken})
        }else{
           return res.status(400).json({msg:'wrong email or password !'})   
        }
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}