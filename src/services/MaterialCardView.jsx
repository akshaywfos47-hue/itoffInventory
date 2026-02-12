import { useEffect, useState } from "react";
import "./MaterialCardView.css";
import { fetchStockCards } from "../xlservice/stockService";

export default function MaterialCardView() {

  const [materials, setMaterials] = useState([]);

  useEffect(() => {
    loadStock();
  }, []);

  async function loadStock() {
    try {
      const data = await fetchStockCards();
      setMaterials(data);
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="card-page">

      <h1>Available Stock</h1>

      {materials.length === 0 && (
        <p>No Records Found</p>
      )}

      <div className="card-grid">
        {materials.map((m) => (
          <MaterialCard
            key={m.materialCode}
            material={m}
          />
        ))}
      </div>

    </div>
  );
}

/* =============================
   SINGLE CARD
============================= */

function MaterialCard({ material }) {

  const [selectedBatch, setSelectedBatch] =
    useState(
      material.batches.length > 0
        ? material.batches[0]
        : null
    );

  return (
    <div className="material-card">

      <h2>{material.materialCode}</h2>

      {/* ---------- INFO GRID ---------- */}
      <div className="info-grid">

        <Field label="Specification" value={material.specification} />
        <Field label="Description" value={material.description} />

        <Field label="Material Type" value={material.materialType} />
        <Field label="UOM" value={material.uom} />

        <Field label="Min Stock Qty" value={material.minStockQty} />
        <Field label="Total Available Qty" value={material.totalQty} />

        <Field label="Supplier" value={material.identifiedSupplier} />
        <Field label="OEM" value={material.oem} />

        <Field label="OEM Part No" value={material.oemPartNumber} />
        <Field label="Consumable" value={material.consumable} />

      </div>

      <hr />

      {/* ---------- BATCH ---------- */}
      <label>Batch Number</label>

      {material.batches.length === 0 ? (
        <p>No batches available</p>
      ) : (
        <select
          value={selectedBatch?.batchNumber}
          onChange={(e) => {
            const b = material.batches.find(
              x => x.batchNumber === e.target.value
            );
            setSelectedBatch(b);
          }}
        >
          {material.batches.map(b => (
            <option
              key={b.batchNumber}
              value={b.batchNumber}
            >
              {b.batchNumber}
            </option>
          ))}
        </select>
      )}

      {/* ---------- BATCH DETAILS ---------- */}
      {selectedBatch && (
        <div className="batch-row">

          <Field
            label="Expiry Date"
            value={selectedBatch.expiryDate}
          />

          <Field
            label="Available Qty"
            value={selectedBatch.qty}
          />

        </div>
      )}

    </div>
  );
}

/* =============================
   SMALL REUSABLE FIELD
============================= */

function Field({ label, value }) {
  return (
    <div className="field-box">
      <b>{label}</b>
      <span>{value}</span>
    </div>
  );
}
