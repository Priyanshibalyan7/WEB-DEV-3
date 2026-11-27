require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api', require('./routes/apiRoutes'));

app.use(notFound);
app.use(errorHandler);

connectDB().then(() => app.listen(process.env.PORT, () => console.log('Server on ' + process.env.PORT)))
  .catch((e) => { console.error(e); process.exit(1); });
