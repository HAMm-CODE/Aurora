import SettingsIcon from '@mui/icons-material/Settings';
import '../styles/Topbar.css'

export default function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <h3>Dashboard</h3>
      </div>
      <div className="topbar-right">
        <SettingsIcon></SettingsIcon>
      </div>
    </header>
  );
}