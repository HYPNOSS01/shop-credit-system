const express = require("express");
const router = express.Router();

const db = require("../db");


// เพิ่มรายการค้าง
router.post("/", (req, res) => {

    const {
        customer_id,
        item_name,
        amount,
        note
    } = req.body;

    const sql = `
        INSERT INTO debts
        (customer_id, item_name, amount, note)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [customer_id, item_name, amount, note],
        (err, result) => {

            if(err){
                return res.status(500).json(err);
            }

            res.json({
                message: "Debt Added"
            });

        }
    );

});


// ดูรายการทั้งหมด
router.get("/", (req, res) => {

    const sql = `
        SELECT
            debts.*,
            customers.name AS customer_name
        FROM debts
        JOIN customers
        ON debts.customer_id = customers.id
    `;

    db.query(sql, (err, result) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json(result);

    });

});

module.exports = router;