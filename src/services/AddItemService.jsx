import { useEffect, useRef, useState } from "react";
import "./AddItemService.css";

export default function AddItemService() {

  const inputRefs = useRef([]);

  /* ===============================
     EMPTY FORM TEMPLATE
  ================================ */
  const emptyForm = {
    internalMaterialCode: "",
    specification: "",
    consumable: "",
    oem: "",
    uom: "",
    qty: "",
    minStockQty: "",
    description: "",
    materialType: "",
    identifiedSupplier: "",
    oemPartNumber: "",
    expiryDate: "",
    batchNumber: "",
  };

  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  /* ===============================
     LOAD NEXT MATERIAL CODE
  ================================ */
  useEffect(() => {
    loadNextCode();
    inputRefs.current[1]?.focus();
  }, []);

  async function loadNextCode() {
    const res = await window.excelAPI.getNextMaterialCode();
    if (res.ok) {
      setFormData(p => ({
        ...p,
        internalMaterialCode: res.code
      }));
    }
  }

  /* ===============================
     ENTER → NEXT FIELD
  ================================ */
  const handleEnterNext = (e, index) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const next = inputRefs.current[index + 1];
      if (next) next.focus();
      else document.getElementById("saveBtn")?.focus();
    }
  };

  /* ===============================
     HANDLE CHANGE
  ================================ */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
    setErrors(p => ({ ...p, [name]: "" }));
    setSuccessMsg("");
  };

  /* ===============================
     VALIDATION
  ================================ */
  const validate = () => {

    const newErrors = {};

    Object.keys(formData).forEach(k => {
      if (!String(formData[k]).trim())
        newErrors[k] = "Required";
    });

    if (formData.qty && Number(formData.qty) <= 0)
      newErrors.qty = "QTY must be > 0";

    if (formData.minStockQty && Number(formData.minStockQty) < 0)
      newErrors.minStockQty = "MIN Stock QTY cannot be negative";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* ===============================
     CLEAR FORM
  ================================ */
  const clearForm = () => {
    setFormData(emptyForm);
    setErrors({});
  };

  /* ===============================
     SUBMIT
  ================================ */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    const result =
      await window.excelAPI.addMaterial(formData);

    if (!result.ok) {
      alert(result.message);
      return;
    }

    setSuccessMsg("✅ Material saved successfully!");
    clearForm();
  };

  /* ===============================
     FIELD HELPERS
  ================================ */
  function renderInput(label, name, index, type = "text", readOnly = false) {
    return (
      <div className="input-box">
        <label>{label}</label>
        <input
          ref={(el) => (inputRefs.current[index] = el)}
          name={name}
          type={type}
          value={formData[name]}
          readOnly={readOnly}
          className={errors[name] ? "input-error" : ""}
          onChange={handleChange}
          onKeyDown={(e) => handleEnterNext(e, index)}
        />
        {errors[name] && (
          <span className="error-text">{errors[name]}</span>
        )}
      </div>
    );
  }

  function renderSelect(label, name, options, index) {
    return (
      <div className="input-box">
        <label>{label}</label>
        <select
          ref={(el) => (inputRefs.current[index] = el)}
          name={name}
          value={formData[name]}
          className={errors[name] ? "input-error" : ""}
          onChange={handleChange}
          onKeyDown={(e) => handleEnterNext(e, index)}
        >
          <option value="">-- Select --</option>
          {options.map(o => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>

        {errors[name] && (
          <span className="error-text">{errors[name]}</span>
        )}
      </div>
    );
  }

  /* ===============================
     UI
  ================================ */
  return (

    <div className="add-item-container">

      <h2>Add Material</h2>

      {successMsg && (
        <div className="success-msg">{successMsg}</div>
      )}

      <form onSubmit={handleSubmit}>

        <div className="grid">

          {renderInput("Internal Material Code *", "internalMaterialCode", 0, "text", true)}

          {renderInput("Specification *", "specification", 1)}

          {renderSelect("Consumable *", "consumable", ["Yes", "No"], 2)}

          {/* OEM + OEM PART NUMBER SAME ROW */}
          <div className="two-col">
            {renderInput("OEM *", "oem", 3)}
            {renderInput("OEM Part Number *", "oemPartNumber", 4)}
          </div>

          {/* UOM + QTY SAME ROW */}
          <div className="two-col">
            {renderInput("QTY *", "qty", 5, "number")}
           {renderSelect(
  "UOM *",
  "uom",
  [
    "Kilogram",
    "Gram",
    "Liter",
    "Milliliter",
    "Number",
    "Piece",
    "Square Meter",
    "Meter",
    "Pair",
    "Set"
  ],
  6
)}

            
          </div>

          {renderInput("MIN Stock QTY *", "minStockQty", 7, "number")}

          {renderInput("Description *", "description", 8)}

          {renderInput("Material Type *", "materialType", 9)}

          {renderInput("Identified Supplier *", "identifiedSupplier", 10)}

          {renderInput("Expiry Date *", "expiryDate", 11, "date")}

          {renderInput("Batch Number *", "batchNumber", 12)}

        </div>

        <div className="btn-row">

          <button id="saveBtn" type="submit">
            Save Material
          </button>

          <button type="button" onClick={clearForm}>
            Clear
          </button>

        </div>

      </form>

    </div>
  );
}
