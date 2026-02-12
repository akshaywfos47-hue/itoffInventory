import ExcelInventoryTable from "../services/ExcelInventoryTable";
//import ExcelInventoryView from "../services/ExcelInventoryView";

export default function AvailableInventory(){
  return(
    <>
    {/* excel data in card
    <ExcelInventoryView/> */}

    <ExcelInventoryTable/>
    
    </>
  )
}