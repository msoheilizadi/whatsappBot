const express = require('express');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const app = express();
app.use(express.json());

const CONTACTS_FILE = 'contacts.json';

const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:8080', // Your frontend port
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

// Helper function to read contacts
async function readContacts() {
  try {
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Helper function to save contacts
async function saveContacts(contacts) {
  await fs.writeFile(
    CONTACTS_FILE,
    JSON.stringify(contacts, null, 2),
    'utf8'
  );
}

// Get all contacts
app.get('/api/contacts', async (req, res) => {
  const contacts = await readContacts();
  res.json(contacts);
});

// Create contact
app.post('/api/contacts', async (req, res) => {
  const { name, phone, email, tags } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: 'Name and phone are required' });
  }

  const newContact = {
    id: uuidv4(),
    name,
    phone,
    email,
    tags: tags ? tags.split(',').map(t => t.trim()) : []
  };

  const contacts = await readContacts();
  contacts.push(newContact);
  await saveContacts(contacts);
  res.status(201).json(newContact);
});

// Update contact
app.put('/api/contacts/:id', async (req, res) => {
  const contactId = req.params.id;
  const updates = req.body;

  const contacts = await readContacts();
  const contactIndex = contacts.findIndex(c => c.id === contactId);

  if (contactIndex === -1) {
    return res.status(404).json({ error: 'Contact not found' });
  }

  const updatedContact = {
    ...contacts[contactIndex],
    ...updates
  };

  contacts[contactIndex] = updatedContact;
  await saveContacts(contacts);
  res.json(updatedContact);
});

// Delete contact
app.delete('/api/contacts/:id', async (req, res) => {
  const contactId = req.params.id;

  const contacts = await readContacts();
  const filteredContacts = contacts.filter(c => c.id !== contactId);

  if (contacts.length === filteredContacts.length) {
    return res.status(404).json({ error: 'Contact not found' });
  }

  await saveContacts(filteredContacts);
  res.status(204).end();
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});