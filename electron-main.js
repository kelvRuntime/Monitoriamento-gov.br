import { app, BrowserWindow } from "electron";
import express from "express";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setupWebSocket } from "./server/websocket.js";

const appDirectory = path.dirname(fileURLToPath(import.meta.url));
const webApp = express();
const server = createServer(webApp);
let mainWindow;

webApp.use(express.static(path.join(appDirectory, "dist")));
webApp.use(express.static(path.join(appDirectory, "public")));
webApp.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(appDirectory, "dist", "index.html"));
});

setupWebSocket(server);

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    icon: path.join(appDirectory, "public", "css", "assets", "icon.png"),

    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Desktop server is not listening on a TCP port.");
  }
  mainWindow.loadURL(`http://127.0.0.1:${address.port}`);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app
  .whenReady()
  .then(() => {
    server.on("error", (error) => {
      console.error("Failed to start desktop server:", error);
      app.quit();
    });
    server.listen(0, "127.0.0.1", createWindow);
  })
  .catch((error) => {
    console.error("Failed to start desktop application:", error);
    app.quit();
  });

app.on("before-quit", () => {
  server.close();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
