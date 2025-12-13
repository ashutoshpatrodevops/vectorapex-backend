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
// const HoldingsModels=require('./models/HoldingsModels');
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

// app.get("/addHoldings",async(req,res)=>{
//     let tempHolding=
//         [
//   {
//     name: "BHARTIARTL",
//     qty: 2,
//     avg: 538.05,
//     price: 541.15,
//     net: "+0.58%",
//     day: "+2.99%",
//   },
//   {
//     name: "HDFCBANK",
//     qty: 2,
//     avg: 1383.4,
//     price: 1522.35,
//     net: "+10.04%",
//     day: "+0.11%",
//   },
//   {
//     name: "HINDUNILVR",
//     qty: 1,
//     avg: 2335.85,
//     price: 2417.4,
//     net: "+3.49%",
//     day: "+0.21%",
//   },
//   {
//     name: "INFY",
//     qty: 1,
//     avg: 1350.5,
//     price: 1555.45,
//     net: "+15.18%",
//     day: "-1.60%",
//     isLoss: true,
//   },
//   {
//     name: "ITC",
//     qty: 5,
//     avg: 202.0,
//     price: 207.9,
//     net: "+2.92%",
//     day: "+0.80%",
//   },
//   {
//     name: "KPITTECH",
//     qty: 5,
//     avg: 250.3,
//     price: 266.45,
//     net: "+6.45%",
//     day: "+3.54%",
//   },
//   {
//     name: "M&M",
//     qty: 2,
//     avg: 809.9,
//     price: 779.8,
//     net: "-3.72%",
//     day: "-0.01%",
//     isLoss: true,
//   },
//   {
//     name: "RELIANCE",
//     qty: 1,
//     avg: 2193.7,
//     price: 2112.4,
//     net: "-3.71%",
//     day: "+1.44%",
//   },
//   {
//     name: "SBIN",
//     qty: 4,
//     avg: 324.35,
//     price: 430.2,
//     net: "+32.63%",
//     day: "-0.34%",
//     isLoss: true,
//   },
//   {
//     name: "SGBMAY29",
//     qty: 2,
//     avg: 4727.0,
//     price: 4719.0,
//     net: "-0.17%",
//     day: "+0.15%",
//   },
//   {
//     name: "TATAPOWER",
//     qty: 5,
//     avg: 104.2,
//     price: 124.15,
//     net: "+19.15%",
//     day: "-0.24%",
//     isLoss: true,
//   },
//   {
//     name: "TCS",
//     qty: 1,
//     avg: 3041.7,
//     price: 3194.8,
//     net: "+5.03%",
//     day: "-0.25%",
//     isLoss: true,
//   },
//   {
//     name: "WIPRO",
//     qty: 4,
//     avg: 489.3,
//     price: 577.75,
//     net: "+18.08%",
//     day: "+0.32%",
//   },
// ];
// tempHolding.forEach((item)=>{
//     let newHolding = new HoldingsModels({
//     name: item.name,
//     qty: item.qty,
//     avg: item.avg,
//     price: item.price,
//     net: item.net,
//     day: item.day,
//     })
//     newHolding.save()
// })
// res.send("done")
// })

// app.get("/addPositions",async(req,res)=>{
//  let tempPosition=[
//   {
//     product: "CNC",
//     name: "EVEREADY",
//     qty: 2,
//     avg: 316.27,
//     price: 312.35,
//     net: "+0.58%",
//     day: "-1.24%",
//     isLoss: true,
//   },
//   {
//     product: "CNC",
//     name: "JUBLFOOD",
//     qty: 1,
//     avg: 3124.75,
//     price: 3082.65,
//     net: "+10.04%",
//     day: "-1.35%",
//     isLoss: true,
//   },
//  ];
//  tempPosition.forEach((item)=>{
//   let newPosition= new PositionsModels({
//     product: item.product,
//     name: item.name,
//     qty: item.qty,
//     avg: item.avg,
//     price: item.price,
//     net: item.net,
//     day: item.day,
//     isLoss: item.isLoss,
//   })
//   newPosition.save();
//  })
//  res.send("done with positions")
// })


app.use(session({
  secret: 'ugfjehfejfekjf',
  resave: false,
  saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());

passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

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
})
app.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const newUser = new User({ username, email });
    const registeredUser = await User.register(newUser, password); // passport-local-mongoose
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
    console.log("server is listening on port 8080")
    mongoose.connect(mongo_url);
    console.log("db is conected");
})