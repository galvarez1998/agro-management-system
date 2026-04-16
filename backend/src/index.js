require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const app = express();

app.use(cors());
app.use(express.json());

// General API rate limit: 200 req / 15 min per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

// Stricter limit for auth endpoints: 20 req / 15 min per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts, please try again later.' },
});

app.use('/api/auth', authLimiter);
app.use('/api/', apiLimiter);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/farms', require('./routes/farms'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/porcinos', require('./routes/porcinos'));
app.use('/api/aves', require('./routes/aves'));
app.use('/api/piscicultura', require('./routes/piscicultura'));
app.use('/api/ganado', require('./routes/ganado'));
app.use('/api/apicultura', require('./routes/apicultura'));
app.use('/api/financiero', require('./routes/financiero'));

app.use(require('./middleware/errorHandler'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
module.exports = app;
