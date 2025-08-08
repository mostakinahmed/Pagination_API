const express = require("express");
const app = express();
const mongoose = require("mongoose");
const port = 3000;

const path = require("path");
const bodyParser = require("body-parser");
const { log } = require("console");
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));

//connect mongodb
mongoose
  .connect("mongodb://127.0.0.1:27017/pagination")
  .then(() => console.log("✅ Database connected"))
  .catch((err) => console.error("❌ DB connection error:", err));

// Schema & Model
const PostSchema = new mongoose.Schema({
  name: String,
  price: Number,
  age: Number,
});
const datamodel = mongoose.model("datamodel", PostSchema);

// Renders homepage
app.get("/", (req, res) => {
  res.render("index");
});

// Renders empty products page
app.get("/products", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalCount = await datamodel.countDocuments();
    const totalPages = Math.ceil(totalCount / limit);

    const products = await datamodel
      .find()
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    const startingIndex = (page - 1) * limit;

    //console.log("Products fetched:", products[0].price);
    res.render("products", {
      startingIndex,
      products,
      currentPage: page,
      totalPages,
      limit,
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).send("Something went wrong");
  }
});

// app.post("/", async (req, res) => {
//   await datamodel.insertMany(data);

//   console.log("Data inserted successfully");
//   res.render("products"); // or res.send("Products Page")
// });

// app.get("/products", async (req, res) => {
//   try {
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 5;
//     const skip = (page - 1) * limit;

//     const posts = await datamodel
//       .find()
//       .skip(skip)
//       .limit(limit)
//       .sort({ date: -1 }); // latest first

//     const total = await datamodel.countDocuments();
//     const totalPages = Math.ceil(total / limit);

//     res.status(200).send({
//       currentPage: page,
//       totalPages,
//       totalItems: total,
//       posts,
//     });
//   } catch (err) {
//     res
//       .status(500)
//       .send({ error: "❌ Failed to fetch posts", details: err.message });
//   }
// });

app.listen(3000, () => {
  console.log("Server is running.......");
});
