const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

const { HoldingsModel } = require("./model/HoldingsModels");
const { PositionsModel } = require("./model/PositionsModels");
const { OrdersModel } = require("./model/OrdersModels");
const { UsersModel } = require("./model/UsersModels");
const fundsRouter = require("./routes/funds");

const PORT = process.env.PORT || 3002;
const url = process.env.MONGO_URL;
const jwtSecret = process.env.JWT_SECRET;
const localOrigins = ["localhost", "127.0.0.1", "[::1]"].flatMap((host) =>
  [3000, 3001].map((port) => `http://${host}:${port}`),
);
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((origin) => origin.trim())
  : localOrigins;
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const app = express();

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use((req, res, next) => {
  const origin = req.get("Origin");
  if (req.method === "POST" && origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  next();
});

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const verifyToken = async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access denied" });
  }

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
  if (!mongoose.isObjectIdOrHexString(payload?.id)) {
    return res.status(401).json({ message: "Invalid token" });
  }

  req.user = await UsersModel.findById(payload.id).select("name email");
  if (!req.user) {
    return res.status(401).json({ message: "Account not found" });
  }
  next();
};

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

// app.get("/addHoldings", (req, res) => {
//   let tempHoldings = [
//     {
//       name: "BHARTIARTL",
//       qty: 2,
//       avg: 538.05,
//       price: 541.15,
//       net: "+0.58%",
//       day: "+2.99%",
//     },
//     {
//       name: "HDFCBANK",
//       qty: 2,
//       avg: 1383.4,
//       price: 1522.35,
//       net: "+10.04%",
//       day: "+0.11%",
//     },
//     {
//       name: "HINDUNILVR",
//       qty: 1,
//       avg: 2335.85,
//       price: 2417.4,
//       net: "+3.49%",
//       day: "+0.21%",
//     },
//     {
//       name: "INFY",
//       qty: 1,
//       avg: 1350.5,
//       price: 1555.45,
//       net: "+15.18%",
//       day: "-1.60%",
//       isLoss: true,
//     },
//     {
//       name: "ITC",
//       qty: 5,
//       avg: 202.0,
//       price: 207.9,
//       net: "+2.92%",
//       day: "+0.80%",
//     },
//     {
//       name: "KPITTECH",
//       qty: 5,
//       avg: 250.3,
//       price: 266.45,
//       net: "+6.45%",
//       day: "+3.54%",
//     },
//     {
//       name: "M&M",
//       qty: 2,
//       avg: 809.9,
//       price: 779.8,
//       net: "-3.72%",
//       day: "-0.01%",
//       isLoss: true,
//     },
//     {
//       name: "RELIANCE",
//       qty: 1,
//       avg: 2193.7,
//       price: 2112.4,
//       net: "-3.71%",
//       day: "+1.44%",
//     },
//     {
//       name: "SBIN",
//       qty: 4,
//       avg: 324.35,
//       price: 430.2,
//       net: "+32.63%",
//       day: "-0.34%",
//       isLoss: true,
//     },
//     {
//       name: "SGBMAY29",
//       qty: 2,
//       avg: 4727.0,
//       price: 4719.0,
//       net: "-0.17%",
//       day: "+0.15%",
//     },
//     {
//       name: "TATAPOWER",
//       qty: 5,
//       avg: 104.2,
//       price: 124.15,
//       net: "+19.15%",
//       day: "-0.24%",
//       isLoss: true,
//     },
//     {
//       name: "TCS",
//       qty: 1,
//       avg: 3041.7,
//       price: 3194.8,
//       net: "+5.03%",
//       day: "-0.25%",
//       isLoss: true,
//     },
//     {
//       name: "WIPRO",
//       qty: 4,
//       avg: 489.3,
//       price: 577.75,
//       net: "+18.08%",
//       day: "+0.32%",
//     },
//   ];

//   tempHoldings.forEach((item) => {
//     let newHolding = new HoldingsModel({
//       name: item.name,
//       qty: item.qty,
//       avg: item.avg,
//       price: item.price,
//       net: item.net,
//       day: item.day,
//     });

//     newHolding.save();
//   });

//   res.send("Done!");
// });

// app.get("/addPositions", (req, res) => {
//   let tempPostions = [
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
//   ];

//   tempPostions.forEach((item) => {
//     let newPosition = new PositionsModel({
//       product: item.product,
//       name: item.name,
//       qty: item.qty,
//       avg: item.avg,
//       price: item.price,
//       net: item.net,
//       day: item.day,
//       isLoss: item.isLoss,
//     });

//     newPosition.save();
//   });

//   res.send("Doneeeeeeeeeeeee!!!!!");
// });

app.get("/verify-token", verifyToken, (req, res) => {
  const { user } = req;
  res.json({ valid: true, user: { id: user.id, name: user.name, email: user.email } });
});

app.post("/logout", (req, res) => {
  res.clearCookie("token", cookieOptions);
  res.sendStatus(204);
});

app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body || {};
  const normalizedEmail = normalizeEmail(email);

  if (typeof name !== "string" || !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      typeof password !== "string" || !password.trim()) {
    return res.status(400).json({ message: "Enter a name, valid email address, and password." });
  }

  if (bcrypt.truncates(password)) {
    return res.status(400).json({ message: "Password must be 72 bytes or fewer." });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await UsersModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    res.status(201).json({ message: "Signup successful" });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }
    throw err;
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Enter your email address and password." });
  }

  const user = await UsersModel.findOne({ email: normalizedEmail });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign({ id: user.id }, jwtSecret, { expiresIn: "1d" });
  res.cookie("token", token, {
    ...cookieOptions,
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.set("Cache-Control", "no-store");
  res.json({
    message: "Login successful",
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.get("/allHoldings", verifyToken, async (req, res) => {
  let allHoldings = await HoldingsModel.find({});
  res.json(allHoldings);
});

app.get("/allPositions", verifyToken, async (req, res) => {
  let allPositions = await PositionsModel.find({});
  res.json(allPositions);
});

app.use("/funds", verifyToken, fundsRouter);

app.get("/orders", verifyToken, async (req, res) => {
  const orders = await OrdersModel.find({ userId: req.user.id })
    .select("name qty price mode")
    .sort({ _id: -1 });
  res.json(orders);
});

app.post("/newOrder", verifyToken, async (req, res) => {
  const { name, qty, price, mode, clientOrderId } = req.body || {};
  const quantity = typeof qty === "number" || typeof qty === "string" ? Number(qty) : NaN;
  const orderPrice = typeof price === "number" || typeof price === "string" ? Number(price) : NaN;

  if (typeof name !== "string" || !name.trim() ||
      !Number.isSafeInteger(quantity) || quantity < 1 ||
      !Number.isFinite(orderPrice) || orderPrice <= 0 ||
      !["BUY", "SELL"].includes(mode)) {
    return res.status(400).json({ message: "Enter a valid instrument, quantity, price, and order type." });
  }

  if (clientOrderId !== undefined &&
      (typeof clientOrderId !== "string" || !/^[a-f\d-]{36}$/i.test(clientOrderId))) {
    return res.status(400).json({ message: "Invalid order reference." });
  }

  const order = {
    name: name.trim(),
    qty: quantity,
    price: orderPrice,
    mode,
  };
  const userId = req.user.id;

  if (clientOrderId) {
    const savedOrder = await OrdersModel.findOneAndUpdate(
      { userId, clientOrderId },
      { $setOnInsert: order },
      { upsert: true, returnDocument: "after" },
    );

    if (Object.keys(order).some((field) => savedOrder[field] !== order[field])) {
      return res.status(409).json({ message: "This order reference is already in use." });
    }
  } else {
    await OrdersModel.create({ userId, ...order });
  }

  res.send("Order Saved");
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: "Invalid request body." });
  }

  console.error("Request failed:", err.name);
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

async function start() {
  if (!url || !jwtSecret) {
    throw new Error("Set MONGO_URL and JWT_SECRET in backend/.env before starting.");
  }

  await mongoose.connect(url, { serverSelectionTimeoutMS: 10000 });
  await Promise.all([UsersModel.init(), OrdersModel.init()]);
  app.listen(PORT, () => console.log(`API listening on port ${PORT}. MongoDB connected.`));
}

start().catch((err) => {
  console.error(url && jwtSecret ? `Backend startup failed: ${err.name}. Check MongoDB connectivity and configuration.` : err.message);
  process.exit(1);
});
