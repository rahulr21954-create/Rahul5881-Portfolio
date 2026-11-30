import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home.jsx";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

import CustomCursor from "./components/common/CustomCursor";
import GlobalBackground from "./components/common/GlobalBackground";

function PortfolioLayout() {
  return (
    <div className="portfolio-app">
      <GlobalBackground />
      <CustomCursor />

      <div className="portfolio-content">
        <MainLayout />
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<PortfolioLayout />}>
        <Route path="/" element={<Home />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route path="/admin/dashboard" element={<AdminDashboard />} />
    </Routes>
  );
}

export default App;