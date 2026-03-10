const express = require('express');
const app = express();
const port = 3000;

// Middleware to parse JSON request bodies
app.use(express.json());

// Middleware to log HTTP method and path
app.use((req, res, next) => {
    console.log(`[${req.method}] ${req.path}`);
    next();
});

// In-memory product data
let products = [
    { id: 1, name: 'Laptop', price: 999.99, category: 'electronics', inStock: true },
    { id: 2, name: 'Smartphone', price: 699.99, category: 'electronics', inStock: true },
    { id: 3, name: 'Headphones', price: 99.99, category: 'electronics', inStock: false },
    { id: 4, name: 'T-shirt', price: 19.99, category: 'clothing', inStock: true },
    { id: 5, name: 'Jeans', price: 49.99, category: 'clothing', inStock: true },
    { id: 6, name: 'Shoes', price: 79.99, category: 'footwear', inStock: false },
    { id: 7, name: 'Watch', price: 149.99, category: 'accessories', inStock: true },
    { id: 8, name: 'Backpack', price: 39.99, category: 'accessories', inStock: true }
];

// Helper function to validate product data
const validateProduct = (product) => {
    const errors = [];
    
    if (!product.name || typeof product.name !== 'string') {
        errors.push('Name is required and must be a string');
    }
    
    if (!product.price || typeof product.price !== 'number' || product.price <= 0) {
        errors.push('Price is required and must be a positive number');
    }
    
    if (!product.category || typeof product.category !== 'string') {
        errors.push('Category is required and must be a string');
    }
    
    if (product.inStock === undefined || typeof product.inStock !== 'boolean') {
        errors.push('inStock is required and must be a boolean');
    }
    
    return errors;
};

// GET /products - Retrieve all products with optional filtering
app.get('/products', (req, res) => {
    try {
        let filteredProducts = [...products];
        const { category, maxPrice, inStock } = req.query;
        
        // Filter by category
        if (category) {
            filteredProducts = filteredProducts.filter(
                product => product.category.toLowerCase() === category.toLowerCase()
            );
        }
        
        // Filter by maxPrice
        if (maxPrice) {
            const price = parseFloat(maxPrice);
            if (isNaN(price)) {
                return res.status(400).json({ 
                    error: 'Invalid maxPrice parameter. Must be a number.' 
                });
            }
            filteredProducts = filteredProducts.filter(
                product => product.price <= price
            );
        }
        
        // Filter by inStock
        if (inStock !== undefined) {
            if (inStock !== 'true' && inStock !== 'false') {
                return res.status(400).json({ 
                    error: 'Invalid inStock parameter. Must be "true" or "false".' 
                });
            }
            const inStockBool = inStock === 'true';
            filteredProducts = filteredProducts.filter(
                product => product.inStock === inStockBool
            );
        }
        
        res.json(filteredProducts);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /products/:id - Retrieve a specific product by ID
app.get('/products/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid product ID. Must be a number.' });
        }
        
        const product = products.find(p => p.id === id);
        
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ error: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /products - Add a new product
app.post('/products', (req, res) => {
    try {
        const newProduct = req.body;
        
        // Validate product data
        const errors = validateProduct(newProduct);
        
        if (errors.length > 0) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors 
            });
        }
        
        // Check for duplicate name
        const existingProduct = products.find(
            p => p.name.toLowerCase() === newProduct.name.toLowerCase()
        );
        
        if (existingProduct) {
            return res.status(400).json({ 
                error: 'Product with this name already exists' 
            });
        }
        
        // Generate new ID
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        
        const productToAdd = {
            id: newId,
            ...newProduct
        };
        
        products.push(productToAdd);
        
        res.status(201).json({
            message: 'Product added successfully',
            product: productToAdd
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Handle 404 - Route not found - CORRECTED VERSION
app.use((req, res, next) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(port, () => {
    console.log(`Product Catalog API running at http://localhost:${port}`);
    console.log('Available endpoints:');
    console.log('  GET    /products');
    console.log('  GET    /products/:id');
    console.log('  POST   /products');
});