import { useEffect, useState } from "react";
import "./ExcelInventoryTable.css";

export default function ExcelInventoryTable() {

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

    <div className="inv-table-container">

      <div className="inv-table-header">
        <h2>Available Inventory</h2>
        <button onClick={loadInventory}>Refresh</button>
      </div>

      <div className="table-wrapper">

        <table className="inv-table">

          <thead>
            <tr>
              <th>Material Code</th>
              <th>Specification</th>
              <th>Description</th>
              <th>Material Type</th>

              {/* OEM SIDE BY SIDE */}
              <th>OEM</th>
              <th>OEM Part Number</th>

              <th>Supplier</th>
              <th>Consumable</th>

              {/* UOM NEAR QTY */}
              <th>UOM</th>
              <th>Total Qty</th>
              <th>Min Qty</th>
            </tr>
          </thead>

          <tbody>

            {materials.length === 0 && (
              <tr>
                <td colSpan="11" className="no-data">
                  No Inventory Found
                </td>
              </tr>
            )}

            {materials.map((m) => (

              <tr key={m.materialCode}>

                <td>{m.materialCode}</td>
                <td>{m.specification}</td>
                <td>{m.description}</td>
                <td>{m.materialType}</td>

                {/* OEM SIDE BY SIDE */}
                <td>{m.oem}</td>
                <td>{m.oemPartNumber}</td>

                <td>{m.identifiedSupplier}</td>
                <td>{m.consumable}</td>

                {/* UOM NEAR QTY */}
                <td>{m.uom}</td>

                <td
                  className={
                    Number(m.totalQty) <= Number(m.minStockQty)
                      ? "low-stock"
                      : "ok-stock"
                  }
                >
                  {m.totalQty}
                </td>

                <td>{m.minStockQty}</td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}
