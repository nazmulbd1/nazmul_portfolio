// Long-running server entry point (local development, Render, or any host that
// keeps a process alive).
//
// Boot order:
//   1. Load and validate environment variables (src/config/env.js).
//   2. Connect to MongoDB.
//   3. Start Express and listen for requests.
//
// On Vercel the platform runs the serverless handler in api/index.js instead,
// so this file is only used when Node is started directly (`npm start`).

const env = require("./src/config/env");
const connectDatabase = require("./src/config/db");
const app = require("./src/app");

async function start() {
  try {
    await connectDatabase();

    app.listen(env.port, () => {
      console.log(`API running on http://localhost:${env.port}/api`);
      console.log(`Allowed frontend origins: ${env.clientUrls.join(", ")}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
