import React from 'react';
import { LayoutDashboard, LineChart, BrainCircuit, Settings, Factory, Leaf, ShieldCheck } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, activeSection, setActiveSection }) => {

  // --- MENU CONFIGURATIONS ---
  const mainMenuItems = [
    { id: 'financials', label: 'Manufacturing Loop', icon: Factory },
    { id: 'saas', label: 'SaaS Loop', icon: BrainCircuit, color: 'text-blue-400' },
    { id: 'logistics', label: 'Logistics Loop', icon: LineChart, color: 'text-green-400' },
  ];

  const manufacturingItems = [
    { id: 'core', label: 'Manufacturing Core', icon: LayoutDashboard },
    { id: 'waterfall', label: 'Financial Waterfall', icon: LineChart },
    { id: 'analyst', label: 'Vault AI Analyst', icon: BrainCircuit },
    { id: 'blockchain', label: 'Audit Trail', icon: ShieldCheck, color: 'text-emerald-400' },
    { id: 'sustainability', label: 'Sustainability', icon: Leaf, color: 'text-green-500' },
    { id: 'database', label: 'Database Records', icon: Settings }, // Using Settings icon as placeholder or maybe Database
  ];

  const saasItems = [
    { id: 'core', label: 'SaaS Metrics', icon: LayoutDashboard },
    { id: 'waterfall', label: 'Financial Waterfall', icon: LineChart },
    { id: 'analyst', label: 'Vault AI Analyst', icon: BrainCircuit },
    { id: 'sustainability', label: 'Sustainability', icon: Leaf, color: 'text-green-500' },
    { id: 'database', label: 'Database Records', icon: Settings }, // Reusing icon for consistency
  ];

  const logisticsItems = [
    { id: 'core', label: 'Logistics Metrics', icon: LayoutDashboard },
    { id: 'waterfall', label: 'Financial Waterfall', icon: LineChart },
    { id: 'analyst', label: 'Vault AI Analyst', icon: BrainCircuit },
    { id: 'sustainability', label: 'Sustainability', icon: Leaf, color: 'text-green-500' },
    { id: 'database', label: 'Database Records', icon: Settings },
  ];

  // --- DETERMINE CURRENT MENU ---
  let currentMenu = mainMenuItems;
  let isSubMenu = false;

  if (activeTab === 'financials') {
    currentMenu = manufacturingItems;
    isSubMenu = true;
  } else if (activeTab === 'saas') {
    currentMenu = saasItems;
    isSubMenu = true;
  } else if (activeTab === 'logistics') {
    currentMenu = logisticsItems;
    isSubMenu = true;
  }

  // --- HANDLER ---
  const handleMenuClick = (id) => {
    if (isSubMenu) {
      setActiveSection(id);
    } else {
      setActiveTab(id);
    }
  };

  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0 border-r border-slate-800 z-50">
      {/* 1. Logo Area */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xl">V</div>
        <div>
          <h1 className="font-bold text-lg tracking-wide">VAULT</h1>
          <p className="text-xs text-slate-400">Industry 5.0 Engine</p>
        </div>
      </div>

      {/* 2. Navigation Items */}
      <nav className="flex-1 p-4 space-y-2">

        {/* BACK BUTTON (Only for sub-menus) */}
        {isSubMenu && (
          <button
            onClick={() => setActiveTab('overview')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-200 mb-4 border border-dashed border-slate-700"
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Main Menu</span>
          </button>
        )}

        {currentMenu.map((item) => {
          const Icon = item.icon;
          const isActive = isSubMenu ? activeSection === item.id : activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleMenuClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                ${isActive
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
            >
              <Icon size={20} className={`${item.color || ''} ${isActive ? 'text-blue-400' : ''}`} />
              <span className="font-medium">{item.label}</span>

              {/* Active Dot Indicator */}
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />}
            </button>
          );
        })}
      </nav>

      {/* 3. Footer Settings */}
      <div className="p-4 border-t border-slate-800">
        <button className="flex items-center gap-3 text-slate-400 hover:text-white px-4 py-2 w-full transition-colors">
          <Settings size={18} />
          <span className="text-sm">System Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;