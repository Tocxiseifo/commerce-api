import { model, Schema } from "mongoose";

const productSchema = new Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    images:{
        type:[String],
        required:true,
        default:[]
    },
    category:{
        type:String,
        required:true,
    },
    stock:{
        type:Number,
        required:true,
        default:0    
    }
})
export const productModel = model('product' , productSchema)