import { useEffect, useState } from "react";
import "./ExcelInventoryView.css";

export default function ExcelInventoryView() {

  const [materials, setMaterials] = useState([]);

  useEffect(() => {
    loadInventory();
  }, []);

  async function loadInventory() {
    const res = await window.excelAPI.getStock();
    if (res.ok) {
      setMaterials(res.masters);
    }
  }

  return (

    <div className="excel-inv-container">

      <div className="excel-header">
        <h2>Available Inventory</h2>
        <button onClick={loadInventory}>Refresh</button>
      </div>

      {materials.length === 0 && (
        <p className="no-data">No Inventory Found</p>
      )}

      <div className="excel-grid">

        {materials.map((m) => (

          <div className="excel-card" key={m.materialCode}>

            <h3>{m.materialCode}</h3>

            <p><b>Specification:</b> {m.specification}</p>
            <p><b>Description:</b> {m.description}</p>
            <p><b>Material Type:</b> {m.materialType}</p>
            <p><b>UOM:</b> {m.uom}</p>
            <p><b>OEM:</b> {m.oem}</p>
            <p><b>Supplier:</b> {m.identifiedSupplier}</p>
            <p><b>Consumable:</b> {m.consumable}</p>

            <p>
              <b>Total Quantity:</b>
              <span
                className={
                  Number(m.totalQty) <= Number(m.minStockQty)
                    ? "low-stock"
                    : "ok-stock"
                }
              >
                {m.totalQty}
              </span>
            </p>

            <p><b>Min Stock:</b> {m.minStockQty}</p>

          </div>

        ))}

      </div>

    </div>
  );
}
