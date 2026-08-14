const express = require('express');
require('dotenv').config();
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/connectDB.js');
const cleanReq = require('./middlewares/cleanReq.js');




const app = express();
const port = process.env.PORT || 3000;

//Middlewares
app.use(cors({
    origin: process.env.FRONTEND_ORIGIN,
    credentials: true,
}));
app.use(helmet());
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cleanReq);
app.set('trust proxy', 1);


//Database Connection
connectDB();


//Routes
app.use('/api', require('./routes/apiRoute.js'));
app.use('/api/admin', require('./routes/adminRoute.js'));
app.use('/api/registry', require('./routes/registryRoute.js'));
app.use('/api/ballots', require('./routes/ballotRoute.js'));




app.listen(port, () =>{
    console.log(`Server is running on http://localhost:${port}`);
})
