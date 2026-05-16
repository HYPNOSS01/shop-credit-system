const mysql = require("mysql2");
require('dotenv').config();

const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "rootroot",
    database: process.env.DB_NAME || "shop_credit",
    port: process.env.DB_PORT || 3306
});

db.connect((err) => {
    if(err){
        console.error("Database Connection Error: ", err);
    } else {
        console.log("MySQL Connected to " + (process.env.DB_NAME || "local database"));
    }
});

module.exports = db;