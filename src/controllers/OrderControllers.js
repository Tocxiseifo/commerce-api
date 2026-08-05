import { cartModel } from "../Models/CartModel.js"
import { orderModel } from "../Models/OrderModel.js"

export const createOrder = async (req , res) => {
    console.log("🔥🔥🔥 CREATE ORDER REACHED 🔥🔥🔥");

    try {
        const {fullName , address , phone , email , city} = req.body 
        const userCart = await cartModel.findOne({user:req.user._id}).populate('items.product')
        let total = 0
        console.log(req.body);
        if (!req.user._id) {
            return res.status(401).json({mgs:"unAuthorized"})
        }
        if (!userCart) {
            return res.status(401).json({msg:"couldn't find user cart"})
        }
        if (userCart.items.length === 0) {
            return res.status(401).json({msg:"couldn't find user cart"})
        }
        const orderProducts = userCart.items.map((item) =>{
            const price = item.product.price
            total += price * item.quantity
            return {
                productId: item.product._id,
                quantity: item.quantity,
                size: item.size,
                priceAtPurchase: price,
            }
        })
        const order ={
            user:req.user._id,
            products:orderProducts,
            totalPrice:total,
            shippingInfo:{
                fullName:fullName,
                address:address,
                phone:phone,
                email:email,
                city:city,
            }
        }
        console.log("ORDER:", order);
        console.log("BODY:", req.body);
        console.log("USER:", req.user);
        console.log("CART:", userCart);
        const NewOrder = await orderModel.create(order)
        await cartModel.findOneAndDelete({user:req.user._id})
        res.status(201).json({msg:"order made successfully" , order:NewOrder})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
        console.log(error);
        console.log(error.message);
        console.log(error.errors);
        res.status(500).json({ 
            msg: "Validation failed", 
            missingFields: Object.keys(error.errors || {}) 
        });
    }
}
export const UserOrder = async (req ,res) => {
    try {
        const user = req.user._id
        const userOrder = await orderModel.find({user})
        if (!user) {
            return res.status(401).json({mgs:"unAuthorized"})
        }
        if (userOrder.length === 0) {
            return res.status(401).json({msg:"couldn't find user orders"})
        }
        res.status(200).json({msg:"user order fetch successfully" , userOrders:userOrder})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
        // res.status(500).json({ 
        //     msg: "Validation failed", 
        //     missingFields: Object.keys(error.errors || {}) 
        // });
    }
}

export const SpecificOrder = async (req , res) => {
    try {
        const {orderId} = req.params
        const specificOrder = await orderModel.findById(orderId)
        if (!specificOrder) {
            return res.status(404).json({msg:"couldn't find this order"})
        }
        res.status(200).json({msg:"order found successfully" , userOrder:specificOrder})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
    }
}
export const DeleteOrder = async (req , res) => {
    try {
        const {orderId} = req.params
        const userOrder = await orderModel.findById(orderId)
        if (!userOrder) {
            return res.status(404).json({msg:"couldn't find this order"})
        }
        if (userOrder.status !== 'pending') {
            return res.status(404).json({msg:"can't cancel order now"})
        }
        const deleteOrder = await orderModel.findByIdAndDelete(orderId)
        if (!deleteOrder) {
            return res.status(404).json({msg:"couldn't find this order"})
        }
        res.status(200).json({msg:"order found successfully" , userOrder:deleteOrder})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
    }
}
export const UpdateOrderStatus = async (req , res) => {
    try {
        const {orderId} = req.params
        const {status} = req.body
        const statusCode = ["pending", "shipped" , "delivered" , "cancelled"]
        if (!statusCode.includes(status)) {
            return res.status(404).json({msg:"not like what status code should be"})
        }
        const updateOrderStatus = await orderModel.findByIdAndUpdate(orderId, {status} , {new:true})
        return res.status(200).json({msg:"order status updated successfully" , updatedOrder:updateOrderStatus})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
    }
}