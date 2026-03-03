import React, { useState, useContext, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, LineChart, Line, Legend, AreaChart, Area
} from 'recharts';
import {
    Save, Loader, TrendingUp, DollarSign, Package, Truck, Clock, Activity, Brain, Settings, Database, Navigation, MapPin, AlertTriangle, Leaf, Send, Bot
} from 'lucide-react';
import axios from 'axios';
import { SimulationContext } from '../../context/SimulationContext';
import DatabaseView from '../DatabaseView';
import AIAnalysisModal from './AIAnalysisModal';

const LogisticsView = ({ isDarkMode, activeSection, setActiveSection }) => {
    const [loading, setLoading] = useState(false);
    const [predictedEmissions, setPredictedEmissions] = useState(0);



    // --- CHAT STATE ---
    const [chatMessage, setChatMessage] = useState('');
    const [chatHistory, setChatHistory] = useState([
        { role: 'ai', content: "Hello! I am the Logistics Vault AI Analyst. Ask me about your Fleet Efficiency, Cost per Order, or Delivery Times!" }
    ]);
    const [chatLoading, setChatLoading] = useState(false);

    // --- AI MODAL STATE ---
    const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
    const [analysisData, setAnalysisData] = useState(null);

    // --- USE CONTEXT STATE ---
    const {
        logisticsInputs: inputs,
        setLogisticsInputs: setInputs,
        logisticsResults: results,
        setLogisticsResults: setResults,
        logisticsDbData: dbData,
        refreshLogisticsDb: refreshDb
    } = useContext(SimulationContext);

    // Dynamic Sustainability Calculation
    useEffect(() => {
        const dist = parseFloat(inputs.avg_distance_per_delivery) || 0;
        const orders = parseFloat(inputs.total_orders_per_month) || 0;
        const complete = parseFloat(inputs.completed_orders) || orders; // Simplified
        const totalDist = complete * dist;

        let liters = parseFloat(inputs.fuel_consumption_liters) || 0;
        const eff = parseFloat(inputs.fuel_consumption_per_100km) || 0;

        if (liters === 0 && eff > 0) {
            liters = (totalDist / 100) * eff;
        }

        const ev = parseFloat(inputs.electric_vehicle_percent) || 0;
        const factor = 2.68;
        const emissions = (liters * factor) * (1 - (ev / 100));

        setPredictedEmissions(emissions);
    }, [inputs]);

    const handleCompute = async () => {
        setLoading(true);
        try {
            const response = await axios.post('http://127.0.0.1:5000/api/logistics/compute', inputs);
            if (response.data.success) {
                setResults({ ...inputs, ...response.data.data });
                await refreshDb();
            }
        } catch (err) { alert("Server Connection Error"); }
        setLoading(false);
    };

    const handleChat = async () => {
        if (!chatMessage.trim()) return;
        const userMsg = { role: 'user', content: chatMessage };
        setChatHistory(prev => [...prev, userMsg]);
        setChatMessage('');
        setChatLoading(true);

        try {
            const res = await axios.post('http://127.0.0.1:5000/api/chat', {
                message: userMsg.content,
                industry: 'logistics'
            });
            setChatHistory(prev => [...prev, { role: 'ai', content: res.data.reply }]);
        } catch (err) {
            setChatHistory(prev => [...prev, { role: 'ai', content: "Error connecting to AI Analyst." }]);
        }
        setChatLoading(false);
    };

    const handleAnalyzeMetric = async (metricName, metricValue, dataKey) => {
        // 1. Prepare Graph Data
        const graphData = dbData.map((d, i) => ({
            x: i + 1,
            y: d[dataKey] !== undefined ? d[dataKey] : (d.net_profit || 0)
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
                context: { net_profit: results.net_profit, revenue: results.total_revenue },
                industry: 'logistics'
            });
            setAnalysisData(prev => ({ ...prev, aiText: res.data.analysis }));
        } catch (err) {
            setAnalysisData(prev => ({ ...prev, aiText: "AI Service Unavailable." }));
        }
    };

    // --- DATA VISUALIZATION PREP ---
    const waterfallData = [
        { name: 'Revenue', value: results.total_revenue },
        { name: 'Ops Cost', value: -(results.operational_cost - (results.total_fuel_cost || 0)) }, // Sep Fuel
        { name: 'Fuel Cost', value: -(results.total_fuel_cost || 0) }, // New
        { name: 'Marketing', value: -inputs.monthly_marketing_spend },
        { name: 'Fixed Opex', value: -inputs.monthly_fixed_opex },
        { name: 'Net Profit', value: results.net_profit }
    ];

    const pieData = [
        { name: 'Ops', value: results.operational_cost, fill: '#3b82f6' },
        { name: 'Marketing', value: parseFloat(inputs.monthly_marketing_spend), fill: '#f59e0b' },
        { name: 'Fixed Opex', value: parseFloat(inputs.monthly_fixed_opex), fill: '#ef4444' }
    ];

    const trendData = [...(dbData || [])].reverse().map(d => ({
        ...d,
        margin: d.total_revenue ? ((d.net_profit / d.total_revenue) * 100).toFixed(1) : 0
    }));

    const COLORS = {
        bg: isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200',
        text: isDarkMode ? 'text-white' : 'text-slate-900'
    };

    return (
        <div className="p-8 space-y-6">
            {/* TABS NAVIGATION REMOVED - MOVED TO SIDEBAR */}

            {/* SECTION 1: LOGISTICS INPUTS */}
            {activeSection === 'core' && (
                <div className="space-y-6">
                    <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className={`text-xl font-bold ${COLORS.text}`}>Logistics & Fleet Simulation</h2>
                            <button onClick={handleCompute} className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2">
                                {loading ? <Loader className="animate-spin" size={18} /> : <Save size={18} />} Run Simulation
                            </button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            <Input label="Orders/Mo" name="total_orders_per_month" val={inputs.total_orders_per_month} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Total Orders', inputs.total_orders_per_month, 'total_orders_per_month')} />
                            <Input label="Avg Order Value" name="avg_revenue_per_order" val={inputs.avg_revenue_per_order} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Avg Revenue', inputs.avg_revenue_per_order, 'avg_revenue_per_order')} />
                            <Input label="Avg Distance (km)" name="avg_distance_per_delivery" val={inputs.avg_distance_per_delivery} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Avg Distance', inputs.avg_distance_per_delivery, 'avg_distance_per_delivery')} />
                            <Input label="Fuel Cost ($/L)" name="fuel_price_per_liter" val={inputs.fuel_price_per_liter} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Fuel Price', inputs.fuel_price_per_liter, 'fuel_price_per_liter')} />
                            <Input label="EV Fleet %" name="electric_vehicle_percent" val={inputs.electric_vehicle_percent} set={setInputs} onAnalyze={() => handleAnalyzeMetric('EV Percent', inputs.electric_vehicle_percent, 'electric_vehicle_percent')} />
                            <Input label="Fleet Size" name="vehicles_available" val={inputs.vehicles_available} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Fleet Size', inputs.vehicles_available, 'vehicles_available')} />
                            <Input label="Ops Cost/Order" name="avg_operational_cost_per_order" val={inputs.avg_operational_cost_per_order} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Ops Cost per Order', inputs.avg_operational_cost_per_order, 'avg_operational_cost_per_order')} />
                            <Input label="Marketing" name="monthly_marketing_spend" val={inputs.monthly_marketing_spend} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Marketing', inputs.monthly_marketing_spend, 'monthly_marketing_spend')} />
                            <Input label="Fixed Opex" name="monthly_fixed_opex" val={inputs.monthly_fixed_opex} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Fixed Opex', inputs.monthly_fixed_opex, 'monthly_fixed_opex')} />
                            <Input label="Fuel Eff (L/100km)" name="fuel_consumption_per_100km" val={inputs.fuel_consumption_per_100km} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Fuel Efficiency', inputs.fuel_consumption_per_100km, 'fuel_consumption_per_100km')} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card title="Total Revenue" value={results.total_revenue} icon={DollarSign} isDark={isDarkMode} />
                        <Card title="Completed Orders" value={results.completed_orders} icon={Package} isDark={isDarkMode} />
                        <Card title="Net Profit" value={results.net_profit} icon={TrendingUp} isDark={isDarkMode} />
                        <Card title="Profit / Order" value={results.profit_per_delivery} icon={Activity} isDark={isDarkMode} />

                        <Card title="Revenue / KM" value={results.revenue_per_km} icon={Navigation} isDark={isDarkMode} />
                        <Card title="Fuel Cost / KM" value={results.fuel_cost_per_km} icon={Truck} isDark={isDarkMode} />
                        <Card title="Total Ops Cost" value={results.operational_cost} icon={Settings} isDark={isDarkMode} />
                        <Card title="Fleet Emissions" value={results.fleet_emissions} icon={Leaf} isDark={isDarkMode} />
                    </div>
                </div>
            )}

            {/* SECTION 2: FINANCIAL WATERFALL */}
            {activeSection === 'waterfall' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[400px]">
                        {/* Waterfall */}
                        <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                            <h3 className={`font-bold mb-4 ${COLORS.text}`}>Profitability Waterfall</h3>
                            <ResponsiveContainer width="100%" height="90%">
                                <BarChart data={waterfallData}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                    <XAxis dataKey="name" fontSize={10} stroke={COLORS.text} />
                                    <YAxis stroke={COLORS.text} />
                                    <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', color: isDarkMode ? '#fff' : '#000' }} cursor={{ fill: 'transparent' }} />
                                    <Bar dataKey="value">
                                        {waterfallData.map((e, i) => <Cell key={i} fill={e.value >= 0 ? '#10b981' : '#ef4444'} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        {/* Cost Pie */}
                        <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                            <h3 className={`font-bold mb-4 ${COLORS.text}`}>Cost Breakdown</h3>
                            <ResponsiveContainer width="100%" height="90%">
                                <PieChart>
                                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label />
                                    <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', color: isDarkMode ? '#fff' : '#000' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Historical Trends */}
                    <div className={`p-6 rounded-xl border ${COLORS.bg} h-[400px]`}>
                        <h3 className={`font-bold mb-4 ${COLORS.text}`}>Logistics Efficiency Trends</h3>
                        <ResponsiveContainer width="100%" height="90%">
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                <XAxis dataKey="createdAt" hide />
                                <YAxis yAxisId="left" stroke="#3b82f6" />
                                <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', color: isDarkMode ? '#fff' : '#000' }} />
                                <Legend />
                                <Line yAxisId="left" type="monotone" dataKey="total_revenue" stroke="#3b82f6" name="Revenue" strokeWidth={2} />
                                <Line yAxisId="right" type="monotone" dataKey="completed_orders" stroke="#f59e0b" name="Orders" strokeWidth={2} />
                                <Line yAxisId="left" type="monotone" dataKey="net_profit" stroke="#10b981" name="Net Profit" strokeWidth={2} strokeDasharray="5 5" />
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
                            {/* Top Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Card title="Best Revenue" value={Math.max(...dbData.map(d => d.total_revenue || 0), 0)} icon={DollarSign} isDark={isDarkMode} />
                                <Card title="Highest Profit" value={Math.max(...dbData.map(d => d.net_profit || 0), 0)} icon={TrendingUp} isDark={isDarkMode} />
                                <Card title="Total Runs" value={dbData.length} icon={Activity} isDark={isDarkMode} />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[800px] lg:h-[600px]">
                                {/* 4-Grid Charts */}
                                <div className="col-span-1 lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 h-full overflow-y-auto pr-2 custom-scrollbar">
                                    {/* Chart 1: Revenue Trend */}
                                    <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><TrendingUp size={14} /> Revenue Trend</h4>
                                            <button onClick={() => handleAnalyzeMetric('Revenue')} className="text-[10px] bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                                        </div>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={trendData}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                                <XAxis dataKey="createdAt" hide />
                                                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                                                <Line type="monotone" dataKey="total_revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Chart 2: Net Profit */}
                                    <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><DollarSign size={14} /> Net Profit</h4>
                                            <button onClick={() => handleAnalyzeMetric('Net Profit')} className="text-[10px] bg-green-100 text-green-600 px-2 py-1 rounded hover:bg-green-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                                        </div>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={trendData}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                                <XAxis dataKey="createdAt" hide />
                                                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                                                <Line type="monotone" dataKey="net_profit" stroke="#10b981" strokeWidth={2} dot={false} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Chart 3: Order Volume */}
                                    <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><Package size={14} /> Order Volume</h4>
                                            <button onClick={() => handleAnalyzeMetric('Order Volume')} className="text-[10px] bg-amber-100 text-amber-600 px-2 py-1 rounded hover:bg-amber-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                                        </div>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={trendData}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                                <XAxis dataKey="createdAt" hide />
                                                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                                                <Line type="monotone" dataKey="monthly_orders" stroke="#f59e0b" strokeWidth={2} dot={false} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Chart 4: Profit Margin */}
                                    <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><Activity size={14} /> Profit Margin %</h4>
                                            <button onClick={() => handleAnalyzeMetric('Profit Margin')} className="text-[10px] bg-purple-100 text-purple-600 px-2 py-1 rounded hover:bg-purple-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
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

                                {/* Chat Interface */}
                                <div className={`col-span-1 p-6 rounded-xl border ${COLORS.bg} flex flex-col h-full shadow-lg`}>
                                    <h3 className={`font-bold mb-4 ${COLORS.text} flex items-center gap-2 border-b border-slate-700 pb-2`}>
                                        <Bot size={20} className="text-purple-500" /> AI Analyst Chat
                                    </h3>
                                    <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
                                        {chatHistory.map((msg, i) => (
                                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'}`}>
                                                    {msg.content}
                                                </div>
                                            </div>
                                        ))}
                                        {chatLoading && <div className="text-xs text-slate-500">AI is thinking...</div>}
                                    </div>
                                    <div className="flex gap-2">
                                        <input type="text" value={chatMessage} onChange={e => setChatMessage(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleChat()} placeholder="Ask about logistics..." className={`flex-1 bg-transparent border rounded p-2 text-sm ${isDarkMode ? 'text-white border-slate-700' : 'text-black border-slate-200'}`} />
                                        <button onClick={handleChat} className="p-2 bg-purple-600 text-white rounded"><Send size={16} /></button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
            {/* SECTION: SUSTAINABILITY */}
            {activeSection === 'sustainability' && (
                <div className="space-y-6">
                    <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                        <h2 className={`text-xl font-bold mb-6 ${COLORS.text} flex items-center gap-2`}>
                            <Leaf className="text-green-500" /> Fleet Sustainability
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input label="Fleet Emissions Factor (kg CO2/L)" name="emissions_factor" val={inputs.emissions_factor} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Emissions Factor')} />
                            <Input label="Electric Vehicle %" name="electric_vehicle_percent" val={inputs.electric_vehicle_percent} set={setInputs} onAnalyze={() => handleAnalyzeMetric('EV Percent')} />
                        </div>
                        <div className="mt-8 flex justify-end">
                            <button onClick={handleCompute} className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition-colors">
                                {loading ? <Loader className="animate-spin" size={18} /> : <Save size={18} />} Calculate Emissions
                            </button>
                        </div>
                    </div>

                    <div className={`p-6 rounded-xl border ${COLORS.bg} mb-6`}>
                        <h2 className={`text-xl font-bold mb-6 ${COLORS.text} flex items-center gap-2`}>
                            <Leaf className="text-green-500" /> Sustainability Metrics
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Input label="Fuel Efficiency (L/100km)" name="fuel_consumption_per_100km" val={inputs.fuel_consumption_per_100km} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Fuel Efficiency', inputs.fuel_consumption_per_100km, 'fuel_consumption_per_100km')} />
                            <Input label="EV Fleet %" name="electric_vehicle_percent" val={inputs.electric_vehicle_percent} set={setInputs} onAnalyze={() => handleAnalyzeMetric('EV Percent', inputs.electric_vehicle_percent, 'electric_vehicle_percent')} />
                            <Input label="Manual Fuel (Liters)" name="fuel_consumption_liters" val={inputs.fuel_consumption_liters} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Total Fuel', inputs.fuel_consumption_liters, 'fuel_consumption_liters')} />
                        </div>
                        <div className="mt-8 flex justify-end">
                            <button onClick={handleCompute} className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition-colors">
                                {loading ? <Loader className="animate-spin" size={18} /> : <Save size={18} />} Calculate Impact
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className={`font-bold ${COLORS.text}`}>Fleet Carbon Emissions</h3>
                                <Leaf className="text-green-500" size={24} />
                            </div>
                            <div className="text-4xl font-bold text-green-500 mb-2">
                                {predictedEmissions > 0 ? predictedEmissions.toLocaleString(undefined, { maximumFractionDigits: 1 }) : (results.fleet_emissions?.toLocaleString() || 0)} <span className="text-sm text-slate-500 font-normal">kg CO2e (Est)</span>
                            </div>
                            <p className="text-sm text-slate-400">Total tailpipe emissions calculated from fuel usage and vehicle efficiency.</p>
                        </div>
                        {/* SUSTAINABILITY TREND GRAPH */}
                        <div className={`p-6 rounded-xl border ${COLORS.bg} h-[250px]`}>
                            <h3 className={`font-bold mb-4 ${COLORS.text}`}>Emissions Trend</h3>
                            <ResponsiveContainer width="100%" height="80%">
                                <AreaChart data={dbData.slice(-10)}>
                                    <defs>
                                        <linearGradient id="colorFleet" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                    <XAxis dataKey="id" hide />
                                    <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000' }} />
                                    <Area type="monotone" dataKey="fleet_emissions" stroke="#22c55e" fill="url(#colorFleet)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {/* SECTION 4: DATABASE RECORDS */}
            {activeSection === 'database' && (
                <DatabaseView activeIndustry="logistics" />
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

// --- SUB-COMPONENTS ---
const TabBtn = ({ id, label, icon: Icon, active, set }) => (
    <button onClick={() => set(id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg ${active === id ? 'bg-blue-600 text-white' : 'text-slate-400'}`}><Icon size={18} />{label}</button>
);

const Input = ({ label, name, val, set, onAnalyze }) => (
    <div className="relative">
        <div className="flex justify-between items-center mb-1">
            <label className="text-[10px] text-slate-500 uppercase">{label}</label>
            {onAnalyze && (
                <button onClick={onAnalyze} className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center gap-1">
                    <Brain size={10} /> Analyze
                </button>
            )}
        </div>
        <input type="number" value={val} onChange={(e) => set(p => ({ ...p, [name]: parseFloat(e.target.value) || 0 }))} className="w-full bg-slate-800 border-slate-700 p-2 rounded text-white" />
    </div>
);

const Card = ({ title, value, icon: Icon, isDark }) => (
    <div className={`p-6 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex justify-between items-center mb-2"><span className="text-slate-400 text-sm">{title}</span><Icon className="text-blue-500" size={18} /></div>
        <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{typeof value === 'number' ? value.toLocaleString() : value}</div>
    </div>
);

const MiniChart = ({ title, data, dataKey, color, onAnalyze, isDark }) => (
    <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} h-[280px] flex flex-col`}>
        <div className="flex justify-between items-center mb-2">
            <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{title}</h4>
            <button onClick={onAnalyze} className="text-[10px] bg-blue-100 text-blue-600 px-2 py-1 rounded flex gap-1 items-center"><Brain size={10} /> Analyze</button>
        </div>
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
                <defs><linearGradient id={`grad${dataKey}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={color} stopOpacity={0.3} /><stop offset="95%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <Tooltip contentStyle={{ backgroundColor: isDark ? '#0f172a' : '#fff', color: isDark ? '#fff' : '#000', fontSize: '12px' }} />
                <Area type="monotone" dataKey={dataKey} stroke={color} fill={`url(#grad${dataKey})`} strokeWidth={2} />
            </AreaChart>
        </ResponsiveContainer>
    </div>
);

export default LogisticsView;
