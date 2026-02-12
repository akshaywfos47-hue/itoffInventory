import { useEffect, useState } from "react";
import "./RequestSlipService.css";

export default function RequestSlipService() {

  const [materials, setMaterials] = useState([]);

  /* ===============================
     EMPTY FORM
  ================================ */
  const emptyForm = {
    materialCode: "",
    specification: "",
    materialType: "",
    description: "",
    oem: "",
    oemPartNumber: "",
    identifiedSupplier: "",
    consumable: "",
    uom: "",
    totalAvailableQty: "",
    requestedQty: "",
    purpose: "",
    requestedBy: ""
  };

  const [form, setForm] = useState(emptyForm);
  const [slipNo, setSlipNo] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ===============================
     LOAD MATERIALS
  ================================ */
  useEffect(() => {
    loadMaterials();
  }, []);

  async function loadMaterials() {
    const res = await window.excelAPI.getStock();
    if (res.ok) setMaterials(res.masters);
  }

  /* ===============================
     MATERIAL SELECT
  ================================ */
  function handleMaterialSelect(code) {

    const mat =
      materials.find(m => m.materialCode === code);

    if (!mat) return;

    setForm({
      materialCode: code,
      specification: mat.specification || "",
      materialType: mat.materialType || "",
      description: mat.description || "",
      oem: mat.oem || "",
      oemPartNumber: mat.oemPartNumber || "",
      identifiedSupplier: mat.identifiedSupplier || "",
      consumable: mat.consumable || "",
      uom: mat.uom || "",
      totalAvailableQty: mat.totalQty || 0,
      requestedQty: "",
      purpose: "",
      requestedBy: ""
    });
  }

  /* ===============================
     INPUT CHANGE
  ================================ */
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  }

  /* ===============================
     CLEAR
  ================================ */
  function handleClear() {
    setForm(emptyForm);
    setSlipNo("");
    setError("");
  }

  /* ===============================
     GENERATE SLIP
  ================================ */
  async function handleGenerate() {

    if (
      !form.materialCode ||
      !form.requestedQty ||
      !form.purpose ||
      !form.requestedBy
    ) {
      setError("Please fill all required fields");
      return;
    }

    if (Number(form.requestedQty) > Number(form.totalAvailableQty)) {
      setError("Requested quantity cannot exceed available quantity");
      return;
    }

    const res =
      await window.excelAPI.createRequestSlip(form);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    const slipNumber =
      res.result?.slipNumber || res.result;

    setSlipNo(slipNumber);

    /* ---------- Build HTML ---------- */

   const slipHtml = `
<style>
  body {
    font-family: Arial;
    padding: 25px;
    position: relative;
    color: #111;
  }

  /* WATERMARK IMAGE */
  .watermark {
    position: fixed;
    top: 50%;
    left: 50%;
    width: 580px;
    transform: translate(-50%, -50%);
    opacity: 0.07;
    z-index: -1;
  }

  .header {
    display: flex;
    align-items: center;
    gap: 15px;
    border-bottom: 2px solid #222;
    padding-bottom: 10px;
  }

  .logo {
    object-fit: contain;
  }

  .left-logo {
    width: 120px;
  }

  .right-logo {
    width: 120px;
  }

  .title {
    flex: 1;
    text-align: center;
  }

  .meta {
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 18px;
  }

  th {
    background: #1e293b;
    color: white;
    padding: 8px;
    text-align: left;
  }

  td {
    padding: 8px;
    border: 1px solid #cbd5e1;
  }

  .sign-row {
    display: flex;
    justify-content: space-between;
    margin-top: 70px;
  }

  .designed-by {
    position: fixed;
    bottom: 5px;
    right: 25px;
    font-size: 5px;
    color: rgba(240, 247, 248, 0.93);
    font-style: italic;
  }
</style>

<!-- WATERMARK -->
<img src="__LEFT_LOGO__" class="watermark" />

<div class="header">
  <img class="logo left-logo" src="__LEFT_LOGO__" />

  <div class="title">
    <h2>MATERIAL REQUEST SLIP</h2>
    <small>ITOFF Inventory Management System</small>
  </div>

  <img class="logo right-logo" src="__RIGHT_LOGO__" />
</div>

<div class="meta">
  <div><b>Slip No:</b> ${slipNumber}</div>
  <div><b>Date:</b> ${new Date().toLocaleString()}</div>
</div>

<table>
<tr><th colspan="4">Material Details</th></tr>

<tr>
  <td><b>Material Code</b></td>
  <td>${form.materialCode}</td>
  <td><b>Specification</b></td>
  <td>${form.specification}</td>
</tr>

<tr>
  <td><b>Material Type</b></td>
  <td>${form.materialType}</td>
  <td><b>Description</b></td>
  <td>${form.description}</td>
</tr>

<tr>
  <td><b>OEM</b></td>
  <td>${form.oem}</td>
  <td><b>OEM Part No</b></td>
  <td>${form.oemPartNumber}</td>
</tr>

<tr>
  <td><b>Supplier</b></td>
  <td>${form.identifiedSupplier}</td>
  <td><b>Consumable</b></td>
  <td>${form.consumable}</td>
</tr>

<tr>
  <td><b>UOM</b></td>
  <td>${form.uom}</td>
  <td></td>
  <td></td>
</tr>
</table>

<table>
<tr><th colspan="4">Quantity Details</th></tr>

<tr>
  <td><b>Total Available Qty</b></td>
  <td>${form.totalAvailableQty}</td>
  <td><b>Requested Qty</b></td>
  <td>${form.requestedQty}</td>
</tr>

<tr>
  <td><b>Issued Qty</b></td>
  <td>__________</td>
  <td><b>Purpose</b></td>
  <td>${form.purpose}</td>
</tr>
</table>

<table>
<tr><th colspan="4">Requester</th></tr>

<tr>
  <td><b>Requested By</b></td>
  <td colspan="3">${form.requestedBy}</td>
</tr>
</table>

<div class="sign-row">
  <div>Requester Signature</div>
  <div>Store Incharge / Process Engineer</div>
</div>

// <div class="designed-by">
//   Designed by Akshay G
// </div>
`;



    const pdfRes =
      await window.excelAPI.saveSlipPDF(
        slipHtml,
        slipNumber
      );

    if (!pdfRes.ok) {
      setError(pdfRes.message);
      return;
    }

    setSuccess("Slip generated & saved successfully!");
    handleClear();
  }

  /* ===============================
     UI
  ================================ */
  return (

    <div className="request-container">

      <h2 className="title">Request Material Slip</h2>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      <div className="form-card">

        <div className="grid">

          <div className="field">
            <label>Material Code *</label>
            <input
              list="materials"
              value={form.materialCode}
              onChange={(e) =>
                handleMaterialSelect(e.target.value)
              }
            />

            <datalist id="materials">
              {materials.map(m => (
                <option
                  key={m.materialCode}
                  value={m.materialCode}
                />
              ))}
            </datalist>
          </div>

          {[
            ["Specification", "specification"],
            ["OEM", "oem"],
            ["OEM Part Number", "oemPartNumber"],
            ["Supplier", "identifiedSupplier"],
            ["Material Type", "materialType"],
            ["Description", "description"],
            ["Consumable", "consumable"],
            ["UOM", "uom"],
          ].map(([label, name]) => (
            <div className="field" key={name}>
              <label>{label}</label>
              <input value={form[name]} readOnly />
            </div>
          ))}

          <div className="field">
            <label>Total Available Quantity</label>
            <input value={form.totalAvailableQty} readOnly />
          </div>

          <div className="field">
            <label>Requested Quantity *</label>
            <input
              name="requestedQty"
              type="number"
              value={form.requestedQty}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label>Purpose *</label>
            <input
              name="purpose"
              value={form.purpose}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label>Requested By *</label>
            <input
              name="requestedBy"
              value={form.requestedBy}
              onChange={handleChange}
            />
          </div>

        </div>
            {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}
        <div className="btn-row">
          
          <button className="generate-btn" onClick={handleGenerate}>
            Generate Slip
          </button>

          <button className="clear-btn" onClick={handleClear}>
            Clear
          </button>
        </div>

      </div>

    </div>
  );
}
