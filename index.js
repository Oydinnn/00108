const express = require('express');
const mongoose = require('mongoose');
const UserRouter = require('./routers/user');


mongoose
.connect('mongodb://127.0.0.1:27017/00108')
.then(()=> console.log("connected to db"))
.catch((e)=> console.log(e));


const app = express();
app.use(express.json());
app.use("/auth", UserRouter);



app.listen(3000, ()=> console.log("server started"));