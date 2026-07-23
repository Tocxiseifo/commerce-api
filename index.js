import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv';
import 'dotenv/config';
import {authRoutes} from './src/routes/authRoutes.js'
import { productRoutes } from './src/routes/productRoutes.js';
import { cartRoutes } from './src/routes/cartRoutes.js';
dotenv.config()
const app = express()
app.use(express.json())
app.use(cors())


//==============DataBase Connect==============
mongoose.connect(process.env.MONGODB_URL)
.then(() => console.log("✅ MongoDB Connected..."))
.catch(err => console.log("❌ MongoDB Connection Error:", err));

//=================Routes=======================
app.use('/api/auth' , authRoutes)
app.use('/api/product' , productRoutes)
app.use('/api/cart' , cartRoutes)
app.get("/", (req, res) => {
    console.log("Root route hit");
    res.send("Hello");
});
//=================Server=======================
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});