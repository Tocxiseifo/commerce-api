import { cartModel } from "../Models/CartModel.js"
import { orderModel } from "../Models/OrderModel.js"

export const createOrder = async (req , res) => {
    try {
        const {fullName , address , phone , email , city} = req.body 
        const userCart = await cartModel.findOne({user:req.user._id}).populate('items.product')
        let total = 0
        if (!fullName || !address || !phone || !email) {
            return res.status(400).json({ msg: "fullName, address, phone, and email are required" })
        }
        if (!userCart) {
            return res.status(404).json({msg:"couldn't find user cart"})
        }
        if (userCart.items.length === 0) {
            return res.status(404).json({msg:"couldn't find user cart"})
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
        const NewOrder = await orderModel.create(order)
        await cartModel.findOneAndDelete({user:req.user._id})
        res.status(201).json({msg:"order made successfully" , order:NewOrder})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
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
        res.status(200).json({ msg: "user orders fetched successfully", userOrders: userOrder })
    } catch (error) {
        console.error("Order Error Detail:", error.message);
        res.status(500).json({ msg: "Could not fetch orders" });
    }
}

export const SpecificOrder = async (req , res) => {
    try {
        const {orderId} = req.params
        const specificOrder = await orderModel.findById(orderId)
        if (!specificOrder) {
            return res.status(404).json({msg:"couldn't find this order"})
        }
        const isOwner = specificOrder.user.toString() === req.user._id.toString()
        if (!isOwner && req.user.role !== 'admin') {
            return res.status(403).json({ msg: "You can only view your own orders" })
        }
        res.status(200).json({msg:"order found successfully" , userOrder:specificOrder})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
        res.status(500).json({ msg: "Could not fetch order" });
    }
}
export const DeleteOrder = async (req , res) => {
    try {
        const {orderId} = req.params
        const userOrder = await orderModel.findById(orderId)
        if (!userOrder) {
            return res.status(404).json({msg:"couldn't find this order"})
        }
        const isOwner = userOrder.user.toString() === req.user._id.toString()
        if (!isOwner && req.user.role !== 'admin') {
            return res.status(403).json({ msg: "You can only cancel your own orders" })
        }
        if (userOrder.status !== 'pending') {
            return res.status(400).json({msg:"can't cancel order now"})
        }
        const deleteOrder = await orderModel.findByIdAndDelete(orderId)
        if (!deleteOrder) {
            return res.status(404).json({msg:"couldn't find this order"})
        }
        res.status(200).json({msg:"order cancelled successfully" , userOrder:deleteOrder})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
        res.status(500).json({ msg: "Could not cancel order" });
    }
}
export const UpdateOrderStatus = async (req , res) => {
    try {
        const {orderId} = req.params
        const {status} = req.body
        const statusCode = ["pending", "shipped" , "delivered" , "cancelled"]
        if (!statusCode.includes(status)) {
            return res.status(400).json({msg:"status must be pending, shipped, delivered, or cancelled"})
        }
        const updateOrderStatus = await orderModel.findByIdAndUpdate(orderId, {status} , {new:true})
        if (!updateOrderStatus) {
            return res.status(404).json({ msg: "couldn't find this order" })
        }
        return res.status(200).json({msg:"order status updated successfully" , updatedOrder:updateOrderStatus})
    } catch (error) {
        console.error("Order Error Detail:", error.message);
        res.status(500).json({ msg: "Could not update order status" });
    }
}