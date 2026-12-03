import { app, BrowserWindow } from "electron";
import { createServer } from "node:http";
import { setupWebSocket } from "./server/websocket.js";
import { createServer as createViteServer } from "vite";

let mainWindow;
let backendServer;
let viteServer;

function createWindow(url) {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL(url);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

async function startBackend() {
  backendServer = createServer();
  setupWebSocket(backendServer);

  await new Promise((resolve, reject) => {
    backendServer.once("error", reject);
    backendServer.listen(3000, "127.0.0.1", resolve);
  });
}

async function startApp() {
  await startBackend();

  viteServer = await createViteServer({
    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,
    },
  });
  await viteServer.listen();

  createWindow(viteServer.resolvedUrls.local[0]);
}

app.whenReady().then(startApp).catch((error) => {
  console.error("Failed to start desktop application:", error);
  app.quit();
});

app.on("before-quit", () => {
  void viteServer?.close();
  backendServer?.close();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    if (viteServer?.resolvedUrls.local[0]) {
      createWindow(viteServer.resolvedUrls.local[0]);
    }
  }
});
