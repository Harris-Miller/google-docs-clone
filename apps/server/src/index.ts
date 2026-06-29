import { serve } from "@hono/node-server";
import { createServer } from "node:http";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { WebSocketServer } from "ws";
import { getRepo } from "./automerge/repo.js";
import { db } from "./db/index.js";
import { createApp } from "./routes/index.js";

const port = Number(process.env.PORT ?? 3001);

await migrate(db, { migrationsFolder: "./drizzle" });

const wss = new WebSocketServer({ noServer: true });
const app = createApp(wss);

await getRepo(wss);

const server = serve(
  {
    fetch: app.fetch,
    port,
    createServer,
  },
  (info) => {
    console.log(`Server listening on http://localhost:${info.port}`);
  },
);

server.on("upgrade", (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit("connection", ws, request);
  });
});
