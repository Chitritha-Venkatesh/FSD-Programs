const express = require('express');
const app = express();
app.use(express.json());
app.get('/', (req, res) => {
    res.send('Hello, Express!');
});
const products = [
    { id: 1, name: 'mi' },
    { id: 2, name: 'iphone' },
    { id: 3, name: 'oppo' }
];
app.get('/products', (req, res) => {
    res.send(products);
});
app.get('/products/:id', (req, res) => {
    res.send(products.filter(p => p.id == req.params.id));
});
app.post('/addproducts', (req, res) => {
    const product = req.body;
    products.push(product);
    res.send(product);
});
app.put('/updateproducts/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);
    Object.assign(product, req.body);
    res.send(product);
});
app.delete('/deleteproducts/:id', (req, res) => {
    const index = products.findIndex(p => p.id == req.params.id);
    res.send(products.splice(index, 1));
});
app.listen(3000, () => {
    console.log('Server running on port 3000');
});