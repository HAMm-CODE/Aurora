import SettingsIcon from '@mui/icons-material/Settings';

export default function Topbar() {
  return (
    <header className="h-[64px] bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-6">
      {/* Left Section */}
      <div>
        <h3 className="text-xl font-semibold text-slate-800 tracking-wide">
          Dashboard
        </h3>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        <div className="p-2 rounded-full hover:bg-slate-100 cursor-pointer transition">
          <SettingsIcon className="text-slate-600" />
        </div>
      </div>
    </header>
  );
}
