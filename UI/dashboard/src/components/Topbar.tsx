import React, { useState, useRef, useEffect } from 'react';
import SettingsIcon from '@mui/icons-material/Settings';
import { useSettings } from '../views/SettingsContext';
import { useNavigate } from 'react-router-dom';

const Topbar: React.FC = () => {
  const { theme, temperatureUnit, notificationType, locationEnabled } = useSettings();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const popupRef = useRef<HTMLDivElement | null>(null);

  const unitSymbol = temperatureUnit === 'celsius' ? '°C' : '°F';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!popupRef.current) return;
      if (!popupRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleOpenSettingsPage = () => {
    setOpen(false);
    navigate('/analytics'); 
  };

  return (
    <header className="h-[64px] bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-6">
      <div>
        <h3 className="text-xl font-semibold text-slate-800 tracking-wide">
          Dashboard
        </h3>
      </div>

      <div className="flex items-center gap-4 relative" ref={popupRef}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="p-2 rounded-full hover:bg-slate-100 cursor-pointer transition flex items-center justify-center"
        >
          <SettingsIcon className="text-slate-600" />
        </button>

        {open && (
          <div className="absolute right-0 top-12 w-72 bg-white border border-slate-200 rounded-2xl shadow-lg p-4 text-xs text-slate-700 z-40">
            <div className="mb-3">
              <h4 className="text-sm font-semibold text-slate-800 mb-1">
                Quick settings overview
              </h4>
              <p className="text-[11px] text-slate-500">
                These values come from your current dashboard settings.
              </p>
            </div>

            <div className="flex flex-col items-start gap-1 text-xs text-slate-600">
              <div>
                Theme:{' '}
                <span className="font-semibold">
                  {theme === 'dark' ? 'Dark' : 'Light'}
                </span>
              </div>
              <div>
                Temp unit:{' '}
                <span className="font-semibold">{unitSymbol}</span>
              </div>
              <div>
                Location setting:{' '}
                <span className="font-semibold">
                  {locationEnabled ? 'On' : 'Off'}
                </span>
              </div>
              <div>
                Notifications:{' '}
                <span className="font-semibold">
                  {notificationType === 'push' ? 'Push' : 'Email'}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleOpenSettingsPage}
                className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition"
              >
                Open Settings
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Topbar;
