const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'secret_key';

router.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Missing fields" });

    const hashedPassword = bcrypt.hashSync(password, 8);

    db.run(`INSERT INTO users (name, email, password) VALUES (?,?,?)`, [name, email, hashedPassword], function (err) {
        if (err) return res.status(500).json({ message: "Error registering user", error: err.message });
        const token = jwt.sign({ id: this.lastID }, SECRET, { expiresIn: 86400 });
        res.status(200).json({ auth: true, token, user: { id: this.lastID, name, email } });
    });
});

router.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
        if (err) return res.status(500).json({ message: "Error" });
        if (!user) return res.status(404).json({ message: "User not found" });

        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) return res.status(401).json({ auth: false, token: null });

        const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: 86400 });
        res.status(200).json({ auth: true, token, user: { id: user.id, name: user.name, email: user.email } });
    });
});

module.exports = router;
