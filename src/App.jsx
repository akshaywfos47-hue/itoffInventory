import { HashRouter, Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import AvailableInventory from "./pages/AvailableInventory";
import AddNewMaterial from "./pages/AddNewMaterial";
import UpdateMaterial from "./pages/UpdateMaterial";
import RequestMaterial from "./pages/RequestMaterial";
import GenerateIssueSlip from "./pages/GenerateIssueSlip";
import ViewStock from "./pages/ViewStock";
import HistoryView from "./pages/HistoryView";

export default function App() {
  return (
    <HashRouter>
      <Header />
      <Routes>
        <Route path="/" element={<AvailableInventory />} />
        <Route path="/add-material" element={<AddNewMaterial />} />
        <Route path="/view-stock" element={<ViewStock />} />
        <Route path="/update-material" element={<UpdateMaterial />} />
        <Route path="/request-material" element={<RequestMaterial />} />
        <Route path="/issue-slip" element={<GenerateIssueSlip />} />
        <Route path="/history-view" element={<HistoryView />} />
      </Routes>
    </HashRouter>
  );
}
