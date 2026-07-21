import { Router } from "express";
import { createProduct, getAllProducts, getSpecificProduct } from "../controllers/ProductControllers.js";

export const productRoutes = Router()

productRoutes.post('/' , createProduct)
productRoutes.get('/' , getAllProducts)
productRoutes.get('/:id' , getSpecificProduct)