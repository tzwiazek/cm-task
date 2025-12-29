import type { Server } from "node:http";
import { createApp } from "./infrastructure/http/app.ts";
import { initializeDatabase, seedCustomers } from "./infrastructure/persistence/database.ts";

const PORT = Number(process.env.PORT) || 3000;
const DB_PATH = process.env.DB_PATH || "./data/db.json";

let server: Server | null = null;
let isShuttingDown = false;

async function main(): Promise<void> {
  const db = await initializeDatabase(DB_PATH);
  await seedCustomers(db);

  const app = createApp(db);

  server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

function gracefulShutdown(signal: string): void {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n${signal} received. Starting graceful shutdown...`);

  if (!server) {
    process.exit(0);
  }

  server.close((err) => {
    if (err) {
      console.error("Error during shutdown:", err);
      process.exit(1);
    }

    console.log("Server closed. Exiting process.");
    process.exit(0);
  });

  setTimeout(() => {
    console.error("Forced shutdown due to timeout");
    process.exit(1);
  }, 10000).unref();
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  gracefulShutdown("unhandledRejection");
});

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
