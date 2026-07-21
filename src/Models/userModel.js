import { model, Schema } from "mongoose";

const userSchema = new Schema({
    name:{type:String , required:true},
    email:{type:String , required:true , unique:true ,lowercase: true},
    password:{type:String , required:true , min:8},
    role:{
        type:String,
        enum:['admin' , 'user'],
        default:'user' 
    },
},{timestamps:true})

export const userModel = model('user' , userSchema)