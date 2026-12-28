const express = require('express');
const path = require('path');
const weblinks = require('./routes/weblinks');

const app = express();
const PORT = 3000;

app.use(express.json());                          // read JSON request bodies
app.use(express.urlencoded({ extended: true }));  // read form request bodies

app.use('/weblinks', weblinks);                                // API routes
app.use('/docs', express.static(path.join(__dirname, 'doc'))); // apidoc site

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.status === 400 ? 'Invalid JSON body' : 'Server error' });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}/weblinks`);
  console.log(`Documentation on http://localhost:${PORT}/docs`);
});