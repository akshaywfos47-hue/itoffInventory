// ✅ In-memory Inventory Store (temporary)
// Later replace with Excel read/write

let inventory = []; // holds all items added from Add Material
let transactions = []; // holds stock update history (optional but useful)

// -------------------- Add material --------------------
export function addInventoryItem(item) {
  inventory.push(item);
}

export function getInventoryItems() {
  return inventory;
}

// -------------------- Update material stock --------------------

// find material by internal code
export function findMaterialByCode(materialCode) {
  return inventory.find((x) => x.internalMaterialCode === materialCode) || null;
}

// ✅ check uniqueness of new batch number
export function isBatchNumberUnique(newBatchNumber) {
  // check against inventory batch numbers
  const existsInInventory = inventory.some((x) => x.batchNumber === newBatchNumber);

  // check against previous transactions
  const existsInTxn = transactions.some((t) => t.newBatchNumber === newBatchNumber);

  return !existsInInventory && !existsInTxn;
}

// ✅ update stock using material code
export function updateMaterialStock({
  materialCode,
  replenishQty,
  expiryDate,
  newBatchNumber,
}) {
  const item = findMaterialByCode(materialCode);
  if (!item) {
    return { ok: false, message: "Material not found" };
  }

  // batch uniqueness
  if (!isBatchNumberUnique(newBatchNumber)) {
    return { ok: false, message: "Batch Number already exists" };
  }

  const prevQty = Number(item.qty) || 0;
  const addQty = Number(replenishQty);

  if (isNaN(addQty) || addQty <= 0) {
    return { ok: false, message: "Replenish QTY must be > 0" };
  }

  // ✅ Update inventory item
  item.qty = prevQty + addQty;
  item.expiryDate = expiryDate; // latest expiry
  item.batchNumber = newBatchNumber; // update last batch

  // ✅ store transaction history
  transactions.push({
    dateTime: new Date().toISOString(),
    materialCode,
    previousQty: prevQty,
    addedQty: addQty,
    newQty: item.qty,
    expiryDate,
    newBatchNumber,
  });

  return { ok: true, message: "Stock updated successfully", updatedItem: item };
}
