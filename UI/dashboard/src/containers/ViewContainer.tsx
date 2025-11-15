import { Outlet } from "react-router-dom";
import Sidebar from "../components/SideBar.tsx";
import Topbar from "../components/TopBar.tsx";
import '../styles/ViewContainer.css'

export default function ViewContainer() {
  return (
    <div className="mainframe">
      <Topbar />
      <div className="framebody">
      <Sidebar />
      {/* <div className="container"> */}
        <Outlet />
      {/* </div> */}
      </div>
    </div>
  );
}