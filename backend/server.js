const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let items = [
  { id: 1, name: 'Laptop', description: 'Workstation laptop' },
  { id: 2, name: 'Mouse', description: 'Wireless mouse' },
  { id: 3, name: 'Monitor', description: '27 inch display' }
];

let nextId = 4;

app.get('/api/items', (req, res) => {
  res.json(items);
});

app.get('/api/items/:id', (req, res) => {
  const item = items.find((entry) => entry.id === Number(req.params.id));

  if (!item) {
    return res.status(404).json({ message: 'Item not found' });
  }

  return res.json(item);
});

app.post('/api/items', (req, res) => {
  const { name, description } = req.body;

  if (!name || !description) {
    return res.status(400).json({ message: 'Name and description are required' });
  }

  const newItem = {
    id: nextId++,
    name,
    description
  };

  items.push(newItem);
  return res.status(201).json(newItem);
});

app.put('/api/items/:id', (req, res) => {
  const itemIndex = items.findIndex((entry) => entry.id === Number(req.params.id));

  if (itemIndex === -1) {
    return res.status(404).json({ message: 'Item not found' });
  }

  const { name, description } = req.body;

  if (!name || !description) {
    return res.status(400).json({ message: 'Name and description are required' });
  }

  items[itemIndex] = {
    ...items[itemIndex],
    name,
    description
  };

  return res.json(items[itemIndex]);
});

app.delete('/api/items/:id', (req, res) => {
  const itemIndex = items.findIndex((entry) => entry.id === Number(req.params.id));

  if (itemIndex === -1) {
    return res.status(404).json({ message: 'Item not found' });
  }

  items.splice(itemIndex, 1);
  return res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
