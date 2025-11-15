import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Bell, Mail, Send, X } from 'lucide-react';

const AnalyticsandTrends: React.FC = () => {
  const [preferences, setPreferences] = useState<'celsius' | 'fahrenheit'>('celsius');
  const [notification, setNotification] = useState<'push' | 'email'>('push');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [location, setLocation] = useState<'on' | 'off'>('off');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [locationError, setLocationError] = useState<string>('');
  const [showNotificationTest, setShowNotificationTest] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationTitle, setNotificationTitle] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [sentNotifications, setSentNotifications] = useState<
    Array<{
      type: 'push' | 'email';
      title: string;
      message: string;
      timestamp: string;
    }>
  >([]);

  const frictionData = [
    { temp: 20, friction: 4.7 },
    { temp: 40, friction: 4.75 },
    { temp: 60, friction: 4.65 },
    { temp: 80, friction: 4.8 },
    { temp: 100, friction: 4.75 },
    { temp: 120, friction: 5.0 },
    { temp: 140, friction: 4.85 },
  ];

  const celsiusToFahrenheit = (celsius: number) => (celsius * 9) / 5 + 32;

  const getTemperatureData = () => {
    if (preferences === 'fahrenheit') {
      return frictionData.map((item) => ({
        temp: Math.round(celsiusToFahrenheit(item.temp)),
        friction: item.friction,
      }));
    }
    return frictionData;
  };

  const temperatureLabel =
    preferences === 'celsius' ? 'Temperature (°C)' : 'Temperature (°F)';

  const trafficData = [
    { weather: 20, volume: 4.7 },
    { weather: 40, volume: 4.8 },
    { weather: 60, volume: 4.6 },
    { weather: 80, volume: 4.85 },
    { weather: 100, volume: 4.75 },
    { weather: 120, volume: 5.0 },
    { weather: 140, volume: 4.8 },
  ];

  const RadioButton = ({
    checked,
    onChange,
    label,
  }: {
    checked: boolean;
    onChange: () => void;
    label: string;
  }) => (
    <label className="flex items-center gap-2 cursor-pointer group">
      <div className="relative">
        <input type="radio" checked={checked} onChange={onChange} className="sr-only" />
        <div
          className={`w-5 h-5 rounded-full border-2 transition-all duration-200 ${
            checked
              ? 'border-blue-500 bg-blue-50'
              : `border-gray-300 ${
                  theme === 'dark'
                    ? 'bg-gray-700'
                    : 'bg-white group-hover:border-blue-300'
                }`
          }`}
        >
          {checked && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            </div>
          )}
        </div>
      </div>
      <span
        className={`text-sm transition-colors ${
          checked
            ? `${
                theme === 'dark'
                  ? 'text-gray-100'
                  : 'text-gray-900'
              } font-medium`
            : `${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`
        }`}
      >
        {label}
      </span>
    </label>
  );

  const sendNotification = () => {
    if (notification === 'push' && (!notificationTitle || !notificationMessage)) {
      alert('Please fill in both title and message');
      return;
    }
    if (notification === 'email' && (!emailSubject || !emailBody)) {
      alert('Please fill in both subject and body');
      return;
    }

    const newNotification = {
      type: notification,
      title: notification === 'push' ? notificationTitle : emailSubject,
      message: notification === 'push' ? notificationMessage : emailBody,
      timestamp: new Date().toLocaleTimeString(),
    };

    setSentNotifications([newNotification, ...sentNotifications]);

    setNotificationTitle('');
    setNotificationMessage('');
    setEmailSubject('');
    setEmailBody('');
  };

  const toggleLocation = (value: 'on' | 'off') => {
    setLocation(value);
    if (value === 'on') {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
            setLocationError('');
          },
          (error) => {
            setLocationError(
              'Unable to retrieve location. Please enable location permissions.'
            );
            console.error('Geolocation error:', error);
          }
        );
      } else {
        setLocationError('Geolocation is not supported by your browser.');
      }
    } else {
      setUserLocation(null);
      setLocationError('');
    }
  };

  return (
    <div
      className={`min-h-screen w-full px-4 sm:px-6 lg:px-10 py-6 transition-colors duration-500 text-[15px] sm:text-base ${
        theme === 'dark'
          ? 'bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800'
          : 'bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300'
      }`}
    >
      {/* WIDER CONTAINER */}
      <div className="w-full max-w-[1600px] mx-auto space-y-6">
        {/* SIDE BY SIDE, LEFT MUCH WIDER */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)] gap-6 xl:gap-8">
          {/* Left Side - Charts */}
          <div
            className={`rounded-2xl shadow-lg p-6 sm:p-8 hover:shadow-xl transition-all duration-300 h-full ${
              theme === 'dark'
                ? 'bg-gray-800'
                : 'bg-gray-100/80 backdrop-blur-sm'
            }`}
          >
            <h2
              className={`text-xl sm:text-2xl font-bold mb-6 sm:mb-8 ${
                theme === 'dark' ? 'text-gray-100' : 'text-gray-800'
              }`}
            >
              Analytics and Trends
            </h2>

            <div className="mb-8 sm:mb-10">
              <h3
                className={`text-base sm:text-lg font-semibold mb-4 sm:mb-6 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                }`}
              >
                Road Friction vs Temperature
              </h3>
              <div
                className={`rounded-xl p-4 sm:p-6 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-br from-blue-900/30 to-indigo-900/30'
                    : 'bg-gradient-to-br from-blue-50 to-indigo-50'
                }`}
              >
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={getTemperatureData()}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={theme === 'dark' ? '#374151' : '#e0e7ff'}
                    />
                    <XAxis
                      dataKey="temp"
                      label={{
                        value: temperatureLabel,
                        position: 'insideBottom',
                        offset: -5,
                        style: {
                          fontWeight: 600,
                          fill: theme === 'dark' ? '#d1d5db' : '#4b5563',
                        },
                      }}
                      tick={{
                        fontSize: 12,
                        fill: theme === 'dark' ? '#d1d5db' : '#4b5563',
                      }}
                      stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                    />
                    <YAxis
                      label={{
                        value: 'Road Friction',
                        angle: -90,
                        position: 'insideLeft',
                        style: {
                          fontWeight: 600,
                          fill: theme === 'dark' ? '#d1d5db' : '#4b5563',
                        },
                      }}
                      domain={[4, 5.5]}
                      tick={{
                        fontSize: 12,
                        fill: theme === 'dark' ? '#d1d5db' : '#4b5563',
                      }}
                      stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                        color: theme === 'dark' ? '#f3f4f6' : '#111827',
                        border: `1px solid ${
                          theme === 'dark' ? '#374151' : '#e5e7eb'
                        }`,
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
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

            <div>
              <h3
                className={`text-base sm:text-lg font-semibold mb-4 sm:mb-6 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-700'
                }`}
              >
                Traffic Volume vs Weather
              </h3>
              <div
                className={`rounded-xl p-4 sm:p-6 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-br from-purple-900/30 to-pink-900/30'
                    : 'bg-gradient-to-br from-purple-50 to-pink-50'
                }`}
              >
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={trafficData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={theme === 'dark' ? '#374151' : '#fce7f3'}
                    />
                    <XAxis
                      dataKey="weather"
                      label={{
                        value: 'Weather',
                        position: 'insideBottom',
                        offset: -5,
                        style: {
                          fontWeight: 600,
                          fill: theme === 'dark' ? '#d1d5db' : '#4b5563',
                        },
                      }}
                      tick={{
                        fontSize: 12,
                        fill: theme === 'dark' ? '#d1d5db' : '#4b5563',
                      }}
                      stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                    />
                    <YAxis
                      label={{
                        value: 'Traffic Volume',
                        angle: -90,
                        position: 'insideLeft',
                        style: {
                          fontWeight: 600,
                          fill: theme === 'dark' ? '#d1d5db' : '#4b5563',
                        },
                      }}
                      domain={[4, 5.5]}
                      tick={{
                        fontSize: 12,
                        fill: theme === 'dark' ? '#d1d5db' : '#4b5563',
                      }}
                      stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                        color: theme === 'dark' ? '#f3f4f6' : '#111827',
                        border: `1px solid ${
                          theme === 'dark' ? '#374151' : '#e5e7eb'
                        }`,
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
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
          <div
            className={`rounded-2xl shadow-lg p-6 sm:p-8 hover:shadow-xl transition-all duration-300 h-full ${
              theme === 'dark'
                ? 'bg-gray-800'
                : 'bg-gray-100/80 backdrop-blur-sm'
            }`}
          >
            <h2
              className={`text-xl sm:text-2xl font-bold mb-6 sm:mb-8 ${
                theme === 'dark' ? 'text-gray-100' : 'text-gray-800'
              }`}
            >
              Settings and Personalization
            </h2>

            {/* User Preferences */}
            <div
              className={`rounded-xl p-4 sm:p-6 mb-4 sm:mb-5 border transition-all duration-300 ${
                theme === 'dark'
                  ? 'bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border-blue-800 hover:border-blue-700'
                  : 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100 hover:border-blue-200'
              }`}
            >
              <h3
                className={`text-sm sm:text-base font-semibold mb-3 sm:mb-4 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}
              >
                User Preferences
              </h3>
              <div className="flex items-center justify-between gap-4 px-1 sm:px-2">
                <RadioButton
                  checked={preferences === 'celsius'}
                  onChange={() => setPreferences('celsius')}
                  label="Celsius (°C)"
                />
                <RadioButton
                  checked={preferences === 'fahrenheit'}
                  onChange={() => setPreferences('fahrenheit')}
                  label="Fahrenheit (°F)"
                />
              </div>
              <div
                className={`mt-3 p-2 rounded-lg text-xs text-center ${
                  theme === 'dark'
                    ? 'bg-blue-900/30 text-blue-300'
                    : 'bg-blue-100 text-blue-700'
                }`}
              >
                Chart temperature unit: {preferences === 'celsius' ? '°C' : '°F'}
              </div>
            </div>

            {/* Notifications */}
            <div
              className={`rounded-xl p-4 sm:p-6 mb-4 sm:mb-5 border transition-all duration-300 ${
                theme === 'dark'
                  ? 'bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-800 hover:border-green-700'
                  : 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-100 hover:border-green-200'
              }`}
            >
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3
                  className={`text-sm sm:text-base font-semibold ${
                    theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                  }`}
                >
                  Notifications
                </h3>
                <button
                  onClick={() => setShowNotificationTest(!showNotificationTest)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1 ${
                    theme === 'dark'
                      ? 'bg-green-700 hover:bg-green-600 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  <Send className="w-3 h-3" />
                  Send
                </button>
              </div>
              <div className="flex items-center justify-between gap-4 px-1 sm:px-2">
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
            <div
              className={`rounded-xl p-4 sm:p-6 mb-4 sm:mb-5 border transition-all duration-300 ${
                theme === 'dark'
                  ? 'bg-gradient-to-br from-amber-900/20 to-orange-900/20 border-amber-800 hover:border-amber-700'
                  : 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100 hover:border-amber-200'
              }`}
            >
              <h3
                className={`text-sm sm:text-base font-semibold mb-3 sm:mb-4 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}
              >
                Theme Toggle
              </h3>
              <div className="flex items-center justify-between gap-4 px-1 sm:px-2">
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
            <div
              className={`rounded-xl p-4 sm:p-6 border transition-all duration-300 ${
                theme === 'dark'
                  ? 'bg-gradient-to-br from-rose-900/20 to-pink-900/20 border-rose-800 hover:border-rose-700'
                  : 'bg-gradient-to-br from-rose-50 to-pink-50 border-rose-100 hover:border-rose-200'
              }`}
            >
              <h3
                className={`text-sm sm:text-base font-semibold mb-3 sm:mb-4 ${
                  theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                }`}
              >
                Location
              </h3>
              <div className="flex items-center justify-between gap-4 px-1 sm:px-2 mb-2 sm:mb-3">
                <RadioButton
                  checked={location === 'on'}
                  onChange={() => toggleLocation('on')}
                  label="On"
                />
                <RadioButton
                  checked={location === 'off'}
                  onChange={() => toggleLocation('off')}
                  label="Off"
                />
              </div>
              {locationError && (
                <div className="mt-2 p-2 rounded-lg bg-red-100 border border-red-300">
                  <p className="text-xs text-red-700">{locationError}</p>
                </div>
              )}
              {location === 'on' && userLocation && (
                <div className="mt-3">
                  <p
                    className={`text-xs mb-2 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}
                  >
                    Current Location: {userLocation.lat.toFixed(6)},{' '}
                    {userLocation.lng.toFixed(6)}
                  </p>
                  <div className="rounded-lg overflow-hidden border-2 border-rose-200">
                    <iframe
                      width="100%"
                      height="200"
                      frameBorder="0"
                      style={{ border: 0 }}
                      src={`https://www.google.com/maps/embed/v1/view?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&center=${userLocation.lat},${userLocation.lng}&zoom=15`}
                      allowFullScreen
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notification popup */}
        {showNotificationTest && (
          <div
            className={`fixed top-4 right-4 w-96 rounded-2xl shadow-2xl p-6 z-50 transition-all duration-300 ${
              theme === 'dark'
                ? 'bg-gray-800 border border-gray-700'
                : 'bg-white border border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3
                className={`text-lg font-bold flex items-center gap-2 ${
                  theme === 'dark' ? 'text-gray-100' : 'text-gray-800'
                }`}
              >
                {notification === 'push' ? (
                  <Bell className="w-5 h-5" />
                ) : (
                  <Mail className="w-5 h-5" />
                )}
                Test {notification === 'push' ? 'Push Notification' : 'Email'}
              </h3>
              <button
                onClick={() => setShowNotificationTest(false)}
                className={`p-1 rounded-lg transition-colors ${
                  theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                }`}
              >
                <X
                  className={`w-5 h-5 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}
                />
              </button>
            </div>

            {notification === 'push' ? (
              <div className="space-y-4">
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}
                  >
                    Notification Title
                  </label>
                  <input
                    type="text"
                    value={notificationTitle}
                    onChange={(e) => setNotificationTitle(e.target.value)}
                    placeholder="Enter title..."
                    className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                </div>
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}
                  >
                    Message
                  </label>
                  <textarea
                    value={notificationMessage}
                    onChange={(e) => setNotificationMessage(e.target.value)}
                    placeholder="Enter message..."
                    rows={3}
                    className={`w-full px-3 py-2 rounded-lg border transition-colors resize-none ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}
                  >
                    Email Subject
                  </label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Enter subject..."
                    className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                </div>
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}
                  >
                    Email Body
                  </label>
                  <textarea
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Enter email body..."
                    rows={4}
                    className={`w-full px-3 py-2 rounded-lg border transition-colors resize-none ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                </div>
              </div>
            )}

            <button
              onClick={sendNotification}
              className={`w-full mt-4 px-4 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                theme === 'dark'
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <Send className="w-4 h-4" />
              Send {notification === 'push' ? 'Notification' : 'Email'}
            </button>

            {sentNotifications.length > 0 && (
              <div className="mt-6">
                <h4
                  className={`text-sm font-semibold mb-3 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}
                >
                  Sent History
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {sentNotifications.map((notif, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {notif.type === 'push' ? (
                          <Bell className="w-3 h-3 text-blue-500" />
                        ) : (
                          <Mail className="w-3 h-3 text-green-500" />
                        )}
                        <span
                          className={`text-xs font-semibold ${
                            theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                          }`}
                        >
                          {notif.title}
                        </span>
                        <span
                          className={`text-xs ml-auto ${
                            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                          }`}
                        >
                          {notif.timestamp}
                        </span>
                      </div>
                      <p
                        className={`text-xs ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}
                      >
                        {notif.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsandTrends;
