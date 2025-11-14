import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

const App: React.FC = () => {
  const [preferences, setPreferences] = useState<'celsius' | 'fahrenheit'>('celsius');
  const [notification, setNotification] = useState<'push' | 'email'>('push');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [location, setLocation] = useState<'on' | 'off'>('on');



  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
     <h1>Analytics and Trends</h1>
    </div>
  );
};

export default App;