// MongoDB connection helper.
// Called once when the server boots (see index.js). Mongoose keeps a global
// connection pool, so we connect a single time and reuse it everywhere.

const mongoose = require("mongoose");
const env = require("./env");

async function connectDatabase() {
  // `strictQuery` silences a deprecation warning and keeps queries strict.
  mongoose.set("strictQuery", true);

  await mongoose.connect(env.mongoUri);
  console.log("MongoDB connected");
}

module.exports = connectDatabase;
