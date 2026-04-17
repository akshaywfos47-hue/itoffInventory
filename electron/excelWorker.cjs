const XLSX = require("xlsx");
const { roundByUOM } = require("./utils/rounding.cjs");

/* ===============================
   ADD MATERIAL MASTER
================================ */
function addMaterialMaster(excelPath, formData) {
  const wb = XLSX.readFile(excelPath);

  const sheet = wb.Sheets["MaterialMaster"];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  const exists = rows.some(
    (r) => r.materialCode === formData.internalMaterialCode
  );

  if (exists) {
    throw new Error("Material Code already exists");
  }

  rows.push({
    materialCode: formData.internalMaterialCode,
    specification: formData.specification,
    description: formData.description,
    materialType: formData.materialType,
    uom: formData.uom,
    minStockQty: formData.minStockQty,
    identifiedSupplier: formData.identifiedSupplier,
    oem: formData.oem,
    oemPartNumber: formData.oemPartNumber,
    consumable: formData.consumable,
    totalQty: roundByUOM(
  formData.qty,
  formData.uom
)

  });

  wb.Sheets["MaterialMaster"] =
    XLSX.utils.json_to_sheet(rows);

  XLSX.writeFile(wb, excelPath);
}

/* ===============================
   ADD BATCH STOCK
================================ */
function addBatchStock(excelPath, formData) {

  const materialCode =
    formData.materialCode || formData.internalMaterialCode;

  const wb = XLSX.readFile(excelPath);

  // ---------- Batch Sheet ----------
  const batchSheet = wb.Sheets["BatchStock"];
  const batchRows =
    XLSX.utils.sheet_to_json(batchSheet, { defval: "" });

  batchRows.push({
    materialCode: materialCode,
    batchNumber: formData.batchNumber,
    qty: roundByUOM(formData.qty, formData.uom),
    expiryDate: formData.expiryDate,
    createdAt: new Date().toISOString()
  });

  wb.Sheets["BatchStock"] =
    XLSX.utils.json_to_sheet(batchRows);

  // ---------- Master Sheet ----------
  const masterSheet = wb.Sheets["MaterialMaster"];
  const masterRows =
    XLSX.utils.sheet_to_json(masterSheet, { defval: "" });

  const totalQty = batchRows
    .filter(b => b.materialCode === materialCode)
    .reduce((sum, b) => sum + Number(b.qty), 0);

  const material = masterRows.find(
    m => m.materialCode === materialCode
  );

  if (material) {
    material.totalQty = roundByUOM(
  totalQty,
  material.uom
);

  }

  wb.Sheets["MaterialMaster"] =
    XLSX.utils.json_to_sheet(masterRows);

  XLSX.writeFile(wb, excelPath);
}

/* ===============================
   READ MATERIAL MASTER
================================ */
function getMaterialMaster(excelPath) {
  const wb = XLSX.readFile(excelPath);
  const sheet = wb.Sheets["MaterialMaster"];
  return XLSX.utils.sheet_to_json(sheet, { defval: "" });
}

/* ===============================
   READ BATCH STOCK
================================ */
function getBatchStock(excelPath) {
  const wb = XLSX.readFile(excelPath);
  const sheet = wb.Sheets["BatchStock"];
  return XLSX.utils.sheet_to_json(sheet, { defval: "" });
}

/* ===============================
   GENERATE NEXT MATERIAL CODE
================================ */
function generateNextMaterialCode(excelPath) {

  const XLSX = require("xlsx");

  const wb = XLSX.readFile(excelPath);
  const rows =
    XLSX.utils.sheet_to_json(
      wb.Sheets["MaterialMaster"],
      { defval: "" }
    );

  // ---- Current Year & Month ----
  const now = new Date();
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");

  const prefix = `MAT-${yy}${mm}-`;

  // ---- Find max sequence for this month ----
  let maxSeq = 0;

  rows.forEach(r => {
    if (r.materialCode?.startsWith(prefix)) {
      const seq = Number(
        r.materialCode.split("-")[2]
      );
      if (seq > maxSeq) maxSeq = seq;
    }
  });

  const nextSeq =
    String(maxSeq + 1).padStart(3, "0");

  return `${prefix}${nextSeq}`;
}


/* ===============================
   EXPORTS
================================ */
module.exports = {
  addMaterialMaster,
  addBatchStock,
  getMaterialMaster,
  getBatchStock,
  generateNextMaterialCode
};
