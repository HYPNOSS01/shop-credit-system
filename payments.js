const express = require("express");
const router = express.Router();
const db = require("../db");

router.post("/", (req, res) => {

    const {
        debt_id,
        amount
    } = req.body;

    const sql = `
        INSERT INTO payments(debt_id, amount)
        VALUES (?, ?)
    `;

    db.query(sql, [debt_id, amount], (err, result) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json({
            message: "Payment Added"
        });

    });

});

module.exports = router;