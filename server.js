const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/register', async (req, res) => {
    const { email, password_hash, full_name, phone } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO users (email, password_hash, full_name, phone) VALUES ($1, $2, $3, $4) RETURNING id, email, full_name',
            [email, password_hash, full_name, phone]
        );
        res.json({ success: true, user: result.rows[0] });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password_hash } = req.body;
    try {
        const result = await pool.query(
            'SELECT id, email, full_name, phone FROM users WHERE email = $1 AND password_hash = $2',
            [email, password_hash]
        );
        if (result.rows.length === 0) {
            res.status(401).json({ error: 'Неверный email или пароль' });
        } else {
            res.json({ success: true, user: result.rows[0] });
        }
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/cart/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        const result = await pool.query(
            'SELECT * FROM cart WHERE user_id = $1',
            [userId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/cart', async (req, res) => {
    const { user_id, items } = req.body;
    try {
        await pool.query('DELETE FROM cart WHERE user_id = $1', [user_id]);
        for (const item of items) {
            await pool.query(
                'INSERT INTO cart (user_id, product_id, quantity) VALUES ($1, $2, $3)',
                [user_id, item.product_id, item.quantity]
            );
        }
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Сервер работает на порту ${PORT}`);
});
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// 👇 ДОБАВЬ ЭТО
pool.connect()
  .then(() => console.log('DB connected'))
  .catch(err => console.error('DB connection error:', err));

app.get('/', (req, res) => {
    res.send('API is running');
});

// 👇 ДОБАВЬ ЭТО
app.get('/api/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message || 'DB error' });
    }
});
