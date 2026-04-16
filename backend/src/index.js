require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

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
