import { Router } from "express";
import {routerProtector} from '../middlewares/protectores.js'
import {addToCart , getCart , editCart , deleteItem} from '../controllers/CartControllers.js'
export const cartRoutes =  Router()

cartRoutes.post('/' ,routerProtector , addToCart)
cartRoutes.get('/' ,routerProtector , getCart)
cartRoutes.patch('/:product' ,routerProtector , editCart)
cartRoutes.delete('/:productId' ,routerProtector , deleteItem)