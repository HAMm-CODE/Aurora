import React, { useState } from 'react';
import { Info, Sun } from 'lucide-react';

const TrafficWeatherDashboard: React.FC = () => {
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCamera, setSelectedCamera] = useState('Camera 1');
  const [roadType, setRoadType] = useState('Highways');
  const [conditions, setConditions] = useState('Icy');

  const weatherData = [
    { temp: '18°C', time: '12:00' },
    { temp: '18°C', time: '13:00' },
    { temp: '19°C', time: '14:00' },
    { temp: '19°C', time: '15:00' }
  ];

  const alerts = [
    { color: 'red', text: 'Alert info' },
    { color: 'yellow', text: 'Alert info' },
    { color: 'yellow', text: 'Alert info' },
    { color: 'yellow', text: 'Alert info' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-2 gap-6">
        {/* Left Column - Live Traffic & Road Conditions */}
        <div className="bg-white rounded-lg border-2 border-gray-300 p-6">
          <h2 className="text-xl font-semibold mb-4">Live Traffic & Road Conditions</h2>
          
          {/* Search Location */}
          <input
            type="text"
            placeholder="Search location..."
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* Live Camera */}
          <div className="mb-4 border border-gray-300 rounded-lg p-4">
            <h3 className="text-center font-medium mb-3">Live Camera</h3>
            <div className="bg-gray-900 rounded-lg overflow-hidden">
              <img 
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250'%3E%3Crect width='400' height='250' fill='%23222'/%3E%3Cpath d='M50,200 L150,180 L250,190 L350,170' stroke='%23666' stroke-width='3' fill='none'/%3E%3Ccircle cx='200' cy='100' r='30' fill='%23555'/%3E%3Crect x='100' y='180' width='40' height='20' fill='%23777'/%3E%3Crect x='260' y='190' width='40' height='20' fill='%23777'/%3E%3Ctext x='200' y='230' text-anchor='middle' fill='%23999' font-size='12'%3ELive Camera Feed%3C/text%3E%3C/svg%3E"
                alt="Live camera feed"
                className="w-full h-auto"
              />
            </div>
          </div>

          {/* Bottom Section */}
          <div className="grid grid-cols-2 gap-4">
            {/* Location Info */}
            <div className="border border-gray-300 rounded-lg p-4">
              <h4 className="font-medium mb-3 text-center">Location info</h4>
              <p className="text-sm text-gray-600 text-center">
                Location related info about road and conditions
              </p>
            </div>

            {/* Dropdowns */}
            <div className="space-y-3">
              {/* Live Camera Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Live camera
                </label>
                <select
                  value={selectedCamera}
                  onChange={(e) => setSelectedCamera(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Camera 1</option>
                  <option>Camera 2</option>
                  <option>Camera 3</option>
                </select>
              </div>

              {/* Road Type Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Road Type
                </label>
                <select
                  value={roadType}
                  onChange={(e) => setRoadType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Highways</option>
                  <option>Local Roads</option>
                  <option>City Streets</option>
                </select>
              </div>

              {/* Conditions Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Conditions
                </label>
                <select
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Icy</option>
                  <option>Clear</option>
                  <option>Wet</option>
                  <option>Snowy</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Weather Forecast & Alerts */}
        <div className="bg-white rounded-lg border-2 border-gray-300 p-6">
          <h2 className="text-xl font-semibold mb-4">Weather Forecast & Alerts</h2>
          
          {/* Weather Forecast */}
          <div className="border border-gray-300 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-4 gap-3">
              {weatherData.map((item, index) => (
                <div key={index} className="border border-gray-300 rounded-lg p-3 flex flex-col items-center">
                  <Sun className="w-8 h-8 text-yellow-400 mb-2" />
                  <div className="text-lg font-semibold">{item.temp}</div>
                  <div className="text-sm text-gray-600">{item.time}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Alerts */}
          <div className="border border-gray-300 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-3">Alerts</h3>
            <div className="grid grid-cols-2 gap-4">
              {/* Alert List */}
              <div className="space-y-2">
                {alerts.map((alert, index) => (
                  <div key={index} className="flex items-center gap-3 border border-gray-300 rounded-md p-2">
                    <div className={`w-4 h-4 rounded-full ${alert.color === 'red' ? 'bg-red-500' : 'bg-yellow-400'}`}></div>
                    <span className="text-sm flex-1">{alert.text}</span>
                    <button className="w-6 h-6 border-2 border-gray-400 rounded-full flex items-center justify-center hover:bg-gray-100">
                      <Info className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Finland Map */}
              <div className="flex items-center justify-center">
                <svg viewBox="0 0 200 300" className="w-full h-full">
                  {/* Finland map outline */}
                  <path
                    d="M100,10 L110,15 L115,25 L120,35 L125,50 L130,65 L135,80 L138,95 L140,110 L142,125 L143,140 L144,155 L145,170 L145,185 L144,200 L142,215 L138,230 L133,245 L125,260 L115,275 L100,290 L85,280 L75,265 L68,250 L63,235 L60,220 L58,205 L57,190 L56,175 L55,160 L55,145 L56,130 L58,115 L62,100 L67,85 L73,70 L80,55 L87,40 L93,28 L98,18 Z"
                    fill="#4ade80"
                    stroke="#22c55e"
                    strokeWidth="2"
                  />
                  {/* Northern region - lighter green */}
                  <ellipse cx="100" cy="80" rx="35" ry="60" fill="#86efac" opacity="0.7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrafficWeatherDashboard;