const XLSX = require("xlsx");
const { writeSheetWithHeaders } = require("./utils.cjs");
const { roundByUOM } = require("./utils/rounding.cjs");


// /* ===============================
//    ROUND TO 3 DECIMALS // commented because this logic is added in utils/rounding.cjs file
// ================================ */
// function round3(num) {
//   return Math.round(num * 1000) / 1000;
// }

/* ===============================
   ADMIN ISSUE STOCK USING SLIP
================================ */
function adminIssueStock(excelPath, slipNumber, issuedQty) {

  const wb = XLSX.readFile(excelPath);

  /* ---------- Load Sheets ---------- */

  const requestRows =
    XLSX.utils.sheet_to_json(
      wb.Sheets["RequestSlips"], { defval: "" }
    );

  const batchRows =
    XLSX.utils.sheet_to_json(
      wb.Sheets["BatchStock"], { defval: "" }
    );

  const masterRows =
    XLSX.utils.sheet_to_json(
      wb.Sheets["MaterialMaster"], { defval: "" }
    );

  let historyRows = [];
  if (wb.Sheets["IssueHistory"]) {
    historyRows =
      XLSX.utils.sheet_to_json(
        wb.Sheets["IssueHistory"], { defval: "" }
      );
  }

  /* ---------- Find Slip ---------- */

  const slip =
    requestRows.find(s => s.slipNumber === slipNumber);

  if (!slip)
    throw new Error("Slip not found");

  const materialCode = slip.materialCode;

  /* ---------- FIFO BATCH SELECTION ---------- */

  const batches =
    batchRows
      .filter(b => b.materialCode === materialCode)
      .sort(
        (a, b) => new Date(a.expiryDate) - new Date(b.expiryDate)
      );

  let remaining = Number(issuedQty);
  const allocations = [];

  for (const b of batches) {

    if (remaining === 0) break;

    const take =
      Math.min(Number(b.qty), remaining);
      

    allocations.push({
      batchNumber: b.batchNumber,
      expiryDate: b.expiryDate,
      qty: take
    });

    // ✅ rounded subtraction
    b.qty = roundByUOM(
  Number(b.qty) - take,
  b.uom
);

remaining = roundByUOM(
  remaining - take,
  slip.uom
);

  }

  if (remaining > 0)
    throw new Error("Insufficient stock");

  /* ---------- Update BatchStock ---------- */

  const updatedBatchRows =
    batchRows.filter(b => Number(b.qty) > 0)


  /* ---------- Update Master TotalQty ---------- */

  const total =
  updatedBatchRows
    .filter(b => b.materialCode === materialCode)
    .reduce((s, b) => s + Number(b.qty), 0);

const newTotal = roundByUOM(total, slip.uom);


  const mat =
    masterRows.find(m => m.materialCode === materialCode);

  if (mat) mat.totalQty = newTotal;

  /* ---------- Store History ---------- */

  const batchDetails =
    allocations.map(a =>
      `${a.batchNumber}:${a.qty}(${a.expiryDate})`
    ).join(", ");

  historyRows.push({
    slipNumber: slip.slipNumber,
    requestDateTime: slip.requestDateTime,
    materialCode: slip.materialCode,
    specification: slip.specification,
    materialType: slip.materialType,
    description: slip.description,
    identifiedSupplier: slip.identifiedSupplier,
    oem: slip.oem,
    oemPartNumber: slip.oemPartNumber,
    uom: slip.uom,
    requestedQty: slip.requestedQty,
    purpose: slip.purpose,
    requestedBy: slip.requestedBy,
    issueDateTime: new Date().toISOString(),
    issuedQty: roundByUOM(issuedQty, slip.uom),
    batchDetails
  });

  /* ---------- REMOVE SLIP FROM REQUEST SHEET ---------- */

const updatedRequestRows =
  requestRows.filter(
    r => r.slipNumber !== slipNumber
  );

writeSheetWithHeaders(
  wb,
  "RequestSlips",
  updatedRequestRows,
  [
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
  ]
);


  /* ---------- Write Back ---------- */

 writeSheetWithHeaders(
  wb,
  "BatchStock",
  updatedBatchRows,
  [
    "materialCode",
    "batchNumber",
    "qty",
    "expiryDate",
    "createdAt"
  ]
);


 writeSheetWithHeaders(
  wb,
  "MaterialMaster",
  masterRows,
  [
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
  ]
);


  writeSheetWithHeaders(
  wb,
  "IssueHistory",
  historyRows,
  [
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
  ]
);


  XLSX.writeFile(wb, excelPath);

  return { allocations, newTotal };
}

module.exports = { adminIssueStock };
