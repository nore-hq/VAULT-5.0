import React, { useState, useContext } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Activity, Brain, Calculator, Loader, Save } from 'lucide-react';
import axios from 'axios';
import { SimulationContext } from '../../context/SimulationContext';
import AIAnalysisModal from './AIAnalysisModal'; // New Import

const UniversalCore = ({ isDarkMode }) => {
  const [loading, setLoading] = useState(false);

  // --- AI ANALYSIS STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aiData, setAiData] = useState({ attribute: '', value: 0, aiText: '', graphData: [] });

  // --- USE CONTEXT STATE ---
  const {
    universalInputs: inputs,
    setUniversalInputs: setInputs,
    universalResults: results,
    setUniversalResults: setResults,
    refreshDb // We need to refresh DB after compute
  } = useContext(SimulationContext);

  const handleCompute = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/compute', inputs);
      if (response.data.success && response.data.data) {
        // The server now returns the full Manufacturing object.
        // We map it back to our simpler "universalResults" format for display
        const d = response.data.data;
        setResults({
          revenue: d.revenue,
          cm1_total: d.cm1_margin,
          cm2_margin: d.net_profit,
          net_profit: d.net_profit
        });

        // Refresh the DB view!
        await refreshDb();
      }
    } catch (error) {
      console.error("Compute Error:", error);
      alert("Server Error: Is Node running?");
    }
    setLoading(false);
  };

  // --- AI ANALYSIS LOGIC ---
  const handleAnalyze = async (attributeName, attributeKey) => {
    // 1. Calculate Sensitivity Locally (What-If Analysis)
    const baseValue = parseFloat(inputs[attributeKey]) || 0;
    const steps = [-20, -10, 0, 10, 20]; // Percentage changes

    const sensitivityData = steps.map(pct => {
      const newValue = baseValue * (1 + pct / 100);

      // Clone inputs and modify the target attribute
      const tempInputs = { ...inputs, [attributeKey]: newValue };

      // Re-run simplified logic locally for speed (or could ask server)
      const rev = (parseFloat(tempInputs.selling_price) || 0) * (parseFloat(tempInputs.units_sold) || 0);
      const varCost = (parseFloat(tempInputs.variable_cost_unit) || 0) * (parseFloat(tempInputs.units_sold) || 0);
      const fixed = parseFloat(tempInputs.fixed_costs) || 0;
      const profit = rev - varCost - fixed;

      return { x: pct, y: profit };
    });

    // 2. Fetch AI Text Insight
    let aiTextResult = "AI Analysis Unavailable";
    try {
      // Use existing analyze endpoint
      const res = await axios.post('http://127.0.0.1:5000/api/analyze', {
        kpi_name: attributeName,
        kpi_value: baseValue,
        context: results // Send current results for context
      });
      if (res.data.analysis) aiTextResult = res.data.analysis;
    } catch (e) { console.error("AI Error"); }

    // 3. Open Modal
    setAiData({
      attribute: attributeName,
      value: baseValue,
      aiText: aiTextResult,
      graphData: sensitivityData
    });
    setIsModalOpen(true);
  };


  // --- SAFE CHART DATA ---
  const waterfallData = [
    { name: 'Revenue', value: results.revenue || 0, type: 'plus' },
    { name: 'Var Costs', value: ((inputs.variable_cost_unit || 0) * (inputs.units_sold || 0)) * -1, type: 'minus' },
    { name: 'CM1', value: results.cm1_total || 0, type: 'subtotal' },
    { name: 'Fixed', value: (inputs.fixed_costs || 0) * -1, type: 'minus' },
    { name: 'Profit', value: results.cm2_margin || 0, type: 'final' }
  ];

  const COLORS = {
    plus: '#3b82f6', minus: '#ef4444', subtotal: '#f59e0b', final: '#10b981',
    text: isDarkMode ? '#cbd5e1' : '#334155',
    cardBg: isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200',
    cardText: isDarkMode ? 'text-white' : 'text-slate-900'
  };

  return (
    <div className="p-8 space-y-6">
      {/* AI MODAL */}
      <AIAnalysisModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={aiData}
      />

      <div className={`p-6 rounded-xl border ${COLORS.cardBg}`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-bold flex items-center gap-2 ${COLORS.cardText}`}>
            <Calculator size={20} className="text-blue-500" /> Input Parameters
          </h3>
          <button onClick={handleCompute} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2">
            {loading ? <Loader className="animate-spin" size={18} /> : <><Save size={18} /> Save & Compute</>}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <InputGroup
            label="Selling Price ($)" name="selling_price" val={inputs.selling_price}
            onChange={(e) => setInputs({ ...inputs, [e.target.name]: e.target.value })} isDark={isDarkMode}
            onAnalyze={() => handleAnalyze("Selling Price", "selling_price")}
          />
          <InputGroup
            label="Var Cost / Unit ($)" name="variable_cost_unit" val={inputs.variable_cost_unit}
            onChange={(e) => setInputs({ ...inputs, [e.target.name]: e.target.value })} isDark={isDarkMode}
            onAnalyze={() => handleAnalyze("Variable Cost", "variable_cost_unit")}
          />
          <InputGroup
            label="Units Sold" name="units_sold" val={inputs.units_sold}
            onChange={(e) => setInputs({ ...inputs, [e.target.name]: e.target.value })} isDark={isDarkMode}
            onAnalyze={() => handleAnalyze("Units Sold", "units_sold")}
          />
          <InputGroup
            label="Fixed Costs ($)" name="fixed_costs" val={inputs.fixed_costs}
            onChange={(e) => setInputs({ ...inputs, [e.target.name]: e.target.value })} isDark={isDarkMode}
            onAnalyze={() => handleAnalyze("Fixed Costs", "fixed_costs")}
          />
        </div>
      </div>

      {/* KPI Cards with Safety Checks */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard title="Revenue" value={`$${(results.revenue || 0).toLocaleString()}`} icon={DollarSign} theme={COLORS} />
        <KPICard title="CM1 Margin" value={`$${(results.cm1_total || 0).toLocaleString()}`} icon={Activity} theme={COLORS} />
        <KPICard title="Net Profit" value={`$${(results.cm2_margin || 0).toLocaleString()}`} icon={TrendingUp} theme={COLORS} />
      </div>

      {/* Chart with Fixed Height */}
      <div className={`p-6 rounded-xl border ${COLORS.cardBg} h-[400px]`}>
        <h3 className={`text-lg font-bold mb-4 ${COLORS.cardText}`}>Profitability Waterfall</h3>
        <div style={{ width: '100%', height: '300px' }}>
          <ResponsiveContainer>
            <BarChart data={waterfallData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="name" stroke={COLORS.text} />
              <YAxis stroke={COLORS.text} />
              <Tooltip cursor={{ fill: 'transparent' }} />
              <Bar dataKey="value">
                {waterfallData.map((e, i) => <Cell key={i} fill={COLORS[e.type]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// Simple Helpers with AI Button
const InputGroup = ({ label, name, val, onChange, isDark, onAnalyze }) => (
  <div className="relative group">
    <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</label>
    <div className="flex gap-2">
      <input
        type="number" name={name} value={val} onChange={onChange}
        className={`flex-1 p-2 rounded-lg border outline-none ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 text-black'}`}
      />
      <button
        onClick={onAnalyze}
        className="p-2 bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/20 transition-all active:scale-95"
        title="AI Analysis"
      >
        <Brain size={18} />
      </button>
    </div>
  </div>
);

const KPICard = ({ title, value, icon: Icon, theme }) => (
  <div className={`p-6 rounded-xl border ${theme.cardBg}`}>
    <div className="flex justify-between mb-2">
      <span className="text-slate-400 text-sm">{title}</span>
      <Icon className="text-blue-500" size={18} />
    </div>
    <div className={`text-2xl font-bold ${theme.cardText}`}>{value}</div>
  </div>
);

export default UniversalCore;