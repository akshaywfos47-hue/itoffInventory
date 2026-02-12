import { useEffect,  useState  } from "react";
import "./UpdateMaterialService.css";

export default function UpdateMaterialService() {

  const [materials, setMaterials] = useState([]);
  const [batches, setBatches] = useState([]);

  const [form, setForm] = useState({
    materialCode: "",
    specification: "",
    description: "",
    materialType: "",
    uom: "",
    oem: "",
    oemPartNumber: "",
    identifiedSupplier: "",
    consumable: "",
    minStockQty: "",
    totalQty: "",
    lastBatchNumber: "",
    batchNumber: "",
    qty: "",
    expiryDate: ""
  });

  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState("");

  /* ===============================
     LOAD MATERIALS
  ================================ */
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const res = await window.excelAPI.getStock();
    setMaterials(res.masters);
    setBatches(res.batches);
  }

  /* ===============================
     MATERIAL SELECT / AUTOFILL
  ================================ */
  function handleMaterialSelect(code) {

    if (!code) {
      setForm({
        materialCode: "",
        specification: "",
        description: "",
        materialType: "",
        uom: "",
        oem: "",
        oemPartNumber: "",
        identifiedSupplier: "",
        consumable: "",
        minStockQty: "",
        totalQty: "",
        lastBatchNumber: "",
        batchNumber: "",
        qty: "",
        expiryDate: ""
      });
      return;
    }

    const mat =
      materials.find(m => m.materialCode === code);

    if (!mat) return;

    const materialBatches =
      batches.filter(b => b.materialCode === code);

    const lastBatch =
      materialBatches.length > 0
        ? materialBatches[materialBatches.length - 1].batchNumber
        : "";

    setForm({
      materialCode: code,
      specification: mat.specification,
      description: mat.description,
      materialType: mat.materialType,
      uom: mat.uom,
      oem: mat.oem,
      oemPartNumber: mat.oemPartNumber,
      identifiedSupplier: mat.identifiedSupplier,
      consumable: mat.consumable,
      minStockQty: mat.minStockQty,
      totalQty: mat.totalQty || 0,
      lastBatchNumber: lastBatch,
      batchNumber: "",
      qty: "",
      expiryDate: ""
    });

    setErrors({});
  }

  /* ===============================
     INPUT CHANGE
  ================================ */
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setMsg("");
  }

  /* ===============================
     VALIDATION
  ================================ */
  function validate() {

    const err = {};

    if (!form.materialCode) err.materialCode = "Required";
    if (!form.batchNumber) err.batchNumber = "Required";

    if (!form.qty || Number(form.qty) <= 0)
      err.qty = "Qty must be > 0";

    if (!form.expiryDate) err.expiryDate = "Required";

    const today = new Date().toISOString().split("T")[0];
    if (form.expiryDate < today)
      err.expiryDate = "Expiry cannot be past date";

    const exists = batches.some(
      b => b.materialCode === form.materialCode &&
           b.batchNumber === form.batchNumber
    );

    if (exists)
      err.batchNumber = "Batch already exists";

    setErrors(err);
    return Object.keys(err).length === 0;
  }

  /* ===============================
     SUBMIT
  ================================ */
  async function handleSubmit(e) {

    e.preventDefault();
    if (!validate()) return;

    const res = await window.excelAPI.addStock(form);

    if (!res.ok) {
      alert(res.message);
      return;
    }

    alert("Stock added successfully!");

    setForm({
      materialCode: "",
      specification: "",
      description: "",
      materialType: "",
      uom: "",
      oem: "",
      oemPartNumber: "",
      identifiedSupplier: "",
      consumable: "",
      minStockQty: "",
      totalQty: "",
      lastBatchNumber: "",
      batchNumber: "",
      qty: "",
      expiryDate: ""
    });
  }

  /* ===============================
     UI
  ================================ */
  return (

    <div className="update-container">

      <h2 className="title">Add Stock To Existing Material</h2>

      <form className="update-form" onSubmit={handleSubmit}>

        {/* MATERIAL CODE */}
        <div className="field">
          <label>Material Code *</label>

          <input
            list="materials"
            name="materialCode"
            placeholder="Type or select material code"
            value={form.materialCode}
            onChange={(e) =>
              setForm(f => ({ ...f, materialCode: e.target.value }))
            }
            onBlur={(e) =>
              handleMaterialSelect(e.target.value)
            }
            className={errors.materialCode ? "error" : ""}
          />

          <datalist id="materials">
            {materials.map(m => (
              <option key={m.materialCode} value={m.materialCode} />
            ))}
          </datalist>

          {errors.materialCode &&
            <span className="err">{errors.materialCode}</span>
          }
        </div>

        {/* READ ONLY FIELDS */}

        <div className="field">
          <label>Specification</label>
          <input value={form.specification} readOnly />
        </div>

        <div className="field">
          <label>Description</label>
          <input value={form.description} readOnly />
        </div>

        <div className="field">
          <label>Material Type</label>
          <input value={form.materialType} readOnly />
        </div>

        {/* UOM + QTY ROW */}
        <div className="row-2">
          <div className="field">
            <label>UOM</label>
            <input value={form.uom} readOnly />
          </div>

          <div className="field">
            <label>Quantity *</label>
            <input
              name="qty"
              type="number"
              value={form.qty}
              onChange={handleChange}
              className={errors.qty ? "error" : ""}
            />
            {errors.qty && <span className="err">{errors.qty}</span>}
          </div>
        </div>

        {/* OEM + OEM PART NUMBER ROW */}
        <div className="row-2">
          <div className="field">
            <label>OEM</label>
            <input value={form.oem} readOnly />
          </div>

          <div className="field">
            <label>OEM Part Number</label>
            <input value={form.oemPartNumber} readOnly />
          </div>
        </div>

        <div className="field">
          <label>Supplier</label>
          <input value={form.identifiedSupplier} readOnly />
        </div>

        <div className="field">
          <label>Consumable</label>
          <input value={form.consumable} readOnly />
        </div>

        <div className="field">
          <label>MIN Stock Qty</label>
          <input value={form.minStockQty} readOnly />
        </div>

        <div className="field">
          <label>Total Qty</label>
          <input value={form.totalQty} readOnly />
        </div>

        <div className="field">
          <label>Last Batch Number</label>
          <input value={form.lastBatchNumber} readOnly />
        </div>

        {/* USER INPUT */}

        <div className="field">
          <label>New Batch Number *</label>
          <input
            name="batchNumber"
            value={form.batchNumber}
            onChange={handleChange}
            className={errors.batchNumber ? "error" : ""}
          />
          {errors.batchNumber &&
            <span className="err">{errors.batchNumber}</span>
          }
        </div>

        <div className="field">
          <label>Expiry Date *</label>
          <input
            name="expiryDate"
            type="date"
            value={form.expiryDate}
            onChange={handleChange}
            className={errors.expiryDate ? "error" : ""}
          />
          {errors.expiryDate &&
            <span className="err">{errors.expiryDate}</span>
          }
        </div>

        <button className="save-btn" type="submit">
          Add Stock
        </button>

      </form>

    </div>
  );
}
