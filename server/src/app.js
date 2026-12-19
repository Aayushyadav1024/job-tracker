const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/healthRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', healthRoutes);

module.exports = app;
const applicationRoutes = require("./routes/applicationRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// ...after the health route:
app.use("/api/applications", applicationRoutes);

// ...at the very bottom, before module.exports:
app.use(notFound);
app.use(errorHandler);
