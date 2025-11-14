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
        checked ? `${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'} font-medium` : `${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`
      }`}>
        {label}
      </span>
    </label>
  );

  return (
    <div className={`min-h-screen p-8 transition-colors duration-500 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 to-gray-800' 
        : 'bg-gradient-to-br from-gray-50 to-gray-100'
    }`}>
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-2 gap-6">
          {/* Left Side - Analytics and Trends */}
          <div className={`rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <h2 className={`text-2xl font-bold mb-8 ${
              theme === 'dark' ? 'text-gray-100' : 'text-gray-800'
            }`}>Analytics and Trends</h2>
            
            {/* Road Friction vs Temperature Chart */}
            <div className="mb-10">
              <h3 className={`text-lg font-semibold mb-6 ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
              }`}>Road Friction vs Temperature</h3>
              <div className={`rounded-xl p-6 ${
                theme === 'dark' 
                  ? 'bg-gradient-to-br from-blue-900/30 to-indigo-900/30' 
                  : 'bg-gradient-to-br from-blue-50 to-indigo-50'
              }`}>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={frictionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e0e7ff'} />
                    <XAxis 
                      dataKey="temp" 
                      label={{ value: 'Temperature (C)', position: 'insideBottom', offset: -5, style: { fontWeight: 600, fill: theme === 'dark' ? '#d1d5db' : '#4b5563' } }}
                      tick={{ fontSize: 12, fill: theme === 'dark' ? '#d1d5db' : '#4b5563' }}
                      stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                    />
                    <YAxis 
                      label={{ value: 'Road Friction', angle: -90, position: 'insideLeft', style: { fontWeight: 600, fill: theme === 'dark' ? '#d1d5db' : '#4b5563' } }}
                      domain={[4, 5.5]}
                      tick={{ fontSize: 12, fill: theme === 'dark' ? '#d1d5db' : '#4b5563' }}
                      stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                        color: theme === 'dark' ? '#f3f4f6' : '#111827',
                        border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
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
              <h3 className={`text-lg font-semibold mb-6 ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
              }`}>Traffic Volume vs Weather</h3>
              <div className={`rounded-xl p-6 ${
                theme === 'dark' 
                  ? 'bg-gradient-to-br from-purple-900/30 to-pink-900/30' 
                  : 'bg-gradient-to-br from-purple-50 to-pink-50'
              }`}>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={trafficData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#fce7f3'} />
                    <XAxis 
                      dataKey="weather" 
                      label={{ value: 'Weather', position: 'insideBottom', offset: -5, style: { fontWeight: 600, fill: theme === 'dark' ? '#d1d5db' : '#4b5563' } }}
                      tick={{ fontSize: 12, fill: theme === 'dark' ? '#d1d5db' : '#4b5563' }}
                      stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                    />
                    <YAxis 
                      label={{ value: 'Traffic Volume', angle: -90, position: 'insideLeft', style: { fontWeight: 600, fill: theme === 'dark' ? '#d1d5db' : '#4b5563' } }}
                      domain={[4, 5.5]}
                      tick={{ fontSize: 12, fill: theme === 'dark' ? '#d1d5db' : '#4b5563' }}
                      stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                        color: theme === 'dark' ? '#f3f4f6' : '#111827',
                        border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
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
          <div className={`rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <h2 className={`text-2xl font-bold mb-8 ${
              theme === 'dark' ? 'text-gray-100' : 'text-gray-800'
            }`}>Settings and Personalization</h2>
            
            {/* User Preferences */}
            <div className={`rounded-xl p-6 mb-5 border transition-all duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-blue-800 hover:border-blue-700'
                : 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100 hover:border-blue-200'
            }`}>
              <h3 className={`text-base font-semibold mb-4 ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>User Preferences</h3>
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
            <div className={`rounded-xl p-6 mb-5 border transition-all duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-800 hover:border-green-700'
                : 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-100 hover:border-green-200'
            }`}>
              <h3 className={`text-base font-semibold mb-4 ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>Notifications</h3>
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
            <div className={`rounded-xl p-6 mb-5 border transition-all duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-amber-900/20 to-orange-900/20 border-amber-800 hover:border-amber-700'
                : 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100 hover:border-amber-200'
            }`}>
              <h3 className={`text-base font-semibold mb-4 ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>Theme Toggle</h3>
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
            <div className={`rounded-xl p-6 border transition-all duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-rose-900/20 to-pink-900/20 border-rose-800 hover:border-rose-700'
                : 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-100 hover:border-rose-200'
            }`}>
              <h3 className={`text-base font-semibold mb-4 ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}>Location</h3>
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