import { Router } from "express";
import { createProduct, getAllProducts, getSpecificProduct } from "../controllers/ProductControllers.js";
import { routerProtector, verifyAdmin } from "../middlewares/protectores.js";

export const productRoutes = Router()

productRoutes.post('/' , routerProtector , verifyAdmin , createProduct)
productRoutes.get('/' , getAllProducts)
productRoutes.get('/:id' , getSpecificProduct)