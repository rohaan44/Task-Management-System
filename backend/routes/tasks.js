const express = require('express');
const router = express.Router();
const db = require('../db');
const verifyToken = require('../middleware/auth');

router.use(verifyToken);

// Create
router.post('/', (req, res) => {
    const { title, description, status } = req.body;
    if (!title) return res.status(400).json({ message: "Title required" });

    db.run(`INSERT INTO tasks (user_id, title, description, status) VALUES (?,?,?,?)`,
        [req.userId, title, description, status || 'pending'],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            db.get(`SELECT * FROM tasks WHERE id = ?`, [this.lastID], (err, row) => {
                res.status(201).json(row);
            });
        }
    );
});

// List
router.get('/', (req, res) => {
    db.all(`SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC`, [req.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Update
router.put('/:id', (req, res) => {
    const { title, description, status } = req.body;
    const { id } = req.params;

    // Check ownership
    db.get(`SELECT * FROM tasks WHERE id = ? AND user_id = ?`, [id, req.userId], (err, row) => {
        if (!row) return res.status(404).json({ message: "Task not found or unauthorized" });

        db.run(`UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?`,
            [title || row.title, description || row.description, status !== undefined ? status : row.status, id],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });
                db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, updatedRow) => {
                    res.json(updatedRow);
                });
            }
        );
    });
});

// Delete
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM tasks WHERE id = ? AND user_id = ?`, [id, req.userId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ message: "Task not found or unauthorized" });
        res.json({ message: "Deleted successfully" });
    });
});

module.exports = router;
