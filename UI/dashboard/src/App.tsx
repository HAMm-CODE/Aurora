import AnalyticsAndTrends from './views/AnalyticsandTrends';
import TrafficWeatherDashboard from './views/TrafficWeatherDashboard';
import { Routes, Route } from 'react-router-dom';
// import './App.css'


function App() {
  return (
    <Routes>
      <Route path="/" element={<AnalyticsAndTrends />} />
      <Route path="/t" element={<TrafficWeatherDashboard />} />
    </Routes>
  );

}

export default App
