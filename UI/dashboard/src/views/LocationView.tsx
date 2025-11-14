import { useState } from 'react';
import Slider from "@mui/material/Slider";
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const marks = [...Array(25).keys()].map((i) => ({
  value: i,
  label: i % 2 === 0 ? i.toString() : ""
}));

const LocationView: React.FC = () => {

  const [hour, setHour] = useState(12);
  const [openSummary, setOpenSummary] = useState(true);
  const [openAlerts, setOpenAlerts] = useState(true);

  return (
    <div className="rounded-2xl flex flex-col justify-between shadow-lg p-[40px] hover:shadow-xl transition-all duration-300 bg-white w-[70%] h-[90%]">

      <h2 className="text-xl font-semibold">Location-Based Insights</h2>

      <input
        type="text"
        placeholder="Search"
        className="w-full border rounded-md px-3 py-2 text-sm"
      />

      <div className="border-t pt-3">
        <button
          className="w-full flex justify-between items-center cursor-pointer"
          onClick={() => setOpenSummary((s) => !s)}>
          <h3 className="text-lg font-medium">Route Summary</h3>
          {openSummary ? <ExpandLessIcon/> : <ExpandMoreIcon/>}
        </button>

        {openSummary && (
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🛣️</span>
              <span>Road Conditions</span>
            </div>
            <div className="px-3 py-1 rounded-md bg-gray-200">Wet</div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📹</span>
              <span>Weather Forecast</span>
            </div>
            <div className="px-3 py-1 rounded-md bg-gray-200">15°C</div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📊</span>
              <span>Traffic Flow</span>
            </div>
            <div className="w-24 h-4 bg-gray-200 rounded-md"></div>
          </div>
          <div className="w-20 h-4 bg-gray-200 rounded-md ml-auto"></div>
        </div>)}
      </div>
      <div className="border-t pt-3">
        <button
          className="w-full flex justify-between items-center cursor-pointer"
          onClick={() => setOpenAlerts((s) => !s)}>
          <h3 className="text-lg font-medium">Alerts</h3>
          {openAlerts ? <ExpandLessIcon/> : <ExpandMoreIcon/>}
        </button>
       {openAlerts && (
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span>⚠️</span> <span>Slippery Road</span>
          </div>
          <div className="flex items-center gap-2">
            <span>❄️</span> <span>Snow Accumulation</span>
          </div>
        </div>)}
      </div>

      <div className="border-t pt-3">
        <h3 className="text-lg font-medium">Route Timeline</h3>

        <div className="border rounded-md mt-3 p-2 overflow-x-auto">
          <div className="grid grid-cols-6 text-center gap-2">

            {["13:00","14:00","15:00","16:00","17:00","18:00"].map((hour, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-sm font-medium">{hour}</span>

                <span className="text-2xl mt-1">🌧️</span>

                <span className="text-sm mt-1">15°C</span>
              </div>
            ))}

          </div>
        </div>
      </div>
      <div>
      <Slider
        value={hour}
        onChange={(e, v) => setHour(v as number)}
        min={0}
        max={24}
        step={1}
        marks={marks}
      />
    </div>

    </div>
  );
}

export default LocationView;