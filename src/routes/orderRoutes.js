import { Router } from "express";
import { routerProtector, verifyAdmin } from "../middlewares/protectores.js";
import { createOrder, DeleteOrder, SpecificOrder, UpdateOrderStatus, UserOrder } from "../controllers/OrderControllers.js";

export const orderRoutes = Router()
orderRoutes.post('/' , routerProtector , createOrder)
orderRoutes.get('/' , routerProtector , UserOrder)
orderRoutes.get('/:orderId' , routerProtector , SpecificOrder)
orderRoutes.patch('/:orderId' , routerProtector , verifyAdmin , UpdateOrderStatus)
orderRoutes.delete('/:orderId' , routerProtector  , DeleteOrder)