import { model, Schema } from "mongoose";

const CartSchema = new Schema({
    user:{
        type:Schema.Types.ObjectId,
        ref:"user",
        required: true
    },
    items: [
        {
            product:{type:Schema.Types.ObjectId , ref:"product"},
            quantity:{type:Number , default:1},
            size:{type:String , required:true}
        }
    ]
})
export const cartModel = model("cart" , CartSchema)
