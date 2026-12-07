require('dotenv').config()
const express = require('express')
const db = require("./models");
const path = require('path')
const session = require('express-session');
const passportSetup = require("./passport");
const passport = require("passport");

const PORT = process.env.PORT || 8000

// Production must set its own session secret; the fallback is for local development only
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET must be set in production')
}
const SESSION_SECRET = process.env.SESSION_SECRET || "Our little secret."

// Routes
const userRoutes = require('./routes/userRoutes')
const authRoutes = require('./routes/authRoutes')
const roomRoutes = require('./routes/roomRoutes')
const reservationRoutes = require('./routes/reservationRoutes')
const reviewRoutes = require('./routes/reviewRoutes')

const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

// Serve all static files first
app.use(express.static(path.resolve('../client/build')))

app.all('*', function (req, res, next) {
    // res.header("Access-Control-Allow-Origin", "*");
    // res.header("Access-Control-Allow-Headers", "X-Requested-With");
    // next();
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, PATCH, DELETE");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    next();

});

app.use('/api/user', userRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/room', roomRoutes)
app.use('/api/reservation', reservationRoutes)
app.use('/api/review', reviewRoutes)

db.sequelize.sync().then((req) => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`)
    })
})