require('dotenv').config(); // MUST be at top

const express = require('express');
const cors = require('cors');

const recordsRoutes = require('./routes/records');

const app = express();

// 🔧 Middleware
app.use(cors());
app.use(express.json());

// 🔍 Debug (you can remove later)
console.log("ENV PORT:", process.env.PORT);

// 🔗 Routes
app.use('/api', recordsRoutes);

// 🧪 Test route
app.get('/', (req, res) => {
  res.send('EMR Backend Running');
});

// 🔥 FIXED PORT HANDLING
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});