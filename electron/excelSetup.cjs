const { app } = require("electron");
const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

function ensureExcelFile() {
  const excelPath = path.join(app.getPath("userData"), "inventory.xlsx");

  if (fs.existsSync(excelPath)) {
    return excelPath;
  }

  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet([[
      "materialCode",
      "specification",
      "description",
      "materialType",
      "uom",
      "minStockQty",
      "identifiedSupplier",
      "oem",
      "oemPartNumber",
      "consumable",
      "totalQty"
    ]]),
    "MaterialMaster"
  );

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet([[
      "materialCode",
      "batchNumber",
      "qty",
      "expiryDate",
      "createdAt"
    ]]),
    "BatchStock"
  );

  // -------- Request Slips Sheet --------
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.aoa_to_sheet([[
    "slipNumber",
    "requestDateTime",
    "materialCode",
    "specification",
    "materialType",
    "description",
    "identifiedSupplier",
    "oem",   
    "oemPartNumber",
    "uom",
    "requestedQty",
    "purpose",
    "requestedBy"
  ]]),
  "RequestSlips"
);

// -------- Issue History Sheet --------
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.aoa_to_sheet([[
    "slipNumber",
    "requestDateTime",
    "materialCode",
    "specification",
    "materialType",
    "description",
    "identifiedSupplier",
    "oem",   
    "oemPartNumber",
    "uom",
    "requestedQty",
    "purpose",
    "requestedBy",
    "issueDateTime",
    "issuedQty",
    "batchDetails"
  ]]),
  "IssueHistory"
);



  XLSX.writeFile(wb, excelPath);
  return excelPath;
}

module.exports = { ensureExcelFile };
