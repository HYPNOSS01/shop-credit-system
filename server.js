const express = require("express");
const cors = require("cors");
const path = require("path");
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve static files from the 'client' directory
app.use(express.static(path.join(__dirname, "../client")));

const customerRoutes = require("./routes/customers");
const debtRoutes = require("./routes/debts");

app.use("/customers", customerRoutes);
app.use("/debts", debtRoutes);

// Catch-all to serve index.html for any other routes (important for SPAs)
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});