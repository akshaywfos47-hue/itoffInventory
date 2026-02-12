import { useEffect, useState } from "react";
import "./AdminIssueService.css";
import { useNavigate } from "react-router-dom";


export default function AdminIssueService() {

  const navigate = useNavigate(); 

  const [slipNo, setSlipNo] = useState("");
  const [slip, setSlip] = useState(null);
  const [issuedQty, setIssuedQty] = useState("");
  const [available, setAvailable] = useState("");
  const [msg, setMsg] = useState("");
  const [slips, setSlips] = useState([]);

  /* ===============================
     LOAD SLIP NUMBERS
  ================================ */
  useEffect(() => {
    loadSlips();
  }, []);

  async function loadSlips() {
    const res = await window.excelAPI.getAllSlips();
    if (res.ok) setSlips(res.slips);
  }

  /* ===============================
     FETCH SLIP DETAILS
  ================================ */
  async function fetchSlip(code) {

    setSlipNo(code);

    const res =
      await window.excelAPI.getRequestSlip(code);

    if (!res.ok) {
      setMsg(res.message);
      return;
    }

    setSlip(res.slip);

    const stock =
      await window.excelAPI.getStock();

    const mat =
      stock.masters.find(
        m => m.materialCode === res.slip.materialCode
      );

    setAvailable(mat?.totalQty || 0);
    setMsg("");
  }

  /* ===============================
     ISSUE STOCK
  ================================ */
  async function issue() {

    if (!issuedQty || Number(issuedQty) <= 0) {
      setMsg("Enter valid issued quantity");
      return;
    }

    // ✅ NEW VALIDATION
    if (Number(issuedQty) > Number(slip.requestedQty)) {
      setMsg("Issued quantity cannot exceed requested quantity");
      return;
    }

    const res =
      await window.excelAPI.adminIssueStock({
        slipNumber: slipNo,
        issuedQty
      });

    if (!res.ok) {
      setMsg(res.message);
      return;
    }

    setMsg("Issued successfully");

    setSlip(null);
    setSlipNo("");
    setIssuedQty("");
    loadSlips();
  }

  /* ===============================
     UI
  ================================ */
  return (

    <div className="admin-container">
  

      <h2>Admin Issue Material</h2>

      

      <div className="row">
        <input
          list="slips"
          placeholder="Select or type Slip Number"
          value={slipNo}
          onChange={(e) =>
            fetchSlip(e.target.value)
          }
        />

        <button
  className="history-btn"
  onClick={() => navigate("/history-view")}
>
  View Issue History
</button>


        <datalist id="slips">
          {slips.map(s =>
            <option key={s} value={s} />
          )}
        </datalist>
      </div>

      {slip && (

        <div className="card">

  <div className="info-grid">

    <div className="field-box">
      <b>Slip Number</b>
      <span>{slip.slipNumber}</span>
    </div>

    <div className="field-box">
      <b>Material Code</b>
      <span>{slip.materialCode}</span>
    </div>

    <div className="field-box">
      <b>Specification</b>
      <span>{slip.specification}</span>
    </div>

    <div className="field-box">
      <b>Material Type</b>
      <span>{slip.materialType}</span>
    </div>

    <div className="field-box">
      <b>Description</b>
      <span>{slip.description}</span>
    </div>

    <div className="field-box">
      <b>Supplier</b>
      <span>{slip.identifiedSupplier}</span>
    </div>

    <div className="field-box">
      <b>OEM</b>
      <span>{slip.oem}</span>
    </div>

    <div className="field-box">
      <b>OEM Part No</b>
      <span>{slip.oemPartNumber}</span>
    </div>

    <div className="field-box">
      <b>UOM</b>
      <span>{slip.uom}</span>
    </div>

    <div className="field-box">
      <b>Requested Qty</b>
      <span>{slip.requestedQty}</span>
    </div>

    <div className="field-box">
      <b>Purpose</b>
      <span>{slip.purpose}</span>
    </div>

    <div className="field-box">
      <b>Requested By</b>
      <span>{slip.requestedBy}</span>
    </div>

    <div className="field-box">
      <b>Total Available</b>
      <span>{available}</span>
    </div>

  </div>

  <input
    type="number"
    placeholder="Issued Quantity"
    value={issuedQty}
    onChange={e => setIssuedQty(e.target.value)}
  />
   {msg && <p className="msg">{msg}</p>}
  <button onClick={issue}>Issue Stock</button>
  


</div>

      )}

      {msg && <p>{msg}</p>}

    </div>
  );
}
