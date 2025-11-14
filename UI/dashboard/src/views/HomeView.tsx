import { useState } from 'react';
import Slider from "@mui/material/Slider";
import SunnyIcon from '@mui/icons-material/Sunny';
import AirIcon from '@mui/icons-material/Air';
import CloudySnowingIcon from '@mui/icons-material/CloudySnowing';

const marks = [...Array(25).keys()].map((i) => ({
  value: i,
  label: i % 2 === 0 ? i.toString() : ""
}));

const HomeView: React.FC = () => {

  const [hour, setHour] = useState(12);


  return (
    <div className="rounded-2xl flex flex-col justify-between shadow-lg p-[40px] hover:shadow-xl transition-all duration-300 bg-white w-[70%] h-[90%]">
      <h2 className="text-2xl font-bold mb-8 text-gray-800">Home Dashboard Overview</h2>
      <div className="flex w-full justify-between w-full h-[80%]">
        <div className="flex flex-col w-[75%] h-full justify-between">
          <div className="flex w-full justify-between">
            <div className=" border border-gray-300 gap-[18px] rounded-lg p-[20px] flex flex-col items-center w-[32%]">
              <span className="text-[20px] font-medium">Temperature</span>
              <SunnyIcon sx={{ fontSize: 35 }}></SunnyIcon>
              <span className="text-sm text-gray-600">Wet</span>
            </div>
            <div className="border border-gray-300 gap-[18px] rounded-lg p-[20px] flex flex-col items-center w-[32%]">
              <span className="text-[20px] font-medium">Wind</span>
              <AirIcon sx={{ fontSize: 35 }}></AirIcon>
              <span className="text-sm text-gray-600">Wet</span>
            </div>
            <div className="border border-gray-300 gap-[18px] rounded-lg p-[20px] flex flex-col items-center w-[32%]">
              <span className="text-[20px] font-medium">Precipitation</span>
              <CloudySnowingIcon sx={{ fontSize: 35 }}></CloudySnowingIcon>
              <span className="text-sm text-gray-600">Icy</span>
            </div>
          </div>
          <div className="border border-gray-300 rounded-lg p-3 w-full h-[70%]">
            
          </div>
        </div>
        <div className="border border-gray-300 rounded-lg p-[20px] flex flex-col items-center w-[24%]">
          <h3 className="text-[20px] font-medium mb-1">Alerts</h3>
          <div className="flex flex-col gap-1 justify-around text-sm ml-2 h-full">
            <label className="flex items-center gap-2">
               Accidents
            </label>
            <label className="flex items-center gap-2">
               Road Closures
            </label>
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

export default HomeView;