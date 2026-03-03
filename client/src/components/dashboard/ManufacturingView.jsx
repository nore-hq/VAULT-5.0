import React, { useState, useEffect, useContext } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, LineChart, Line, Legend, AreaChart, Area, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { Save, Loader, TrendingUp, DollarSign, Activity, Brain, LayoutTemplate, BarChart3, Bot, Trash2, X, MessageSquare, Send, Leaf, Check, Droplets, Zap, Truck, Gavel, Recycle } from 'lucide-react';
import axios from 'axios';
import { SimulationContext } from '../../context/SimulationContext'; // Import Context
import DatabaseView from '../DatabaseView';
import AIAnalysisModal from './AIAnalysisModal';
import BlockchainView from './BlockchainView';

// Simple Hash Function for Demo (SHA-256 simulation)
const simpleHash = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  // Convert to Hex-like string
  return Math.abs(hash).toString(16) + 'x' + Date.now().toString(16);
};

const ManufacturingView = ({ isDarkMode, activeSection, setActiveSection }) => {
  const [loading, setLoading] = useState(false);
  const [predictedCarbon, setPredictedCarbon] = useState(0);

  // --- CHAT STATE ---
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'ai', content: "Hello! I am the Vault AI Analyst. I have access to your entire simulation history. Ask me anything about your performance trends!" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // --- AI MODAL STATE ---
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);

  // --- BLOCKCHAIN STATE ---
  const [blockchain, setBlockchain] = useState([
    {
      index: 0,
      timestamp: Date.now(),
      data: { action: "GENESIS_BLOCK", details: "System Initialized" },
      previousHash: "0",
      hash: "0xGENESIS"
    }
  ]);

  const addBlock = (action, details) => {
    setBlockchain(prevChain => {
      const activeBlock = prevChain[prevChain.length - 1];
      const newIndex = activeBlock.index + 1;
      const timestamp = Date.now();
      const data = { action, details };
      const previousHash = activeBlock.hash;
      const hash = simpleHash(newIndex + previousHash + timestamp + JSON.stringify(data));

      return [...prevChain, {
        index: newIndex,
        timestamp,
        data,
        previousHash,
        hash
      }];
    });
  };

  const handleChat = async () => {
    if (!chatMessage.trim()) return;

    // Add User Message
    const userMsg = { role: 'user', content: chatMessage };
    setChatHistory(prev => [...prev, userMsg]);
    setChatMessage('');
    setChatLoading(true);

    try {
      const res = await axios.post('http://127.0.0.1:5000/api/chat', {
        message: userMsg.content,
        industry: 'manufacturing'
      });
      setChatHistory(prev => [...prev, { role: 'ai', content: res.data.reply }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'ai', content: "Error connecting to AI Analyst." }]);
    }
    setChatLoading(false);
  };

  const handleAnalyzeMetric = async (metricName, metricValue, dataKey) => {
    // 1. Prepare Graph Data from History
    const graphData = dbData.map((d, i) => ({
      x: i + 1, // Run number
      y: d[dataKey] !== undefined ? d[dataKey] : (d.net_profit || 0) // Fallback to profit if key not found
    })).slice(-10);

    // 2. Set Initial Data
    setAnalysisData({
      attribute: metricName,
      value: metricValue || "Calculating...",
      aiText: "Generating insights...",
      graphData: graphData
    });
    setIsAnalysisOpen(true);

    // 3. Fetch AI Analysis
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/analyze', {
        kpi_name: metricName,
        kpi_value: metricValue,
        context: { net_profit: results.net_profit, revenue: results.revenue },
        industry: 'manufacturing'
      });
      setAnalysisData(prev => ({ ...prev, aiText: res.data.analysis }));
    } catch (err) {
      setAnalysisData(prev => ({ ...prev, aiText: "AI Service Unavailable." }));
    }
  };

  // --- USE CONTEXT STATE ---
  const {
    financialInputs: inputs,
    setFinancialInputs: setInputs,
    financialResults: results,
    setFinancialResults: setResults,
    dbData,
    refreshDb
  } = useContext(SimulationContext);

  // --- DYNAMIC GRAPH STATE ---
  const [selectedMetrics, setSelectedMetrics] = useState(['energy_per_unit', 'recycling_rate', 'sustainability_score']);
  const [realTimeResults, setRealTimeResults] = useState({
    carbon_footprint: 0, net_waste: 0, carbon_cost: 0, sustainability_score: 0
  });

  // Dynamic Sustainability Calculation
  useEffect(() => {
    // Ensure all inputs are treated as numbers
    const energy = Number(inputs.energy_per_unit || 0);
    const water = Number(inputs.water_usage || 0);
    const waste = Number(inputs.waste_generated || 0);
    const renewable = Number(inputs.renewable_energy_percent || 0);
    const recycling = Number(inputs.recycling_rate || 0);
    const miles = Number(inputs.supply_chain_miles || 0);
    const tax = Number(inputs.carbon_tax_per_ton || 0);
    const units = Number(inputs.units_sold_per_month || 0);

    // Renewable energy reduces the energy footprint
    const energy_factor = 0.5 * (1 - (renewable / 100));

    // Transport
    const transport_emissions = miles * 0.1;

    // Explicitly handle the calculation
    let carbon_footprint_per_unit = ((energy * energy_factor) + (water * 0.1) + (waste * 1.2) + transport_emissions);
    let total_carbon = carbon_footprint_per_unit;

    // If units > 0, calculate total. Else keep as per-unit for display.
    if (units > 0) {
      total_carbon = total_carbon * units;
    }

    setPredictedCarbon(total_carbon);

    // --- REAL-TIME ESTIMATIONS ---
    const net_waste = (units > 0 ? units * waste : waste) * (1 - (recycling / 100));
    const carbon_cost = (total_carbon / 1000) * tax;

    let score = 50 + (renewable / 2) + (recycling / 2) - (carbon_footprint_per_unit * 0.5) - (waste * 0.5);
    const sustainability_score = Math.max(0, Math.min(100, Math.round(score)));

    setRealTimeResults({
      carbon_footprint: total_carbon,
      net_waste,
      carbon_cost,
      sustainability_score
    });

  }, [inputs]);

  const handleCompute = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:5000/api/manufacturing/compute', inputs);
      if (response.data.success) {
        setResults(response.data.data); // Update KPIs
        await refreshDb(); // ✅ INSTANT UPDATE: Refreshes the DB panel table immediately

        // LOG TO BLOCKCHAIN
        addBlock("SIMULATION_RUN", {
          revenue: response.data.data.revenue,
          profit: response.data.data.net_profit
        });
      }
    } catch (err) { alert("Server Connection Error"); }
    setLoading(false);
  };

  // --- DATA FOR MULTIPLE GRAPHS ---
  const waterfallData = [
    { name: 'Revenue', value: results.revenue },
    { name: 'Var Costs', value: -(inputs.units_sold_per_month * inputs.variable_cost_per_unit) },
    { name: 'Fixed/Opex', value: -inputs.monthly_fixed_opex },
    { name: 'Marketing', value: -inputs.monthly_marketing_spend },
    { name: 'Net Profit', value: results.net_profit }
  ];

  const pieData = [
    { name: 'Variable', value: inputs.units_sold_per_month * inputs.variable_cost_per_unit, fill: '#3b82f6' },
    { name: 'Fixed', value: parseFloat(inputs.monthly_fixed_opex), fill: '#ef4444' },
    { name: 'Marketing', value: parseFloat(inputs.monthly_marketing_spend), fill: '#f59e0b' }
  ];

  // Reverse DB data & Add Margin Calculation
  const trendData = [...(dbData || [])].reverse().map(d => ({
    ...d,
    margin: d.revenue ? ((d.net_profit / d.revenue) * 100).toFixed(1) : 0
  }));

  const COLORS = {
    bg: isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200',
    text: isDarkMode ? 'text-white' : 'text-slate-900'
  };

  return (
    <div className="p-8 space-y-6">
      {/* TABS NAVIGATION REMOVED - MOVED TO SIDEBAR */}

      {/* SECTION 1: UNIVERSAL CORE */}
      {activeSection === 'core' && (
        <div className="space-y-6">
          <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-xl font-bold ${COLORS.text}`}>Manufacturing Simulation</h2>
              <button onClick={handleCompute} className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2">
                {loading ? <Loader className="animate-spin" size={18} /> : <Save size={18} />} Run Simulation
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Input label="Units Sold/Mo" name="units_sold_per_month" val={inputs.units_sold_per_month} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Units Sold', inputs.units_sold_per_month, 'units_sold_per_month')} />
              <Input label="Selling Price" name="price_per_unit" val={inputs.price_per_unit} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Price', inputs.price_per_unit, 'price_per_unit')} />
              <Input label="Var Cost/Unit" name="variable_cost_per_unit" val={inputs.variable_cost_per_unit} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Variable Cost', inputs.variable_cost_per_unit, 'variable_cost_per_unit')} />
              <Input label="Marketing" name="monthly_marketing_spend" val={inputs.monthly_marketing_spend} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Marketing', inputs.monthly_marketing_spend, 'monthly_marketing_spend')} />
              <Input label="Fixed Opex" name="monthly_fixed_opex" val={inputs.monthly_fixed_opex} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Fixed Opex', inputs.monthly_fixed_opex, 'monthly_fixed_opex')} />
              <Input label="Capex Invest" name="monthly_capex_investment" val={inputs.monthly_capex_investment} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Capex', inputs.monthly_capex_investment, 'monthly_capex_investment')} />
              <Input label="Cash Reserve" name="cash_reserve" val={inputs.cash_reserve} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Cash Reserve', inputs.cash_reserve, 'cash_reserve')} />
              <Input label="Debt Payment" name="monthly_debt_payment" val={inputs.monthly_debt_payment} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Debt', inputs.monthly_debt_payment, 'monthly_debt_payment')} />
              <Input label="Prev Month Profit" name="previous_month_profit" val={inputs.previous_month_profit} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Prev Profit', inputs.previous_month_profit, 'previous_month_profit')} />
              <Input label="Current Assets" name="current_assets_value" val={inputs.current_assets_value} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Assets', inputs.current_assets_value, 'current_assets_value')} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card title="Revenue" value={results.revenue} icon={DollarSign} isDark={isDarkMode} />
            <Card title="CM1 Margin" value={results.cm1_margin} icon={Activity} isDark={isDarkMode} />
            <Card title="Net Profit" value={results.net_profit} icon={TrendingUp} isDark={isDarkMode} />
            <Card title="Break Even" value={results.break_even_units} icon={Activity} isDark={isDarkMode} />
          </div>
        </div>
      )}

      {/* SECTION 2: FINANCIAL WATERFALL (MULTIPLE GRAPHS) */}
      {activeSection === 'waterfall' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[400px]">
            <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
              <h3 className={`font-bold mb-4 ${COLORS.text}`}>Profitability Waterfall</h3>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={waterfallData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" fontSize={12} stroke={COLORS.text} />
                  <YAxis stroke={COLORS.text} />
                  <Tooltip
                    contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000' }}
                    cursor={{ fill: 'transparent' }}
                  />
                  <Bar dataKey="value">
                    {waterfallData.map((e, i) => <Cell key={i} fill={e.value >= 0 ? '#10b981' : '#ef4444'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
              <h3 className={`font-bold mb-4 ${COLORS.text}`}>Cost Distribution</h3>
              <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label />
                  <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* NEW: HISTORICAL TRENDS */}
          <div className={`p-6 rounded-xl border ${COLORS.bg} h-[400px]`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className={`font-bold ${COLORS.text}`}>Historical Trends (Price vs Profit vs Units)</h3>
              <span className="text-xs text-slate-500">Analysis of past data runs</span>
            </div>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis
                  dataKey="createdAt"
                  tickFormatter={(t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  stroke={COLORS.text}
                  fontSize={12}
                />
                <YAxis yAxisId="left" stroke="#3b82f6" label={{ value: 'Price ($)', angle: -90, position: 'insideLeft', fill: '#3b82f6' }} />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" label={{ value: 'Profit / Units', angle: 90, position: 'insideRight', fill: '#10b981' }} />
                <Tooltip
                  labelFormatter={(t) => new Date(t).toLocaleString()}
                  contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000' }}
                />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="price_per_unit" stroke="#3b82f6" name="Selling Price" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="net_profit" stroke="#10b981" name="Net Profit" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="units_sold_per_month" stroke="#f59e0b" name="Units Sold" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* SECTION 3: VAULT AI ANALYST */}
      {activeSection === 'analyst' && (
        <div className="space-y-6">

          {/* CHECK IF DB DATA EXISTS BEFORE RENDERING ANALYTICS */}
          {(!dbData || dbData.length === 0) ? (
            <div className={`p-12 text-center rounded-xl border ${COLORS.bg}`}>
              <Bot size={48} className="mx-auto mb-4 text-purple-500 opacity-50" />
              <h3 className={`text-xl font-bold ${COLORS.text}`}>No Simulation Data Yet</h3>
              <p className="text-slate-500 mt-2">Run a simulation in the "Core" tab to activate the AI Analyst.</p>
            </div>
          ) : (
            <>
              {/* 1. SUMMARY CARDS: BEST PERFORMANCE */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                  <div className="text-slate-400 text-sm mb-1">All-Time Best Revenue</div>
                  <div className={`text-2xl font-bold ${COLORS.text}`}>
                    ${Math.max(...dbData.map(d => d.revenue || 0), 0).toLocaleString()}
                  </div>
                </div>
                <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                  <div className="text-slate-400 text-sm mb-1">Highest Net Profit</div>
                  <div className={`text-2xl font-bold text-green-500`}>
                    ${Math.max(...dbData.map(d => d.net_profit || 0), 0).toLocaleString()}
                  </div>
                </div>
                <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                  <div className="text-slate-400 text-sm mb-1">Total Simulations Run</div>
                  <div className={`text-2xl font-bold ${COLORS.text}`}>
                    {dbData.length}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[800px] lg:h-[600px]">

                {/* 2. MULTI-METRIC GALLERY (Grid of 4 Charts) */}
                <div className="col-span-1 lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 h-full overflow-y-auto pr-2 custom-scrollbar">

                  {/* Chart 1: Revenue */}
                  <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                    <div className="flex justify-between items-center mb-2">
                      <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><TrendingUp size={14} /> Revenue Trend</h4>
                      <button onClick={() => handleAnalyzeMetric('Revenue', results.revenue, 'revenue')} className="text-[10px] bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="createdAt" hide />
                        <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                        <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Chart 2: Net Profit */}
                  <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                    <div className="flex justify-between items-center mb-2">
                      <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><DollarSign size={14} /> Net Profit</h4>
                      <button onClick={() => handleAnalyzeMetric('Net Profit', results.net_profit, 'net_profit')} className="text-[10px] bg-green-100 text-green-600 px-2 py-1 rounded hover:bg-green-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="createdAt" hide />
                        <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                        <Line type="monotone" dataKey="net_profit" stroke="#10b981" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Chart 3: Units Sold */}
                  <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                    <div className="flex justify-between items-center mb-2">
                      <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><Activity size={14} /> Units Sold</h4>
                      <button onClick={() => handleAnalyzeMetric('Units Sold', inputs.units_sold_per_month, 'units_sold_per_month')} className="text-[10px] bg-amber-100 text-amber-600 px-2 py-1 rounded hover:bg-amber-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="createdAt" hide />
                        <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                        <Line type="monotone" dataKey="units_sold_per_month" stroke="#f59e0b" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Chart 4: Profit Margin */}
                  <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                    <div className="flex justify-between items-center mb-2">
                      <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><TrendingUp size={14} /> Profit Margin %</h4>
                      <button onClick={() => handleAnalyzeMetric('Profit Margin', results.net_profit, 'cm3_margin')} className="text-[10px] bg-purple-100 text-purple-600 px-2 py-1 rounded hover:bg-purple-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="createdAt" hide />
                        <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                        <Line type="monotone" dataKey="margin" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                </div>

                {/* 3. AI CHAT INTERFACE (Redesigned) */}
                <div className={`col-span-1 p-6 rounded-xl border ${COLORS.bg} flex flex-col h-full shadow-lg`}>
                  <h3 className={`font-bold mb-4 ${COLORS.text} flex items-center gap-2 border-b border-slate-700 pb-2`}>
                    <Bot size={20} className="text-purple-500" /> AI Analyst Chat
                  </h3>

                  <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
                    {chatHistory.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'ai' && <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center mr-2 mt-1"><Bot size={12} className="text-white" /></div>}
                        <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : isDarkMode ? 'bg-slate-800 text-slate-200 rounded-bl-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'
                          }`}>
                          {msg.content}
                        </div>
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="flex justify-start">
                        <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center mr-2 mt-1"><Bot size={12} className="text-white" /></div>
                        <div className={`p-3 rounded-2xl rounded-bl-none text-sm ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                          <div className="flex gap-1"><span className="animate-bounce">.</span><span className="animate-bounce delay-100">.</span><span className="animate-bounce delay-200">.</span></div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={`flex gap-2 p-2 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                    <input
                      type="text"
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                      placeholder="Ask about your data..."
                      className={`flex-1 bg-transparent border-none outline-none text-sm px-2 ${isDarkMode ? 'text-white placeholder:text-slate-500' : 'text-slate-900 placeholder:text-slate-400'}`}
                    />
                    <button
                      onClick={handleChat}
                      disabled={chatLoading}
                      className="p-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

        </div>
      )}
      {/* SECTION 5: SUSTAINABILITY COMMAND CENTER */}
      {activeSection === 'sustainability' && (
        <div className="space-y-8 animate-in fade-in duration-500">

          {/* HEADER SECTION */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-500/20 rounded-xl border border-green-500/30 backdrop-blur-md">
                <Leaf className="text-green-500 w-8 h-8" />
              </div>
              <div>
                <h2 className={`text-2xl font-bold ${COLORS.text}`}>Sustainability Command Center</h2>
                <p className="text-slate-400 text-sm">Real-time ESG monitoring and impact analysis</p>
              </div>
            </div>
            <button
              onClick={handleCompute}
              className="group relative overflow-hidden bg-gradient-to-r from-emerald-600 to-green-600 text-white px-8 py-3 rounded-xl flex items-center gap-2 hover:shadow-lg hover:shadow-green-500/20 transition-all duration-300 transform active:scale-95"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              {loading ? <Loader className="animate-spin" size={20} /> : <Zap size={20} className="fill-current" />}
              <span className="relative font-semibold">Calculate ESG Impact</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* LEFT COLUMN: INPUTS (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* RESOURCE INPUTS */}
              <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-900/40 border-slate-700/50' : 'bg-white/60 border-slate-200'} backdrop-blur-xl shadow-xl transition-all hover:border-blue-500/30`}>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Droplets size={16} /> Resource Consumption
                </h3>
                <div className="space-y-4">
                  <div className="group">
                    <Input label="Energy / Unit (kWh)" name="energy_per_unit" val={inputs.energy_per_unit} set={setInputs} icon={<Zap size={14} />} />
                  </div>
                  <Input label="Water Usage (L)" name="water_usage" val={inputs.water_usage} set={setInputs} icon={<Droplets size={14} />} />
                  <Input label="Waste Generated (kg)" name="waste_generated" val={inputs.waste_generated} set={setInputs} icon={<Trash2 size={14} />} />
                  <Input label="Renewable Energy %" name="renewable_energy_percent" val={inputs.renewable_energy_percent} set={setInputs} icon={<Recycle size={14} />} />
                </div>
              </div>

              {/* POLICY INPUTS */}
              <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-900/40 border-slate-700/50' : 'bg-white/60 border-slate-200'} backdrop-blur-xl shadow-xl transition-all hover:border-purple-500/30`}>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Gavel size={16} /> Policy & Audit
                </h3>
                <div className="space-y-4">
                  <Input label="Recycling Rate %" name="recycling_rate" val={inputs.recycling_rate} set={setInputs} icon={<Recycle size={14} />} />
                  <Input label="Supply Chain Miles" name="supply_chain_miles" val={inputs.supply_chain_miles} set={setInputs} icon={<Truck size={14} />} />
                  <Input label="Carbon Tax ($/Ton)" name="carbon_tax_per_ton" val={inputs.carbon_tax_per_ton} set={setInputs} icon={<DollarSign size={14} />} />
                </div>
              </div>
            </div>

            {/* MIDDLE COLUMN: HERO SCORE & RADAR (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className={`flex-1 p-1 rounded-3xl bg-gradient-to-br from-green-500/20 via-emerald-500/5 to-transparent relative overflow-hidden border ${isDarkMode ? 'border-green-500/30' : 'border-green-200'}`}>
                <div className={`h-full w-full rounded-[20px] ${isDarkMode ? 'bg-slate-900/80' : 'bg-white/80'} backdrop-blur-2xl p-6 flex flex-col items-center justify-center relative`}>

                  {/* Grade Badge */}
                  <div className={`absolute top-6 right-6 px-4 py-1 rounded-full text-sm font-bold border ${realTimeResults.sustainability_score >= 80 ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'}`}>
                    GRADE {realTimeResults.sustainability_score >= 80 ? 'A+' : (realTimeResults.sustainability_score >= 50 ? 'B' : 'C')}
                  </div>

                  <h3 className={`font-bold mb-6 ${COLORS.text} text-center text-lg`}>Sustainability Index</h3>

                  {/* Animated Ring */}
                  <div className="relative w-48 h-48 flex items-center justify-center mb-6">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-700/30" />
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                      <circle
                        cx="96" cy="96" r="90"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-green-500 transition-all duration-1000 ease-out"
                        strokeDasharray={565} // 2 * PI * 90
                        strokeDashoffset={565 - (565 * (realTimeResults.sustainability_score || 0) / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="text-center z-10">
                      <span className={`text-5xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                        {realTimeResults.sustainability_score?.toFixed(0) || 0}
                      </span>
                      <div className="text-xs text-slate-400 uppercase tracking-widest mt-1">Score</div>
                    </div>
                  </div>

                  <div className="w-full h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                        { subject: 'Energy', A: inputs.renewable_energy_percent, fullMark: 100 },
                        { subject: 'Waste', A: inputs.recycling_rate, fullMark: 100 },
                        { subject: 'Water', A: 100 - (inputs.water_usage > 100 ? 100 : inputs.water_usage), fullMark: 100 },
                        { subject: 'Carbon', A: Math.max(0, 100 - (realTimeResults.carbon_footprint / 1000)), fullMark: 100 },
                        { subject: 'Social', A: 80, fullMark: 100 },
                      ]}>
                        <PolarGrid stroke={isDarkMode ? "#334155" : "#e2e8f0"} />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: isDarkMode ? '#94a3b8' : '#64748b', fontSize: 10 }} />
                        <Radar name="Score" dataKey="A" stroke="#22c55e" strokeWidth={2} fill="#22c55e" fillOpacity={0.3} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: GRAPHS & IMPACT (4 cols) */}
            <div className="lg:col-span-4 space-y-6">

              {/* DYNAMIC MONITOR */}
              <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-900/40 border-slate-700/50' : 'bg-white/60 border-slate-200'} backdrop-blur-xl shadow-xl flex flex-col h-[350px]`}>
                <h3 className={`font-bold mb-4 ${COLORS.text} flex items-center gap-2`}>
                  <Activity size={18} className="text-blue-500" /> Dynamic Monitor
                </h3>

                {/* Pills Selector */}
                <div className="flex flex-wrap gap-2 mb-4 overflow-y-auto max-h-[80px] scrollbar-thin">
                  {['energy_per_unit', 'water_usage', 'waste_generated', 'renewable_energy_percent', 'recycling_rate', 'sustainability_score'].map(metric => (
                    <button
                      key={metric}
                      onClick={() => setSelectedMetrics(prev => prev.includes(metric) ? prev.filter(p => p !== metric) : [...prev, metric])}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 border ${selectedMetrics.includes(metric)
                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.2)]'
                        : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-700'
                        }`}
                    >
                      {metric.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>

                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{ name: 'Current', ...inputs, sustainability_score: realTimeResults.sustainability_score }]}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      {selectedMetrics.map((metric, index) => (
                        <Bar
                          key={metric}
                          dataKey={metric}
                          fill={`hsl(${210 + (index * 40)}, 80%, 60%)`}
                          radius={[4, 4, 0, 0]}
                          animationDuration={300}
                        >
                          <Cell fill={`hsl(${210 + (index * 40)}, 80%, 60%)`} />
                        </Bar>
                      ))}
                      <Tooltip
                        cursor={{ fill: 'transparent' }}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-slate-900/90 border border-slate-700 p-3 rounded-lg shadow-xl backdrop-blur-md">
                                {payload.map((p, i) => (
                                  <div key={i} className="flex items-center gap-2 text-xs mb-1">
                                    <div className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
                                    <span className="text-slate-300 capitalize">{p.name.replace(/_/g, ' ')}:</span>
                                    <span className="font-bold text-white">{Number(p.value).toLocaleString()}</span>
                                  </div>
                                ))}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* IMPACT STATS ROW */}
              <div className="grid grid-cols-2 gap-4">
                <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-900/40 border-slate-700/50' : 'bg-white/60 border-slate-200'} backdrop-blur-xl`}>
                  <div className="text-xs text-slate-400 mb-1">Net Waste</div>
                  <div className="text-2xl font-bold text-amber-500">{(realTimeResults.net_waste || 0).toLocaleString()}</div>
                  <div className="text-[10px] text-slate-500">kg post-recycle</div>
                </div>
                <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-900/40 border-slate-700/50' : 'bg-white/60 border-slate-200'} backdrop-blur-xl`}>
                  <div className="text-xs text-slate-400 mb-1">Carbon Tax</div>
                  <div className="text-2xl font-bold text-emerald-400">${(realTimeResults.carbon_cost || 0).toLocaleString()}</div>
                  <div className="text-[10px] text-slate-500">estimated cost</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: BLOCKCHAIN AUDIT */}
      {activeSection === 'blockchain' && (
        <BlockchainView blockchain={blockchain} />
      )}

      {/* SECTION 4: DATABASE RECORDS */}
      {activeSection === 'database' && (
        <DatabaseView activeIndustry="financials" />
      )}

      {/* AI ANALYSIS MODAL */}
      <AIAnalysisModal
        isOpen={isAnalysisOpen}
        onClose={() => setIsAnalysisOpen(false)}
        data={analysisData || {}}
      />
    </div>
  );
};

// HELPER COMPONENTS
const TabBtn = ({ id, label, icon: Icon, active, set }) => (
  <button onClick={() => set(id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg ${active === id ? 'bg-blue-600 text-white' : 'text-slate-400'}`}><Icon size={18} />{label}</button>
);

// Helper Component for Inputs
const Input = ({ label, name, val, set, icon, onAnalyze }) => (
  <div className="flex flex-col gap-1">
    <label className={`text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-2`}>
      {icon && <span className="text-slate-400">{icon}</span>}
      {label}
    </label>
    <div className="relative">
      <input
        type="number"
        value={val}
        onChange={(e) => set(prev => ({ ...prev, [name]: parseFloat(e.target.value) || 0 }))}
        className="w-full p-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all font-mono text-sm"
      />
      {onAnalyze && (
        <button
          onClick={onAnalyze}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-green-400 hover:bg-green-500/10 rounded-md transition-colors"
          title="Ask AI Agent"
        >
          <Bot size={16} />
        </button>
      )}
    </div>
  </div>
);

const Card = ({ title, value, icon: Icon, isDark }) => (
  <div className={`p-6 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
    <div className="flex justify-between items-center mb-2"><span className="text-slate-400 text-sm">{title}</span><Icon className="text-blue-500" size={18} /></div>
    <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>${value?.toLocaleString()}</div>
  </div>
);

export default ManufacturingView;