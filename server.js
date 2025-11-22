const express = require("express");
const app = express();
app.use(express.json());

// routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/auth', require('./routes/product_service'));


module.exports = app;

// Start server ONLY if not in test mode
if (process.env.NODE_ENV !== "test") {
  const mongoose = require("mongoose");

  mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log("MongoDB Connected");
    app.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`)
    );
  });
}
