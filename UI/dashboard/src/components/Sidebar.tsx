import { NavLink } from "react-router-dom";
import '../styles/Sidebar.css'

export default function Sidebar() {
  return (
    <div className="sidebar">
      <nav className="sidebar-nav">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/analytics" end>Analytics</NavLink>
        <NavLink to="/liveTraffic" end>Live Traffic</NavLink>
      </nav>
    </div>
  );
}