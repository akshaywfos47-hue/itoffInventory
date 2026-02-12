import { NavLink } from "react-router-dom";
import "./Header.css";
import logo from "../assets/ITOFF_logo.png";


export default function Header() {
  return (
    <header className="app-header">
       <div className="logo-box">
    <img src={logo} alt="ITOFF Logo" />
    <span className="app-title"></span>
  </div>
    

      <nav className="app-nav">
        <NavLink className="nav-link" to="/">
          Available Inventory 
        </NavLink>
         <NavLink className="nav-link" to="/view-stock">viewstock</NavLink>

        <NavLink className="nav-link" to="/add-material">
          Add New Material
        </NavLink>

         <NavLink className="nav-link" to="/update-material">Update</NavLink>
        <NavLink className="nav-link" to="/request-material">Issue Material</NavLink>
        <NavLink className="nav-link" to="/issue-slip">Issue Slip</NavLink>
        <NavLink className="nav-link" to="/history-view">view History</NavLink>
      </nav>
    </header>
  );
}
