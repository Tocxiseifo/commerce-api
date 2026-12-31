import { productModel } from "../Models/ProductModel.js"

export const createProduct = async(req , res) =>{
    try {
        const {title , description ,price , images ,category , stock} = req.body
        if (!title || !description || price === undefined || price === null || !images || !category || stock === undefined || stock === null) {
            return res.status(400).json({msg:'please complete the fields'})
        }
        const newProduct = await productModel.create({title , description ,price , images ,category , stock}) 
        res.status(201).json({msg:"product created successfully" , Product:newProduct})
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}

export const getAllProducts = async (req , res) => {
    try {
        const getAllProducts = await productModel.find()
        if (getAllProducts.length ===0) {
            return res.status(404).json({msg:"no product here"})
        }
        res.status(200).json({msg:"all products" , allProducts:getAllProducts})
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}
export const getSpecificProduct = async (req , res) => {
    try {
        const _id = req.params.id
        const getSpecificProduct = await productModel.findById(_id)
        if (!getSpecificProduct) {
            return res.status(404).json({msg:"couldn't find this product "})
        }
        res.status(200).json({msg:"the product is here" , product:getSpecificProduct})
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: error.message });
    }
}