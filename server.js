require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./middleware/config/db.js");

const app = express();
connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/user", require("./routes/user"));
app.use("/api/post", require("./routes/post"));

app.listen(5000, () => console.log("Server running on port 5000"));
