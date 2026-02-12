export async function fetchStockCards() {

  const res = await window.excelAPI.getStock();

  if (!res.ok) {
    throw new Error(res.message);
  }

  const masters = res.masters;
  const batches = res.batches;

  /* ============================
     MERGE MASTER + BATCH
  ============================ */

  const result = masters.map((m) => {

    const materialBatches = batches
      .filter(b => b.materialCode === m.materialCode)
      .map(b => ({
        batchNumber: b.batchNumber,
        expiryDate: b.expiryDate,
        qty: b.qty
      }));

    return {
      materialCode: m.materialCode,
      specification: m.specification,
      description: m.description,
      materialType: m.materialType,
      uom: m.uom,
      minStockQty: m.minStockQty,

      // ✅ ADD THIS LINE
      totalQty: m.totalQty,

      identifiedSupplier: m.identifiedSupplier,
      oem: m.oem,
      oemPartNumber: m.oemPartNumber,
      consumable: m.consumable,
      batches: materialBatches
    };
  });

  return result;
}
