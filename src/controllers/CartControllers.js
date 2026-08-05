import { cartModel } from "../Models/CartModel.js"

export const addToCart = async (req , res) => {
    try {
        const user = req.user._id
        const {product , quantity , size} = req.body
        if (!product || !size ) {
            return res.status(400).json({msg:"please complete the fields"})
        }
        let userCart = await cartModel.findOne({user}).populate('items.product')
        if (!userCart) {
            userCart = new cartModel({ user, items: [] });
            await userCart.save()
        }
        const itemIndex = userCart.items.findIndex(p => {
            const idInCart = p.product._id ? p.product._id.toString() : p.product.toString();
            return idInCart === product;
        });
        if (itemIndex > -1) {
            if (quantity !== undefined) {
                userCart.items[itemIndex].quantity += Number(quantity);
            }else {
                userCart.items[itemIndex].quantity += 1;
            }
        } else {
            userCart.items.push({
                product,
                quantity: Number(quantity) || 1,
                size
            });
        }
        await userCart.save();
        const populatedCart = await userCart.populate("items.product");
        return res.status(200).json({msg:"item add to cart successfully",item: populatedCart});
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}
export const getCart = async (req , res) => {
    try {
        const user = req.user._id
        const userCart = await cartModel.findOne({user})
        if (!userCart) {
            return res.status(200).json({msg:"cart empty" , cart:[]})
        }
        const populateCart = await userCart.populate("items.product")
        return res.status(200).json({msg:"user cart found" , Cart:populateCart})
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}
export const editCart = async (req , res) => {
    try {
        const {product} = req.params
        const {quantity} = req.body
        const user = req.user._id
        const userCart = await cartModel.findOne({user})
        if (!userCart) {
            return res.status(200).json({msg:"cart empty" , cart:[]})
        }
        const itemIndex = userCart.items.findIndex(p => {
            const idInCart = p.product._id ? p.product._id.toString() : p.product.toString();
            return idInCart === product;
        });
        if (itemIndex > -1) {
            if (quantity !== undefined) {
                userCart.items[itemIndex].quantity = Number(quantity);
            }
            if (userCart.items[itemIndex].quantity < 1) {
                return res.status(404).json({msg:"error in quantity"})
            }
        }
        if (itemIndex === -1) {
            return res.status(404).json({msg:"error in quantity"})
        }
        await userCart.save();
        const populateCart = await userCart.populate("items.product")
        return res.status(200).json({msg:"user cart updated" , Cart:populateCart})
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}

export const deleteItem = async (req , res) => {
    try {
        const {productId} = req.params
        const user = req.user._id
        let userCart = await cartModel.findOne({user})
        if (!userCart) {
            return res.status(200).json({msg:"cart empty" , cart:[]})
        }
        const itemIndex = userCart.items.findIndex(p =>{
            const indexId = p.product.toString()
            return indexId === productId
        })
        if (itemIndex === -1) {
            return res.status(404).json({msg:"error in quantity"})
        }
        const deleteItemInCart = userCart.items.filter((item) => item.product.toString() !== productId)
        userCart.items = deleteItemInCart
        await userCart.save()
        const updatedCart = await userCart.populate('items.product')
        return res.status(200).json({msg:"cart updated successfully" , cart:updatedCart})
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}
