
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Transactions from "./components/Transactions";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {activePage === "Dashboard" && <Dashboard />}

      {activePage === "Transactions" && <Transactions />}
    </div>
  );
}

export default App;
