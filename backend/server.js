const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'pos_db',
  socketPath: '/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to database!');
  }
});

// GET menu items
app.get('/api/menu', (req, res) => {
  db.query('SELECT * FROM menu_items', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// POST create order
app.post('/api/orders', (req, res) => {
  const { table_number, items, total } = req.body;
  db.query(
    'INSERT INTO orders (table_number, total) VALUES (?, ?)',
    [table_number, total],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      const orderId = result.insertId;
      items.forEach(item => {
        db.query(
          'INSERT INTO order_items (order_id, menu_item_id, quantity) VALUES (?, ?, ?)',
          [orderId, item.id, item.quantity]
        );
      });
      res.json({ success: true, order_id: orderId });
    }
  );
});

// GET all orders
app.get('/api/orders', (req, res) => {
  db.query('SELECT * FROM orders ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// PATCH update order status
app.patch('/api/orders/:id/status', (req, res) => {
  const { status } = req.body;
  db.query(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ success: true });
    }
  );
});

// AI FEATURE — Smart upsell suggestion
app.post('/api/ai/suggest', async (req, res) => {
  const { items } = req.body;
  const itemNames = items.map(i => i.name).join(', ');

  try {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-6',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `A customer at a Malaysian cafe ordered: ${itemNames}. Suggest 1-2 complementary items they might enjoy from this menu: Nasi Lemak, Mee Goreng, Teh Tarik, Iced Milo, Roti Canai, Kopi O. Reply in 1-2 short friendly sentences only.`
        }]
      },
      {
        headers: {
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json'
        }
      }
    );
    res.json({ suggestion: response.data.content[0].text });
  } catch (err) {
    console.error('AI error:', err.message);
    res.status(500).json({ error: 'AI suggestion failed' });
  }
});

// Start server
app.listen(3001, () => console.log('Server running on port 3001'));