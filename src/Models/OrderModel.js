import { model, Schema } from "mongoose";

const OrderSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: "user" , required: true },
    products: [
        {
            productId: { type: Schema.Types.ObjectId, ref: "product" },
            quantity: { type: Number, required: true },
            size: { type: String },
            priceAtPurchase: { type: Number, required: true },
        },
    ],
    shippingInfo: {
        fullName: { type: String, required: true },
        address: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, required: true },
        city: { type: String },
    },
    totalPrice: { type: Number, required: true },
    status: {
        type: String,
        default: "pending",
        enum: ["pending", "shipped", "delivered", "cancelled"],
    },
},
{ timestamps: true }
);
export const orderModel = model('order' , OrderSchema)