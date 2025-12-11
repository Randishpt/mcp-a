const express = require('express');
const cors = require('cors');
const app = express();
const PORT_A = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Data Inventaris (Stock & Prices Updated)
const inventory = [
    { name: "buku", stock: 200, price: 30000 },      // Buku: 200 unit @ Rp 30.000
    { name: "pensil", stock: 500, price: 4000 },     // Pensil: 500 unit @ Rp 4.000
    { name: "laptop", stock: 20, price: 7500000 }    // Laptop: 20 unit @ Rp 7.500.000
];

// Endpoint: GET /api/v1/stock?item=buku
app.get('/api/v1/stock', (req, res) => {
    const itemName = req.query.item ? req.query.item.toLowerCase() : '';
    const itemData = inventory.find(i => i.name === itemName);

    if (itemData) {
        res.json({
            status: 'success',
            item: itemData.name,
            stock: itemData.stock,
            price: itemData.price
        });
    } else {
        res.status(404).json({ status: 'error', message: `Stok untuk ${itemName} tidak ditemukan.` });
    }
});

// Endpoint: POST /api/v1/update-stock - Reduce stock after order
app.post('/api/v1/update-stock', (req, res) => {
    const { item, quantity } = req.body;

    if (!item || !quantity) {
        return res.status(400).json({ status: 'error', message: 'Item dan quantity diperlukan' });
    }

    const itemData = inventory.find(i => i.name === item.toLowerCase());

    if (!itemData) {
        return res.status(404).json({ status: 'error', message: `Item ${item} tidak ditemukan` });
    }

    if (itemData.stock < quantity) {
        return res.status(400).json({
            status: 'error',
            message: `Stok tidak cukup. Tersedia: ${itemData.stock}, diminta: ${quantity}`
        });
    }

    // Reduce stock
    itemData.stock -= quantity;

    console.log(`Stock updated: ${item} reduced by ${quantity}, new stock: ${itemData.stock}`);

    res.json({
        status: 'success',
        item: itemData.name,
        oldStock: itemData.stock + quantity,
        newStock: itemData.stock,
        message: `Stok ${item} berhasil dikurangi ${quantity} unit`
    });
});


app.listen(PORT_A, () => {
    console.log(`MCP A Query Server berjalan di port ${PORT_A}`);
});
