import { useState } from 'react';
import Slider from "@mui/material/Slider";
import SunnyIcon from '@mui/icons-material/Sunny';
import AirIcon from '@mui/icons-material/Air';
import CloudySnowingIcon from '@mui/icons-material/CloudySnowing';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import useAxios from '../hooks/useAxios';
import CircularProgress from '@mui/material/CircularProgress';

const marks = [...Array(25).keys()].map((i) => ({
  value: i,
  label: i % 2 === 0 ? i.toString() : ""
}));

interface MapData {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  roadCondition: string;
}

interface WeatherData {
  region: string
  weatherIcon: string
  temperature: number
  windSpeed: number
  precipitation: number
}

interface SummaryData {
  temperature: number,
  roadSurfaceFriction: number,
  trafficCongestionLevel: string,
  alerts: [
    string
  ]
}


const HomeView: React.FC = () => {

  const [hour, setHour] = useState(12);
  const {
    data: mapData,
    loading: mapLoading,
    error: mapError
  } = useAxios<MapData[]>({
    url: "dashboard/map"
  })

  const {
    data: weatherData,
    loading: weatherLoading,
    error: weatherError
  } = useAxios<WeatherData[]>({
    url: "dashboard/weather"
  })

  const {
    data: summaryData,
    loading: summaryLoading,
    error: summaryError
  } = useAxios<SummaryData>({
    url: "dashboard/summary"
  })

  return (
    <div className="rounded-2xl shadow-lg p-[40px] hover:shadow-xl transition-all duration-300 bg-white flex flex-col justify-between  w-[70%] h-[90%]">
      <h2 className="text-2xl font-bold mb-8 text-gray-800">Home Dashboard Overview</h2>
      <div className="flex w-full justify-between w-full h-[80%]">
        <div className="flex flex-col w-[75%] h-full justify-between">
          <div className="flex w-full justify-between h-[28%]">
            <div className=" border border-gray-300 rounded-lg flex flex-col items-center justify-around w-[32%]">
              {weatherLoading && <CircularProgress />}
              {weatherError && weatherError}
              {!weatherLoading && !weatherError && weatherData && <>
                <span className="text-[20px] font-medium">Temperature</span>
                <SunnyIcon sx={{ fontSize: 35 }}></SunnyIcon>
                <span className="text-sm text-gray-600">{weatherData[0].temperature + " °C"}</span>
              </>}
            </div>
            <div className="border border-gray-300 rounded-lg flex flex-col items-center justify-around w-[32%]">
              {weatherLoading && <CircularProgress />}
              {weatherError && weatherError}
              {!weatherLoading && !weatherError && weatherData && <>
                <span className="text-[20px] font-medium">Wind</span>
                <AirIcon sx={{ fontSize: 35 }}></AirIcon>
                <span className="text-sm text-gray-600">{weatherData[0].windSpeed}</span>
              </>}
            </div>
            <div className="border border-gray-300 rounded-lg flex flex-col items-center justify-around w-[32%]">
              {weatherLoading && <CircularProgress />}
              {weatherError && weatherError}
              {!weatherLoading && !weatherError && weatherData && <>
                <span className="text-[20px] font-medium">Precipitation</span>
                <CloudySnowingIcon sx={{ fontSize: 35 }}></CloudySnowingIcon>
                <span className="text-sm text-gray-600">{weatherData[0].precipitation}</span>
              </>}
            </div>
          </div>
          <div className="border flex border-gray-300 items-center justify-center rounded-lg p-3 w-full h-[70%]">
            {mapLoading && <CircularProgress />}
            {mapError && mapError}
            {!mapLoading && !mapError && <MapContainer
              center={[60.192059, 24.945831]}
              zoom={10}
              className="h-full w-full"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {mapData && mapData.map((p) => (
                <Marker key={p.id} position={[p.latitude, p.longitude]}>
                  <Popup>
                    <div className="font-medium">{p.name}</div>
                    <div>Condition: {p.roadCondition}</div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
            }
          </div>
        </div>
        <div className="border border-gray-300 rounded-lg p-[20px] flex flex-col items-center w-[24%]">
          <h3 className="text-[20px] font-medium mb-1">Alerts</h3>
          <div className="flex flex-col gap-1 items-center justify-around text-sm ml-2 h-full">
            {summaryLoading && <CircularProgress />}
            {summaryError && summaryError}
            {!summaryLoading && !summaryError && summaryData && <>
              <div>
                <label className="flex items-center gap-2">
                  Accidents
                </label>
                <ul>
                  {summaryData.alerts.map(d => {
                    return <li>{d}</li>
                  })}
                </ul>
              </div>
              <div>
                <label className="flex items-center gap-2">
                  Road Closures
                </label>
                <ul>
                  <li>{`temperature: ${summaryData.temperature} °C`}</li>
                  <li>{`road friction: ${summaryData.temperature}`}</li>
                  <li>{`Congestion level: ${summaryData.temperature}`}</li>
                </ul>
              </div>
            </>}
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