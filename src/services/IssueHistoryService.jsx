import { useEffect, useState } from "react";
import "./IssueHistoryService.css";

export default function IssueHistoryService() {

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {

    const res =
      await window.excelAPI.getIssueHistory();

    if (res.ok)
      setRows(res.rows);

    setLoading(false);
  }

  return (
<div className="history-table-wrapper">
    <div className="history-container">

     <div className="history-header">
  <h2>Issued Material History</h2>
</div>


      {loading && <p>Loading...</p>}

      {!loading && rows.length === 0 && (
        <p>No issued history found</p>
      )}

      {!loading && rows.length > 0 && (

        <table className="history-table">


         <thead>
  <tr>
    <th>Slip No</th>
    <th>Request Date</th>
    <th>Material Code</th>
    <th>Specification</th>
    <th>Material Type</th>
    <th>Description</th>

    {/* OEM SIDE BY SIDE */}
    <th>OEM</th>
    <th>OEM Part No</th>

    <th>Supplier</th>

    {/* QTY SIDE BY SIDE */}
    <th>UOM</th>
    <th>Requested Qty</th>
    <th>Issued Qty</th>

    <th>Purpose</th>
    <th>Requested By</th>
    <th>Issue Date</th>
    <th>Batch Details</th>
  </tr>
</thead>



         <tbody>
  {rows.map((r, i) => (
    <tr key={i}>
      <td>{r.slipNumber}</td>
      <td>{new Date(r.requestDateTime).toLocaleString()}</td>
      <td>{r.materialCode}</td>
      <td>{r.specification}</td>
      <td>{r.materialType}</td>
      <td>{r.description}</td>

      {/* OEM SIDE BY SIDE */}
      <td>{r.oem}</td>
      <td>{r.oemPartNumber}</td>

      <td>{r.identifiedSupplier}</td>

      {/* QTY SIDE BY SIDE */}
      <td>{r.uom}</td>
      <td>{r.requestedQty}</td>
      <td>{r.issuedQty}</td>

      <td>{r.purpose}</td>
      <td>{r.requestedBy}</td>
      <td>{new Date(r.issueDateTime).toLocaleString()}</td>
      <td>{r.batchDetails}</td>
    </tr>
  ))}
</tbody>



        </table>

      )}

    </div>
    </div>
  );
}
