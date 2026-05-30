const express = require('express');
const loggingMiddleware = require('./middleware/logging');
const vehicleRoutes = require('./routes/vehicle');
const notificationRoutes = require('./routes/notification');

const app = express();
app.use(express.json());


app.use(loggingMiddleware);


app.use('/api', vehicleRoutes);
app.use('/api', notificationRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`[SUCCESS] Microservice cluster running smoothly on port ${PORT}`);
});