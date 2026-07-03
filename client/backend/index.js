const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 4000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');
const JWT_SECRET = process.env.JWT_SECRET || 'ecommerce-local-secret';

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const loadDb = () => {
  if (!fs.existsSync(DB_PATH)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
};

const saveDb = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
};

const ensureDb = () => {
  if (!fs.existsSync(DB_PATH)) {
    const adminPassword = bcrypt.hashSync('Admin123!', 10);
    const userPassword = bcrypt.hashSync('User123!', 10);
    const adminUser = {
      _id: uuidv4(),
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'admin',
      createdAt: new Date().toISOString()
    };
    const normalUser = {
      _id: uuidv4(),
      name: 'Test User',
      email: 'user@example.com',
      password: userPassword,
      role: 'user',
      createdAt: new Date().toISOString()
    };

    const products = [
      {
        _id: uuidv4(),
        name: 'Classic Leather Sneaker',
        description: 'Comfortable leather sneakers with a durable sole and modern look.',
        price: 79.99,
        comparePrice: 99.99,
        images: ['https://images.unsplash.com/photo-1519741491183-3d899c7598a5?q=80&w=1000&auto=format&fit=crop'],
        sizes: ['S', 'M', 'L', 'XL'],
        category: { _id: uuidv4(), name: 'Shoes' },
        stock: 24,
        ratings: { average: 4.7, count: 112 },
        isFeatured: true,
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        _id: uuidv4(),
        name: 'Everyday Classic Tee',
        description: 'Soft cotton t-shirt designed for daily comfort and effortless pairing.',
        price: 29.99,
        comparePrice: 39.99,
        images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop'],
        sizes: ['S', 'M', 'L', 'XL'],
        category: { _id: uuidv4(), name: 'Clothing' },
        stock: 42,
        ratings: { average: 4.8, count: 89 },
        isFeatured: true,
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        _id: uuidv4(),
        name: 'Slim Fit Jeans',
        description: 'Modern slim-fit jeans with a lightweight stretch fabric.',
        price: 59.99,
        images: ['https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=1000&auto=format&fit=crop'],
        sizes: ['S', 'M', 'L', 'XL'],
        category: { _id: uuidv4(), name: 'Clothing' },
        stock: 16,
        ratings: { average: 4.5, count: 64 },
        isFeatured: false,
        isActive: true,
        createdAt: new Date().toISOString()
      }
    ];

    const addresses = [
      {
        _id: uuidv4(),
        userId: normalUser._id,
        type: 'Home',
        street: '3600 Main St',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90064',
        country: 'USA',
        isDefault: true,
        createdAt: new Date().toISOString()
      },
      {
        _id: uuidv4(),
        userId: normalUser._id,
        type: 'Work',
        street: '123 Market Ave',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94103',
        country: 'USA',
        isDefault: false,
        createdAt: new Date().toISOString()
      }
    ];

    const orders = [
      {
        _id: uuidv4(),
        userId: normalUser._id,
        orderNumber: '1001',
        items: [
          {
            _id: uuidv4(),
            product: products[0],
            name: products[0].name,
            quantity: 1,
            price: products[0].price,
            size: 'M'
          },
          {
            _id: uuidv4(),
            product: products[1],
            name: products[1].name,
            quantity: 2,
            price: products[1].price,
            size: 'L'
          }
        ],
        shippingAddress: addresses[0],
        paymentMethod: 'Credit Card',
        paymentStatus: 'paid',
        orderStatus: 'delivered',
        subtotal: products[0].price + products[1].price * 2,
        shippingCost: 7.99,
        tax: 8.22,
        totalAmount: products[0].price + products[1].price * 2 + 7.99 + 8.22,
        notes: 'Leave at the front desk',
        createdAt: new Date().toISOString()
      }
    ];

    const db = {
      users: [adminUser, normalUser],
      products,
      addresses,
      orders
    };
    saveDb(db);
    return db;
  }
  return loadDb();
};

const db = ensureDb();

const findUserByEmail = (email) => db.users.find((user) => user.email.toLowerCase() === email.toLowerCase());

const generateToken = (user) => jwt.sign({ _id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing authorization token' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

app.get('/api/products', (req, res) => {
  const data = loadDb();
  res.json(data.products);
});

app.get('/api/products/:id', (req, res) => {
  const data = loadDb();
  const product = data.products.find((item) => item._id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

app.post('/api/products', (req, res) => {
  const data = loadDb();
  const newProduct = {
    _id: uuidv4(),
    name: req.body.name || 'New Product',
    description: req.body.description || '',
    price: Number(req.body.price) || 0,
    comparePrice: req.body.comparePrice ? Number(req.body.comparePrice) : undefined,
    images: Array.isArray(req.body.images) ? req.body.images : [],
    sizes: Array.isArray(req.body.sizes) ? req.body.sizes : req.body.sizes?.split(',').map((s) => s.trim()) || [],
    category: { _id: uuidv4(), name: req.body.category || 'General' },
    stock: Number(req.body.stock) || 0,
    ratings: { average: 0, count: 0 },
    isFeatured: Boolean(req.body.isFeatured),
    isActive: true,
    createdAt: new Date().toISOString()
  };
  data.products.unshift(newProduct);
  saveDb(data);
  res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
  const data = loadDb();
  const index = data.products.findIndex((item) => item._id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Product not found' });

  const updated = {
    ...data.products[index],
    name: req.body.name || data.products[index].name,
    description: req.body.description || data.products[index].description,
    price: Number(req.body.price) || data.products[index].price,
    comparePrice: req.body.comparePrice ? Number(req.body.comparePrice) : data.products[index].comparePrice,
    images: Array.isArray(req.body.images) ? req.body.images : data.products[index].images,
    sizes: Array.isArray(req.body.sizes) ? req.body.sizes : req.body.sizes?.split(',').map((s) => s.trim()) || data.products[index].sizes,
    category: { _id: data.products[index].category._id, name: req.body.category || data.products[index].category.name },
    stock: Number(req.body.stock) || data.products[index].stock,
    isFeatured: Boolean(req.body.isFeatured)
  };
  data.products[index] = updated;
  saveDb(data);
  res.json(updated);
});

app.delete('/api/products/:id', (req, res) => {
  const data = loadDb();
  data.products = data.products.filter((item) => item._id !== req.params.id);
  saveDb(data);
  res.status(204).end();
});

app.get('/api/orders', (req, res) => {
  const data = loadDb();
  const userId = req.query.userId;
  if (userId) {
    return res.json(data.orders.filter((order) => order.userId === userId));
  }
  res.json(data.orders.map((order) => ({ ...order, user: data.users.find((u) => u._id === order.userId) })));
});

app.get('/api/orders/:id', (req, res) => {
  const data = loadDb();
  const order = data.orders.find((item) => item._id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const user = data.users.find((u) => u._id === order.userId);
  res.json({ ...order, user });
});

app.get('/api/addresses', (req, res) => {
  const data = loadDb();
  const userId = req.query.userId;
  if (!userId) return res.json(data.addresses);
  res.json(data.addresses.filter((item) => item.userId === userId));
});

app.post('/api/addresses', (req, res) => {
  const data = loadDb();
  const address = {
    _id: uuidv4(),
    userId: req.body.userId || data.users[1]._id,
    type: req.body.type || 'Home',
    street: req.body.street || '',
    city: req.body.city || '',
    state: req.body.state || '',
    zipCode: req.body.zipCode || '',
    country: req.body.country || '',
    isDefault: Boolean(req.body.isDefault),
    createdAt: new Date().toISOString()
  };
  if (address.isDefault) {
    data.addresses.forEach((item) => {
      if (item.userId === address.userId) item.isDefault = false;
    });
  }
  data.addresses.unshift(address);
  saveDb(data);
  res.status(201).json(address);
});

app.put('/api/addresses/:id', (req, res) => {
  const data = loadDb();
  const index = data.addresses.findIndex((item) => item._id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Address not found' });
  const address = {
    ...data.addresses[index],
    type: req.body.type || data.addresses[index].type,
    street: req.body.street || data.addresses[index].street,
    city: req.body.city || data.addresses[index].city,
    state: req.body.state || data.addresses[index].state,
    zipCode: req.body.zipCode || data.addresses[index].zipCode,
    country: req.body.country || data.addresses[index].country,
    isDefault: Boolean(req.body.isDefault)
  };
  if (address.isDefault) {
    data.addresses.forEach((item) => {
      if (item.userId === address.userId) item.isDefault = false;
    });
  }
  data.addresses[index] = address;
  saveDb(data);
  res.json(address);
});

app.delete('/api/addresses/:id', (req, res) => {
  const data = loadDb();
  data.addresses = data.addresses.filter((item) => item._id !== req.params.id);
  saveDb(data);
  res.status(204).end();
});

app.get('/api/admin/stats', (req, res) => {
  const data = loadDb();
  const totalRevenue = data.orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  res.json({
    totalUsers: data.users.length,
    totalProducts: data.products.length,
    totalOrders: data.orders.length,
    totalRevenue,
    recentOrders: data.orders.slice(0, 5).map((order) => ({ ...order, user: data.users.find((u) => u._id === order.userId) }))
  });
});

app.get('/api/admin/products', (req, res) => {
  const data = loadDb();
  res.json(data.products);
});

app.get('/api/admin/orders', (req, res) => {
  const data = loadDb();
  res.json(data.orders.map((order) => ({ ...order, user: data.users.find((u) => u._id === order.userId) })));
});

app.post('/api/auth/signup', (req, res) => {
  const data = loadDb();
  const { email, password, firstName, lastName } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  if (findUserByEmail(email)) {
    return res.status(409).json({ message: 'Email already in use' });
  }
  const user = {
    _id: uuidv4(),
    name: `${firstName || 'Customer'} ${lastName || ''}`.trim(),
    email,
    password: bcrypt.hashSync(password, 10),
    role: 'user',
    createdAt: new Date().toISOString()
  };
  data.users.push(user);
  saveDb(data);
  const token = generateToken(user);
  res.json({ token, user: { _id: user._id, email: user.email, name: user.name, role: user.role, createdAt: user.createdAt } });
});

app.post('/api/auth/login', (req, res) => {
  const data = loadDb();
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = findUserByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const token = generateToken(user);
  res.json({ token, user: { _id: user._id, email: user.email, name: user.name, role: user.role, createdAt: user.createdAt } });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const data = loadDb();
  const user = data.users.find((u) => u._id === req.user._id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });
});

app.listen(PORT, () => {
  console.log(`E-commerce backend running at http://localhost:${PORT}`);
});
