
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  ChartNoAxesCombined,
  Settings,
  CircleDollarSign
} from "lucide-react";

function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Transactions", icon: Receipt },
    { name: "Budgets", icon: Wallet },
    { name: "Analytics", icon: ChartNoAxesCombined },
    { name: "Settings", icon: Settings },
  ];

  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white p-6">
      <div className="flex items-center gap-3 mb-12">
        <CircleDollarSign size={32} className="text-emerald-400" />
        <h1 className="text-xl font-bold">FinTrack</h1>
      </div>

      <nav className="space-y-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.name;

          return (
            <button
              key={item.name}
              onClick={() => setActivePage(item.name)}
              className={`flex items-center gap-3 w-full p-3 rounded-xl transition ${
                isActive
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-16 p-4 rounded-xl bg-slate-900">
        <p className="text-sm text-slate-400">Personal Finance</p>
        <p className="font-semibold mt-1">Manage your money</p>
      </div>
    </aside>
  );
}

export default Sidebar;
