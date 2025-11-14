import { BrowserRouter, Routes, Route } from "react-router-dom";
import ViewContainer from "./containers/ViewContainer";
import HomeView from "./views/HomeView"
import AnalyticsAndTrends from './views/AnalyticsandTrends'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ViewContainer/>}>
          <Route index element={<HomeView />} />
          <Route path="/analytics" element={<AnalyticsAndTrends />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
export default App
