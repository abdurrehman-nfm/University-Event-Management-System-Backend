const express = require('express');
const db = require('./db.js');
const { generateToken, verifyToken } = require('./auth.js');


//Models
const User = require('./Models/userSchema.js');
const Event = require('./Models/eventSchema.js');
const Society = require('./Models/societySchema.js');

//Routes
const userRoutes = require('./Routes/userRoutes.js');
const eventRoutes = require('./Routes/eventRoutes.js');
const societyRoutes = require('./Routes/societyRoutes.js');

//Middlewares
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');

//Express Object
const app = express();

//Port
const port = 5463;


app.use(cookieParser());
app.use(bodyParser.json());
app.use('/api/user', userRoutes);
app.use('/api/event', eventRoutes);
app.use('/api/society', societyRoutes);

app.listen(port, () => {
    console.log(`Server is Running on ${port}`);
});