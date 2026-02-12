const { app, BrowserWindow, ipcMain } = require("electron");

app.setName("ITOFF Inventory");

const path = require("path");
const fs = require("fs");

const { ensureExcelFile } = require("./excelSetup.cjs");
const { createRequestSlip } = require("./requestSlipWorker.cjs");
const { adminIssueStock } = require("./adminIssueWorker.cjs");
const { getIssueHistory } = require("./issueHistoryWorker.cjs");


const {
  addMaterialMaster,
  addBatchStock,
  getMaterialMaster,
  getBatchStock,
  generateNextMaterialCode
} = require("./excelWorker.cjs");

let excelPath;

/* ===============================
   CREATE WINDOW
================================ */
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    maximized: true,
     // ✅ APP LOGO HERE
    icon: path.join(__dirname, "assets", "ITOFF_logo.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true
    }
  });

 const isDev = !app.isPackaged;

if (isDev) {
  win.loadURL("http://localhost:5173");
} else {
  win.loadFile(
    path.join(__dirname, "../dist/index.html")
  );
}



  // to open dev tool automatically
  //win.webContents.openDevTools();
}

/* ===============================
   APP READY
================================ */
app.whenReady().then(() => {

  // 1️⃣ Create / Locate Excel
  excelPath = ensureExcelFile();

  /* ===============================
     ADD MATERIAL
  ================================ */
  ipcMain.handle("add-material", async (_, formData) => {
    try {
      addMaterialMaster(excelPath, formData);
      addBatchStock(excelPath, formData);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  });

  /* ===============================
     GET STOCK (FOR MATERIAL CARDS)
  ================================ */
  ipcMain.handle("get-stock", async () => {
    try {
      const masters = getMaterialMaster(excelPath);
      const batches = getBatchStock(excelPath);

      return { ok: true, masters, batches };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  });

  /* ===============================
     ADD STOCK UPDATING
  ================================ */
  ipcMain.handle("add-stock", async (_, formData) => {
    try {
      addBatchStock(excelPath, formData);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  });

  /* ===============================
     CREATE REQUEST SLIP
  ================================ */
  ipcMain.handle("create-request-slip", async (_, data) => {
    try {
      const result = createRequestSlip(excelPath, data);
      return { ok:true, result };
    } catch (err) {
      return { ok:false, message: err.message };
    }
  });

  /* ===============================
     SAVE SLIP PDF (FIXED)
  ================================ */
  ipcMain.handle("save-slip-pdf", async (_, html, slipNumber) => {
  try {

    if (!slipNumber)
      throw new Error("Slip number missing");

    // READ LOGO FROM electron/assets
    // LEFT LOGO
const leftLogoPath =
  path.join(__dirname, "assets", "IndiaTMT_logo.png");

const leftLogoBase64 =
  fs.readFileSync(leftLogoPath).toString("base64");

const leftLogoSrc =
  `data:image/png;base64,${leftLogoBase64}`;

// RIGHT LOGO
const rightLogoPath =
  path.join(__dirname, "assets", "ITOFF_logo.png");

const rightLogoBase64 =
  fs.readFileSync(rightLogoPath).toString("base64");

const rightLogoSrc =
  `data:image/png;base64,${rightLogoBase64}`;

// Inject both logos
const finalHtml =
  html
    .replaceAll("__LEFT_LOGO__", leftLogoSrc)
    .replaceAll("__RIGHT_LOGO__", rightLogoSrc);

    const pdfWin = new BrowserWindow({ show: false });

  const os = require("os");

const tempHtmlPath =
  path.join(os.tmpdir(), `slip_${Date.now()}.html`);

fs.writeFileSync(tempHtmlPath, finalHtml, "utf-8");

await pdfWin.loadFile(tempHtmlPath);


    const pdfData =
      await pdfWin.webContents.printToPDF({
        printBackground: true
      });

    pdfWin.close();

    const dir =
      path.join(
        app.getPath("desktop"),
        "InventorySlips"
      );

    if (!fs.existsSync(dir))
      fs.mkdirSync(dir, { recursive: true });

    const filePath =
      path.join(dir, `${slipNumber}.pdf`);

    fs.writeFileSync(filePath, pdfData);

    return { ok: true, filePath };

  } catch (err) {
    console.error("PDF ERROR:", err);
    return { ok:false, message: err.message };
  }
});

  /* ===============================
     ADMIN ISSUE STOCK
  ================================ */
  ipcMain.handle("admin-issue-stock", async (_, data) => {
    try {
      const result =
        adminIssueStock(
          excelPath,
          data.slipNumber,
          data.issuedQty
        );
      return { ok:true, result };
    } catch (err) {
      return { ok:false, message: err.message };
    }
  });

  /* ===============================
     GET REQUEST SLIP
  ================================ */
  ipcMain.handle("get-request-slip", async (_, slipNo) => {
    try {
      const XLSX = require("xlsx");
      const wb = XLSX.readFile(excelPath);

      const rows =
        XLSX.utils.sheet_to_json(
          wb.Sheets["RequestSlips"],
          { defval: "" }
        );

      const slip =
        rows.find(r => r.slipNumber === slipNo);

      if (!slip)
        return { ok:false, message:"Slip not found" };

      return { ok:true, slip };

    } catch (err) {
      return { ok:false, message: err.message };
    }
  });

  /* ===============================
     GET ALL SLIPS
  ================================ */
  ipcMain.handle("get-all-slips", async () => {
    try {
      const XLSX = require("xlsx");
      const wb = XLSX.readFile(excelPath);

      const rows =
        XLSX.utils.sheet_to_json(
          wb.Sheets["RequestSlips"],
          { defval: "" }
        );

      const slips = rows.map(r => r.slipNumber);

      return { ok:true, slips };

    } catch (err) {
      return { ok:false, message: err.message };
    }
  });

  /* ===============================
     GET NEXT MATERIAL CODE
  ================================ */
  ipcMain.handle("get-next-material-code", async () => {
    try {
      const code =
        generateNextMaterialCode(excelPath);
      return { ok:true, code };
    } catch (err) {
      return { ok:false, message: err.message };
    }
  });

  ipcMain.handle("get-issue-history", async () => {
  try {
    const rows = getIssueHistory(excelPath);
    return { ok: true, rows };
  } catch (err) {
    return { ok: false, message: err.message };
  }
});


  // 2️⃣ Create window
  createWindow();
});

/* ===============================
   MAC CLOSE FIX
================================ */
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
