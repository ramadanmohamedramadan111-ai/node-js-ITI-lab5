require("dotenv").config();

const express = require("express");
const ApiError = require("./errors/apiError");
const connectDB = require("../config/db");
const userRoutes = require("./routes/users");
const postRoutes = require("./routes/posts");

const donationRoutes = require("./routes/donationsRouter");
const errorHandler = require("./middleware/errorHandler");
// helmet for security headers
const helmet=require("helmet");
const rateLimit=require("express-rate-limit");
const sanitize= require("@exortek/express-mongo-sanitize");
const hpp=require("hpp");



const app = express();


app.use(helmet());
//Rate Limit 
  app.use(

    rateLimit({

      windowMs:15*60*1000,

      limit:100

    })

);
//Mongo Sanitize
app.use(sanitize());


//HPP


app.use(hpp());


connectDB();

app.use(express.json());
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/donations", donationRoutes);

app.use((req, res, next) => {
  next(ApiError.NotFound("Route not found."));
});

app.use(errorHandler);


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Server Running On Port ${PORT}`);

});