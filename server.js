const express = require('express');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const DB_PATH = path.join(__dirname, 'blinkit.db');
const db = new sqlite3.Database(DB_PATH);
const app = express();
const PORT = 3000;

// In-memory map to store category icons
const categoryIcons = new Map([
  ['paan', {
    id: 'paan',
    name: 'Paan Corner',
    imageName: 'category-paan.avif',
    alt: 'Paan Corner'
  }],
  ['dairy', {
    id: 'dairy',
    name: 'Dairy, Bread & Eggs',
    imageName: 'category-dairy.avif',
    alt: 'Dairy, Bread & Eggs'
  }],
  ['fruits', {
    id: 'fruits',
    name: 'Fruits & Vegetables',
    imageName: 'category-fruits.avif',
    alt: 'Fruits & Vegetables'
  }],
  ['drinks', {
    id: 'drinks',
    name: 'Cold Drinks & Juices',
    imageName: 'category-drinks.avif',
    alt: 'Cold Drinks & Juices'
  }],
  ['snacks', {
    id: 'snacks',
    name: 'Snacks & Munchies',
    imageName: 'category-snacks.avif',
    alt: 'Snacks & Munchies'
  }],
  ['breakfast', {
    id: 'breakfast',
    name: 'Breakfast & Instant Food',
    imageName: 'category-breakfast.avif',
    alt: 'Breakfast & Instant Food'
  }],
  ['sweet', {
    id: 'sweet',
    name: 'Sweet Tooth',
    imageName: 'category-sweet.avif',
    alt: 'Sweet Tooth'
  }],
  ['bakery', {
    id: 'bakery',
    name: 'Bakery & Biscuits',
    imageName: 'category-bakery.avif',
    alt: 'Bakery & Biscuits'
  }],
  ['tea', {
    id: 'tea',
    name: 'Tea, Coffee & Health Drink',
    imageName: 'category-tea.avif',
    alt: 'Tea, Coffee & Health Drink'
  }],
  ['grains', {
    id: 'grains',
    name: 'Atta, Rice & Dal',
    imageName: 'category-grains.avif',
    alt: 'Atta, Rice & Dal'
  }]
]);

// In-memory map to store products by category
const productsByCategory = {
  paan: [
    { name: 'Banarasi Paan', img: 'images/category-paan.avif', price: 30, oldPrice: 40, meta: '2 pcs' },
    { name: 'Meetha Paan', img: 'images/category-paan.avif', price: 25, meta: '1 pc' },
    { name: 'Chocolate Paan', img: 'images/category-paan.avif', price: 35, meta: '1 pc' },
  ],
  dairy: [
    { name: 'Aavin Green Magic Pasteurised Fresh Milk', img: 'https://blinkit.com/images/products/300/10000999-2_1.jpg', price: 23, meta: '500 ml' },
    { name: 'Aavin Premium Cow Milk', img: 'https://blinkit.com/images/products/300/10000997-2_1.jpg', price: 22, meta: '500 ml' },
    { name: 'Arokya Full Cream Milk', img: 'https://blinkit.com/images/products/300/10001001-2_1.jpg', price: 38, meta: '500 ml' },
    { name: 'Arokya Toned Milk', img: 'https://blinkit.com/images/products/300/10001002-2_1.jpg', price: 28, meta: '500 ml' },
    { name: 'Amul Moti Toned Milk', img: 'https://blinkit.com/images/products/300/10001003-2_1.jpg', price: 30, meta: '450 ml' },
    { name: 'Amul Gold Milk', img: 'https://blinkit.com/images/products/300/10001004-2_1.jpg', price: 80, meta: '1 ltr' },
    { name: 'Amul Lactose Free Milk', img: 'https://blinkit.com/images/products/300/10001005-2_1.jpg', price: 25, meta: '250 ml' },
  ],
  fruits: [
    { name: 'Fresh Apples', img: 'https://blinkit.com/images/products/300/10000123-2_1.jpg', price: 120, meta: '1 kg' },
    { name: 'Bananas', img: 'https://blinkit.com/images/products/300/10000124-2_1.jpg', price: 40, meta: '1 dozen' },
    { name: 'Oranges', img: 'https://blinkit.com/images/products/300/10000125-2_1.jpg', price: 60, meta: '1 kg' },
  ],
  drinks: [
    { name: 'Coca Cola', img: 'https://blinkit.com/images/products/300/10000200-2_1.jpg', price: 40, meta: '750 ml' },
    { name: 'Pepsi', img: 'https://blinkit.com/images/products/300/10000201-2_1.jpg', price: 38, meta: '750 ml' },
    { name: 'Real Orange Juice', img: 'https://blinkit.com/images/products/300/10000202-2_1.jpg', price: 90, meta: '1 ltr' },
  ],
  snacks: [
    { name: 'Lays Classic Salted', img: 'https://blinkit.com/images/products/300/10000300-2_1.jpg', price: 20, meta: '52 g' },
    { name: 'Kurkure Masala Munch', img: 'https://blinkit.com/images/products/300/10000301-2_1.jpg', price: 20, meta: '55 g' },
    { name: 'Bingo Mad Angles', img: 'https://blinkit.com/images/products/300/10000302-2_1.jpg', price: 25, meta: '60 g' },
  ],
  breakfast: [
    { name: 'Kellogg\'s Corn Flakes', img: 'https://blinkit.com/images/products/300/10000400-2_1.jpg', price: 125, meta: '250 g' },
    { name: 'Quaker Oats', img: 'https://blinkit.com/images/products/300/10000401-2_1.jpg', price: 90, meta: '500 g' },
    { name: 'MTR Instant Upma', img: 'https://blinkit.com/images/products/300/10000402-2_1.jpg', price: 45, meta: '200 g' },
  ],
  sweet: [
    { name: 'Haldiram Rasgulla', img: 'https://blinkit.com/images/products/300/10000500-2_1.jpg', price: 110, meta: '1 kg' },
    { name: 'Bikaji Gulab Jamun', img: 'https://blinkit.com/images/products/300/10000501-2_1.jpg', price: 120, meta: '1 kg' },
    { name: 'Cadbury Dairy Milk', img: 'https://blinkit.com/images/products/300/10000502-2_1.jpg', price: 40, meta: '50 g' },
  ],
  bakery: [
    { name: 'Britannia Bread', img: 'https://blinkit.com/images/products/300/10000600-2_1.jpg', price: 35, meta: '400 g' },
    { name: 'Parle-G Biscuits', img: 'https://blinkit.com/images/products/300/10000601-2_1.jpg', price: 10, meta: '100 g' },
    { name: 'Oreo Cream Biscuits', img: 'https://blinkit.com/images/products/300/10000602-2_1.jpg', price: 30, meta: '120 g' },
  ],
  tea: [
    { name: 'Tata Tea Gold', img: 'https://blinkit.com/images/products/300/10000700-2_1.jpg', price: 120, meta: '250 g' },
    { name: 'Bru Instant Coffee', img: 'https://blinkit.com/images/products/300/10000701-2_1.jpg', price: 90, meta: '100 g' },
    { name: 'Horlicks Health Drink', img: 'https://blinkit.com/images/products/300/10000702-2_1.jpg', price: 150, meta: '500 g' },
  ],
  grains: [
    { name: 'India Gate Basmati Rice', img: 'https://blinkit.com/images/products/300/10000800-2_1.jpg', price: 120, meta: '1 kg' },
    { name: 'Aashirvaad Atta', img: 'https://blinkit.com/images/products/300/10000801-2_1.jpg', price: 60, meta: '1 kg' },
    { name: 'Tata Sampann Dal', img: 'https://blinkit.com/images/products/300/10000802-2_1.jpg', price: 90, meta: '1 kg' },
  ],
};

// Middleware to serve static files
app.use(express.static('.'));

// SQL table creation and initial data
const initialCategories = [
  { id: 'paan', name: 'Paan Corner', imageName: 'category-paan.avif', alt: 'Paan Corner' },
  { id: 'dairy', name: 'Dairy, Bread & Eggs', imageName: 'category-dairy.avif', alt: 'Dairy, Bread & Eggs' },
  { id: 'fruits', name: 'Fruits & Vegetables', imageName: 'category-fruits.avif', alt: 'Fruits & Vegetables' },
  { id: 'drinks', name: 'Cold Drinks & Juices', imageName: 'category-drinks.avif', alt: 'Cold Drinks & Juices' },
  { id: 'snacks', name: 'Snacks & Munchies', imageName: 'category-snacks.avif', alt: 'Snacks & Munchies' },
  { id: 'breakfast', name: 'Breakfast & Instant Food', imageName: 'category-breakfast.avif', alt: 'Breakfast & Instant Food' },
  { id: 'sweet', name: 'Sweet Tooth', imageName: 'category-sweet.avif', alt: 'Sweet Tooth' },
  { id: 'bakery', name: 'Bakery & Biscuits', imageName: 'category-bakery.avif', alt: 'Bakery & Biscuits' },
  { id: 'tea', name: 'Tea, Coffee & Health Drink', imageName: 'category-tea.avif', alt: 'Tea, Coffee & Health Drink' },
  { id: 'grains', name: 'Atta, Rice & Dal', imageName: 'category-grains.avif', alt: 'Atta, Rice & Dal' },
  // New categories
  { id: 'pharmacy', name: 'Pharmacy', imageName: 'pharmacy-promo.avif', alt: 'Pharmacy at your doorstep!' },
  { id: 'petcare', name: 'Pet Care', imageName: 'petcare-promo.avif', alt: 'Pet Care supplies' },
  { id: 'babycare', name: 'Baby Care', imageName: 'babycare-promo.avif', alt: 'Baby Care essentials' },
];

const initialProducts = [
  // Dairy
  { category: 'dairy', name: 'Aavin Green Magic Pasteurised Fresh Milk', img: 'https://blinkit.com/images/products/300/10000999-2_1.jpg', price: 23, meta: '500 ml' },
  { category: 'dairy', name: 'Aavin Premium Cow Milk', img: 'https://blinkit.com/images/products/300/10000997-2_1.jpg', price: 22, meta: '500 ml' },
  { category: 'dairy', name: 'Arokya Full Cream Milk', img: 'https://blinkit.com/images/products/300/10001001-2_1.jpg', price: 38, meta: '500 ml' },
  { category: 'dairy', name: 'Arokya Toned Milk', img: 'https://blinkit.com/images/products/300/10001002-2_1.jpg', price: 28, meta: '500 ml' },
  { category: 'dairy', name: 'Amul Moti Toned Milk', img: 'https://blinkit.com/images/products/300/10001003-2_1.jpg', price: 30, meta: '450 ml' },
  { category: 'dairy', name: 'Amul Gold Milk', img: 'https://blinkit.com/images/products/300/10001004-2_1.jpg', price: 80, meta: '1 ltr' },
  { category: 'dairy', name: 'Amul Lactose Free Milk', img: 'https://blinkit.com/images/products/300/10001005-2_1.jpg', price: 25, meta: '250 ml' },
  // Paan
  { category: 'paan', name: 'Banarasi Paan', img: 'images/category-paan.avif', price: 30, oldPrice: 40, meta: '2 pcs' },
  { category: 'paan', name: 'Meetha Paan', img: 'images/category-paan.avif', price: 25, meta: '1 pc' },
  { category: 'paan', name: 'Chocolate Paan', img: 'images/category-paan.avif', price: 35, meta: '1 pc' },
  // Fruits
  { category: 'fruits', name: 'Fresh Apples', img: 'https://blinkit.com/images/products/300/10000123-2_1.jpg', price: 120, meta: '1 kg' },
  { category: 'fruits', name: 'Bananas', img: 'https://blinkit.com/images/products/300/10000124-2_1.jpg', price: 40, meta: '1 dozen' },
  { category: 'fruits', name: 'Oranges', img: 'https://blinkit.com/images/products/300/10000125-2_1.jpg', price: 60, meta: '1 kg' },
  // Drinks
  { category: 'drinks', name: 'Coca Cola', img: 'https://blinkit.com/images/products/300/10000200-2_1.jpg', price: 40, meta: '750 ml' },
  { category: 'drinks', name: 'Pepsi', img: 'https://blinkit.com/images/products/300/10000201-2_1.jpg', price: 38, meta: '750 ml' },
  { category: 'drinks', name: 'Real Orange Juice', img: 'https://blinkit.com/images/products/300/10000202-2_1.jpg', price: 90, meta: '1 ltr' },
  // Snacks
  { category: 'snacks', name: 'Lays Classic Salted', img: 'https://blinkit.com/images/products/300/10000300-2_1.jpg', price: 20, meta: '52 g' },
  { category: 'snacks', name: 'Kurkure Masala Munch', img: 'https://blinkit.com/images/products/300/10000301-2_1.jpg', price: 20, meta: '55 g' },
  { category: 'snacks', name: 'Bingo Mad Angles', img: 'https://blinkit.com/images/products/300/10000302-2_1.jpg', price: 25, meta: '60 g' },
  // Breakfast
  { category: 'breakfast', name: 'Kellogg\'s Corn Flakes', img: 'https://blinkit.com/images/products/300/10000400-2_1.jpg', price: 125, meta: '250 g' },
  { category: 'breakfast', name: 'Quaker Oats', img: 'https://blinkit.com/images/products/300/10000401-2_1.jpg', price: 90, meta: '500 g' },
  { category: 'breakfast', name: 'MTR Instant Upma', img: 'https://blinkit.com/images/products/300/10000402-2_1.jpg', price: 45, meta: '200 g' },
  // Sweet
  { category: 'sweet', name: 'Haldiram Rasgulla', img: 'https://blinkit.com/images/products/300/10000500-2_1.jpg', price: 110, meta: '1 kg' },
  { category: 'sweet', name: 'Bikaji Gulab Jamun', img: 'https://blinkit.com/images/products/300/10000501-2_1.jpg', price: 120, meta: '1 kg' },
  { category: 'sweet', name: 'Cadbury Dairy Milk', img: 'https://blinkit.com/images/products/300/10000502-2_1.jpg', price: 40, meta: '50 g' },
  // Bakery
  { category: 'bakery', name: 'Britannia Bread', img: 'https://blinkit.com/images/products/300/10000600-2_1.jpg', price: 35, meta: '400 g' },
  { category: 'bakery', name: 'Parle-G Biscuits', img: 'https://blinkit.com/images/products/300/10000601-2_1.jpg', price: 10, meta: '100 g' },
  { category: 'bakery', name: 'Oreo Cream Biscuits', img: 'https://blinkit.com/images/products/300/10000602-2_1.jpg', price: 30, meta: '120 g' },
  // Tea
  { category: 'tea', name: 'Tata Tea Gold', img: 'https://blinkit.com/images/products/300/10000700-2_1.jpg', price: 120, meta: '250 g' },
  { category: 'tea', name: 'Bru Instant Coffee', img: 'https://blinkit.com/images/products/300/10000701-2_1.jpg', price: 90, meta: '100 g' },
  { category: 'tea', name: 'Horlicks Health Drink', img: 'https://blinkit.com/images/products/300/10000702-2_1.jpg', price: 150, meta: '500 g' },
  // Grains
  { category: 'grains', name: 'India Gate Basmati Rice', img: 'https://blinkit.com/images/products/300/10000800-2_1.jpg', price: 120, meta: '1 kg' },
  { category: 'grains', name: 'Aashirvaad Atta', img: 'https://blinkit.com/images/products/300/10000801-2_1.jpg', price: 60, meta: '1 kg' },
  { category: 'grains', name: 'Tata Sampann Dal', img: 'https://blinkit.com/images/products/300/10000802-2_1.jpg', price: 90, meta: '1 kg' },
  // Pharmacy
  { category: 'pharmacy', name: 'Moov Pain Relief Spray', img: 'https://blinkit.com/images/products/300/401176-2_1.jpg', price: 120, meta: '80g' },
  { category: 'pharmacy', name: 'Eno Fruit Salt', img: 'https://blinkit.com/images/products/300/1002342-2_1.jpg', price: 25, meta: '100g' },
  { category: 'pharmacy', name: 'Preganews Pregnancy Test Kit', img: 'https://blinkit.com/images/products/300/1002343-2_1.jpg', price: 50, meta: '1 kit' },
  // Pet Care
  { category: 'petcare', name: 'Pedigree Adult Dog Food', img: 'https://blinkit.com/images/products/300/1002344-2_1.jpg', price: 250, meta: '1.2kg' },
  { category: 'petcare', name: 'IAMS Proactive Health Cat Food', img: 'https://blinkit.com/images/products/300/1002345-2_1.jpg', price: 350, meta: '1kg' },
  { category: 'petcare', name: 'Drools Chicken & Egg Dog Food', img: 'https://blinkit.com/images/products/300/1002346-2_1.jpg', price: 200, meta: '1.2kg' },
  // Baby Care
  { category: 'babycare', name: 'Pampers Active Baby Diapers', img: 'https://blinkit.com/images/products/300/1002347-2_1.jpg', price: 399, meta: 'Pack of 20' },
  { category: 'babycare', name: 'Johnson Baby Powder', img: 'https://blinkit.com/images/products/300/1002348-2_1.jpg', price: 60, meta: '100g' },
  { category: 'babycare', name: 'Huggies Wonder Pants', img: 'https://blinkit.com/images/products/300/1002349-2_1.jpg', price: 420, meta: 'Pack of 22' },
];

// Initialize DB tables and seed data if empty
function initDatabase() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      imageName TEXT NOT NULL,
      alt TEXT
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      img TEXT NOT NULL,
      price REAL NOT NULL,
      oldPrice REAL,
      meta TEXT,
      FOREIGN KEY(category) REFERENCES categories(id)
    )`);
    // Seed categories if empty
    db.get('SELECT COUNT(*) as count FROM categories', (err, row) => {
      if (row && row.count === 0) {
        const stmt = db.prepare('INSERT INTO categories (id, name, imageName, alt) VALUES (?, ?, ?, ?)');
        initialCategories.forEach(cat => stmt.run(cat.id, cat.name, cat.imageName, cat.alt));
        stmt.finalize();
      }
    });
    // Seed products if empty
    db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
      if (row && row.count === 0) {
        const stmt = db.prepare('INSERT INTO products (category, name, img, price, oldPrice, meta) VALUES (?, ?, ?, ?, ?, ?)');
        initialProducts.forEach(prod => stmt.run(prod.category, prod.name, prod.img, prod.price, prod.oldPrice || null, prod.meta || null));
        stmt.finalize();
      }
    });
  });
}
initDatabase();

// Endpoint to get all categories
app.get('/api/categories', (req, res) => {
  db.all('SELECT * FROM categories', (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, error: 'Failed to fetch categories', message: err.message });
    }
    res.json({ success: true, data: rows, count: rows.length });
  });
});

// Endpoint to get a specific category by ID
app.get('/api/categories/:id', (req, res) => {
  db.get('SELECT * FROM categories WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ success: false, error: 'Failed to fetch category', message: err.message });
    }
    if (!row) {
      return res.status(404).json({ success: false, error: 'Category not found', message: `Category with ID '${req.params.id}' does not exist` });
    }
    res.json({ success: true, data: row });
  });
});

// Endpoint to serve category images
app.get('/api/categories/:id/image', (req, res) => {
  try {
    const categoryId = req.params.id;
    const category = categoryIcons.get(categoryId);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found',
        message: `Category with ID '${categoryId}' does not exist`
      });
    }
    
    const imagePath = path.join(__dirname, 'images', category.imageName);
    
    // Check if image file exists
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({
        success: false,
        error: 'Image not found',
        message: `Image file '${category.imageName}' does not exist`
      });
    }
    
    res.sendFile(imagePath);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to serve image',
      message: error.message
    });
  }
});

// Endpoint to add a new category (for future use)
app.post('/api/categories', express.json(), (req, res) => {
  try {
    const { id, name, imageName, alt } = req.body;
    
    if (!id || !name || !imageName) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'id, name, and imageName are required'
      });
    }
    
    if (categoryIcons.has(id)) {
      return res.status(409).json({
        success: false,
        error: 'Category already exists',
        message: `Category with ID '${id}' already exists`
      });
    }
    
    const newCategory = {
      id,
      name,
      imageName,
      alt: alt || name
    };
    
    categoryIcons.set(id, newCategory);
    
    res.status(201).json({
      success: true,
      data: newCategory,
      message: 'Category added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to add category',
      message: error.message
    });
  }
});

// Endpoint to get products by category
app.get('/api/products', (req, res) => {
  const { category } = req.query;
  let sql = 'SELECT * FROM products';
  let params = [];
  if (category) {
    sql += ' WHERE category = ?';
    params.push(category);
  }
  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, error: 'Failed to fetch products', message: err.message });
    }
    res.json({ success: true, data: rows, count: rows.length });
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.send(`
    <h1>BlinkIt Clone API Server</h1>
    <p>Available endpoints:</p>
    <ul>
      <li><strong>GET /api/categories</strong> - Get all categories</li>
      <li><strong>GET /api/categories/:id</strong> - Get specific category</li>
      <li><strong>GET /api/categories/:id/image</strong> - Serve category image</li>
      <li><strong>POST /api/categories</strong> - Add new category</li>
      <li><strong>GET /api/products</strong> - Get products by category</li>
    </ul>
    <p>Server is running on port ${PORT}</p>
  `);
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📁 Serving static files from: ${__dirname}`);
  console.log(`🗂️  Categories loaded: ${categoryIcons.size}`);
  console.log(`\nAvailable categories:`);
  categoryIcons.forEach((category, id) => {
    console.log(`  - ${id}: ${category.name}`);
  });
});

module.exports = app; 