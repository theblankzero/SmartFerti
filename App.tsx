import { BrowserRouter as Router, Routes, Route } from "react-router";
import Navigation from "@/react-app/components/Navigation";
import Dashboard from "@/react-app/pages/Dashboard";
import IoTManagement from "@/react-app/pages/IoTManagement";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/iot" element={<IoTManagement />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
