import AddItemService from "../services/AddItemService";
import "./AddNewMaterial.css";

export default function AddNewMaterial() {
  return (
   <div className="add-material-page">
      <div className="add-material-container">
      

        {/* rendered component */}
        <AddItemService />
      </div>
    </div>
  );
}
