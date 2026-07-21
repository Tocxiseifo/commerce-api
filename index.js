import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv';
import 'dotenv/config';

dotenv.config()
const app = express()
app.use(express.json())
app.use(cors())
//==============DataBase Connect==============
mongoose.connect(process.env.MONGODB_URL)
.then(() => console.log("✅ MongoDB Connected..."))
.catch(err => console.log("❌ MongoDB Connection Error:", err));


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});