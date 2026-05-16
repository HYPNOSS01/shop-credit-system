const express = require("express");
const router = express.Router();
const db = require("../db");


// เพิ่มลูกค้า
router.post("/", (req, res) => {

    const { name, phone, address } = req.body;

    const sql = `
        INSERT INTO customers(name, phone, address)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [name, phone, address], (err, result) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json({
            message: "Customer Added"
        });

    });

});


// ดึงลูกค้าทั้งหมด
router.get("/", (req, res) => {

    db.query("SELECT * FROM customers", (err, result) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json(result);

    });

});

module.exports = router;