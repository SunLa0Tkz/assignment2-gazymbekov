const express = require('express');
const { RESOURCE } = require('./config');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const infoRoutes = require('./routes/info.routes');
const contactsRoutes = require('./routes/contacts.routes');

const app = express();

// order matters
app.use(requestId);
app.use(logger);
app.use(express.json());

app.use('/', infoRoutes);
app.use(`/api/${RESOURCE}`, contactsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
