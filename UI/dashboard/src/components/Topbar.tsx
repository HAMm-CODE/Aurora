import SettingsIcon from '@mui/icons-material/Settings';

export default function Topbar() {
  return (
    <header className="h-[60px] bg-[#f0f1f6] border-b border-[#ddd] flex justify-between items-center px-5">
      <div className="m-0 text-[20px] font-bold ">
        <h3>Dashboard</h3>
      </div>
      <div className="flex gap-3 items-center">
        <SettingsIcon className="cursor-pointer"/>
      </div>
    </header>
  );
}