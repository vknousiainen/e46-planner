const { app, BrowserWindow } = require("electron");
const path = require("path");
const isDev = !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false, // Älä näytä kunnes content on valmis
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Näytä ikkuna vasta kun sisältö on ladattu
  win.once("ready-to-show", () => {
    win.show();
  });

  if (isDev) {
    // Development: Vite dev server
    win.loadURL("http://localhost:5173");
    win.webContents.openDevTools();
  } else {
    // Production: Built files
    const filePath = path.join(__dirname, "dist", "index.html");
    const fileUrl = new URL(`file://${path.resolve(filePath)}`).href;
    console.log("Loading:", fileUrl);
    win.loadURL(fileUrl);
  }

  // Virheiden logitus
  win.webContents.on("did-fail-load", (event, errorCode, errorDescription) => {
    console.error(`Virhe sivun lataamisessa: ${errorCode} - ${errorDescription}`);
  });

  win.webContents.on("crashed", () => {
    console.error("Renderer process crashed");
  });

  process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:", error);
  });
}

app.on("ready", createWindow);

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