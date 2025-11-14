import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

const App: React.FC = () => {
  const [preferences, setPreferences] = useState<'celsius' | 'fahrenheit'>('celsius');
  const [notification, setNotification] = useState<'push' | 'email'>('push');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [location, setLocation] = useState<'on' | 'off'>('on');

  // Data for Road Friction vs Temperature
  const frictionData = [
    { temp: 20, friction: 4.7 },
    { temp: 40, friction: 4.75 },
    { temp: 60, friction: 4.65 },
    { temp: 80, friction: 4.8 },
    { temp: 100, friction: 4.75 },
    { temp: 120, friction: 5.0 },
    { temp: 140, friction: 4.85 }
  ];

  // Data for Traffic Volume vs Weather
  const trafficData = [
    { weather: 20, volume: 4.7 },
    { weather: 40, volume: 4.8 },
    { weather: 60, volume: 4.6 },
    { weather: 80, volume: 4.85 },
    { weather: 100, volume: 4.75 },
    { weather: 120, volume: 5.0 },
    { weather: 140, volume: 4.8 }
  ];

  const RadioButton = ({ 
    checked, 
    onChange, 
    label 
  }: { 
    checked: boolean; 
    onChange: () => void; 
    label: string;
  }) => (
    <label className="flex items-center gap-2 cursor-pointer group">
      <div className="relative">
        <input
          type="radio"
          checked={checked}
          onChange={onChange}
          className="sr-only"
        />
        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-200 ${
          checked 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 bg-white group-hover:border-blue-300'
        }`}>
          {checked && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            </div>
          )}
        </div>
      </div>
      <span className={`text-sm transition-colors ${
        checked ? 'text-gray-900 font-medium' : 'text-gray-600'
      }`}>
        {label}
      </span>
    </label>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-2 gap-6">
          {/* Left Side - Analytics and Trends */}
          <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow duration-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-8">Analytics and Trends</h2>
            
            {/* Road Friction vs Temperature Chart */}
            <div className="mb-10">
              <h3 className="text-lg font-semibold text-gray-700 mb-6">Road Friction vs Temperature</h3>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6">
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={frictionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                    <XAxis 
                      dataKey="temp" 
                      label={{ value: 'Temperature (C)', position: 'insideBottom', offset: -5, style: { fontWeight: 600 } }}
                      tick={{ fontSize: 12, fill: '#4b5563' }}
                      stroke="#9ca3af"
                    />
                    <YAxis 
                      label={{ value: 'Road Friction', angle: -90, position: 'insideLeft', style: { fontWeight: 600 } }}
                      domain={[4, 5.5]}
                      tick={{ fontSize: 12, fill: '#4b5563' }}
                      stroke="#9ca3af"
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="friction" 
                      stroke="#4f46e5" 
                      strokeWidth={3}
                      dot={{ fill: '#4f46e5', r: 5, strokeWidth: 2, stroke: 'white' }}
                      activeDot={{ r: 7, strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Traffic Volume vs Weather Chart */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-6">Traffic Volume vs Weather</h3>
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6">
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={trafficData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
                    <XAxis 
                      dataKey="weather" 
                      label={{ value: 'Weather', position: 'insideBottom', offset: -5, style: { fontWeight: 600 } }}
                      tick={{ fontSize: 12, fill: '#4b5563' }}
                      stroke="#9ca3af"
                    />
                    <YAxis 
                      label={{ value: 'Traffic Volume', angle: -90, position: 'insideLeft', style: { fontWeight: 600 } }}
                      domain={[4, 5.5]}
                      tick={{ fontSize: 12, fill: '#4b5563' }}
                      stroke="#9ca3af"
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="volume" 
                      stroke="#a855f7" 
                      strokeWidth={3}
                      dot={{ fill: '#a855f7', r: 5, strokeWidth: 2, stroke: 'white' }}
                      activeDot={{ r: 7, strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Right Side - Settings and Personalization */}
          <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow duration-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-8">Settings and Personalization</h2>
            
            {/* User Preferences */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 mb-5 border border-blue-100 hover:border-blue-200 transition-colors">
              <h3 className="text-base font-semibold text-gray-800 mb-4">User Preferences</h3>
              <div className="flex items-center justify-between px-2">
                <RadioButton
                  checked={preferences === 'celsius'}
                  onChange={() => setPreferences('celsius')}
                  label="Celsius"
                />
                <RadioButton
                  checked={preferences === 'fahrenheit'}
                  onChange={() => setPreferences('fahrenheit')}
                  label="Fahrenheit"
                />
              </div>
            </div>

            {/* Notifications */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 mb-5 border border-green-100 hover:border-green-200 transition-colors">
              <h3 className="text-base font-semibold text-gray-800 mb-4">Notifications</h3>
              <div className="flex items-center justify-between px-2">
                <RadioButton
                  checked={notification === 'push'}
                  onChange={() => setNotification('push')}
                  label="Push"
                />
                <RadioButton
                  checked={notification === 'email'}
                  onChange={() => setNotification('email')}
                  label="Email"
                />
              </div>
            </div>

            {/* Theme Toggle */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 mb-5 border border-amber-100 hover:border-amber-200 transition-colors">
              <h3 className="text-base font-semibold text-gray-800 mb-4">Theme Toggle</h3>
              <div className="flex items-center justify-between px-2">
                <RadioButton
                  checked={theme === 'light'}
                  onChange={() => setTheme('light')}
                  label="Light"
                />
                <RadioButton
                  checked={theme === 'dark'}
                  onChange={() => setTheme('dark')}
                  label="Dark"
                />
              </div>
            </div>

            {/* Location */}
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl p-6 border border-rose-100 hover:border-rose-200 transition-colors">
              <h3 className="text-base font-semibold text-gray-800 mb-4">Location</h3>
              <div className="flex items-center justify-between px-2">
                <RadioButton
                  checked={location === 'on'}
                  onChange={() => setLocation('on')}
                  label="On"
                />
                <RadioButton
                  checked={location === 'off'}
                  onChange={() => setLocation('off')}
                  label="Off"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;