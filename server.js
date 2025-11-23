const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const logger = require('./middleware/logger');
const joyasRouter = require('./routes/joyas');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(logger);

app.use('/joyas', joyasRouter);

app.listen(3000, () => console.log('Servidor arriba en http://localhost:3000'));
