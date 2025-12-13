require('dotenv').config();
const express = require('express')
const mongoose = require('mongoose');
const bodyparser = require('body-parser')
const cors = require('cors')
const session = require('express-session');
const passport = require('passport');
const PORT = process.env.PORT || 8080;
const mongo_url = process.env.MONGO_URL
const app = express();

const PositionsModels=require('./models/PositionsModels')
const OrdersModels=require('./models/OrdersModel')
const HoldingsModels = require("./models/HoldingsModels");
const User = require("./schemas/UserSchema")
const orderRoutes = require("./routes/orderRoutes")

mongoose.connect(mongo_url);

app.use(bodyparser.json())
app.use(cors({ 
  origin:["http://localhost:5173", "https://vectorapex.vercel.app"],
  credentials: true 
}));
app.set('trust proxy', 1);

app.use(session({
  secret: process.env.SESSION_SECRET || 'ugfjehfejfekjf',
  resave: false,
  saveUninitialized: false,
  proxy: true, // ADD THIS - Required for Vercel
  cookie: {
    secure: process.env.NODE_ENV === 'production', // ADD THIS
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // ADD THIS - Critical for cross-domain
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true
  }
}));

app.use(passport.initialize());
app.use(passport.session());

passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ADD THIS ROOT ROUTE
app.get('/', (req, res) => {
  res.json({ 
    message: "VectorApex API is running",
    status: "active",
    endpoints: {
      holdings: "/allHoldings",
      positions: "/allPositions",
      orders: "/orders",
      auth: {
        signup: "/signup",
        login: "/login",
        logout: "/logout",
        checkAuth: "/check-auth"
      }
    }
  });
});

app.get('/allHoldings',async(req,res)=>{
  let allHoldings = await HoldingsModels.find({})
  res.json(allHoldings)
})

app.get('/allPositions',async(req,res)=>{
  let allPositions = await PositionsModels.find({})
  res.json(allPositions)
})

app.post("/newOrder",async(req,res)=>{
  let newOrder=new OrdersModels({
    name:req.body.name,
    qty:req.body.qty,
    price:req.body.price,
    mode:req.body.mode
  });
  newOrder.save();
  res.json({ msg: "Order placed successfully" }); // ADD RESPONSE
})

app.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const newUser = new User({ username, email });
    const registeredUser = await User.register(newUser, password);
    
    // TODO: Send welcome email here
    // await sendWelcomeEmail(email, username);
    
    res.json({ msg: "Signup successful", user: registeredUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/login', passport.authenticate('local'), (req, res) => {
  res.json({ msg: 'Login successful', user: req.user });
});

app.get("/check-auth", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ isAuth: true, user: req.user });
  } else {
    res.json({ isAuth: false });
  }
});

app.post("/logout", (req, res) => {
  req.logout(() => {
    res.json({ msg: "Logged out" });
  });
});

app.use('/orders', orderRoutes);

app.listen(PORT,()=>{
    console.log(`Server is listening on port ${PORT}`)
    console.log("DB is connected");
})