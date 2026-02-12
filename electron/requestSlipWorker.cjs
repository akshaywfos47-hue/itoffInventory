const XLSX = require("xlsx");
const { writeSheetWithHeaders } = require("./utils.cjs");


/* ===============================
   CREATE REQUEST SLIP
================================ */
function createRequestSlip(excelPath, formData) {

  const wb = XLSX.readFile(excelPath);

  const requestRows =
  XLSX.utils.sheet_to_json(
    wb.Sheets["RequestSlips"],
    { defval: "" }
  );

let historyRows = [];
if (wb.Sheets["IssueHistory"]) {
  historyRows =
    XLSX.utils.sheet_to_json(
      wb.Sheets["IssueHistory"],
      { defval: "" }
    );
}

const allRows = [...requestRows, ...historyRows];


  /* ---------- Generate Slip Number ---------- */

  const today = new Date();

const mm = String(today.getMonth() + 1).padStart(2, "0");
const dd = String(today.getDate()).padStart(2, "0");

/* prefix for today */
const prefix = `SL-${mm}${dd}`;

/* count existing slips of today */


  const todayCount =
  allRows.filter(r =>
    r.slipNumber?.startsWith(prefix)
  ).length + 1;


/* generate slip number */
const slipNumber =
  `${prefix}-${String(todayCount).padStart(3, "0")}`;


  /* ---------- Store Slip ---------- */

  requestRows.push({
    slipNumber,
    requestDateTime: new Date().toISOString(),
    materialCode: formData.materialCode,
    specification: formData.specification,
    materialType: formData.materialType,
    description: formData.description,
    identifiedSupplier: formData.identifiedSupplier,
    oem: formData.oem, 
    oemPartNumber: formData.oemPartNumber,
    uom: formData.uom,
    requestedQty: Number(formData.requestedQty),
    purpose: formData.purpose,
    requestedBy: formData.requestedBy

  });

  writeSheetWithHeaders(
  wb,
  "RequestSlips",
  requestRows,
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


  XLSX.writeFile(wb, excelPath);

  return { slipNumber };
}

module.exports = { createRequestSlip };
