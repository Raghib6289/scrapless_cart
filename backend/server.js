import { connectDB } from "./src/config/db.js";
import { env } from "./src/config/env.js";
import app from "./src/app.js";
import { seedDatabase } from "./src/utils/seedData.js";

async function startServer() {
  await connectDB();

  const seedResult = await seedDatabase({ force: false });
  if (!seedResult.skipped) {
    console.log("Empty database detected — auto-seeded initial inventory and demo accounts.");
  }

  app.listen(env.port, () => {
    console.log(`SCRAPLESS-CART backend listening on http://localhost:${env.port}`);
  });
}

startServer();
