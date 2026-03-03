import React, { useState, useContext, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, LineChart, Line, Legend, AreaChart, Area
} from 'recharts';
import {
    DollarSign, Users, MousePointer, CreditCard, Activity, TrendingUp, Brain, Settings, Database, Server, RefreshCw, AlertTriangle, Leaf, Save, Loader, Send, Bot
} from 'lucide-react';
import axios from 'axios';
import { SimulationContext } from '../../context/SimulationContext';
import DatabaseView from '../DatabaseView';
import AIAnalysisModal from './AIAnalysisModal';

const SaaSView = ({ isDarkMode, activeSection, setActiveSection }) => {
    const [loading, setLoading] = useState(false);
    const [predictedCarbon, setPredictedCarbon] = useState(0);



    // --- CHAT STATE ---
    const [chatMessage, setChatMessage] = useState('');
    const [chatHistory, setChatHistory] = useState([
        { role: 'ai', content: "Hello! I am the SaaS Vault AI Analyst. Ask me about your MRR, Churn, or LTV!" }
    ]);
    const [chatLoading, setChatLoading] = useState(false);

    // --- AI MODAL STATE ---
    const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
    const [analysisData, setAnalysisData] = useState(null);

    // --- USE CONTEXT STATE ---
    const {
        saasInputs: inputs,
        setSaasInputs: setInputs,
        saasResults: results,
        setSaasResults: setResults,
        saasDbData: dbData,
        refreshSaasDb: refreshDb
    } = useContext(SimulationContext);

    // Dynamic Sustainability Calculation
    useEffect(() => {
        const energy = parseFloat(inputs.server_energy_monthly) || 0;
        const waste = parseFloat(inputs.digital_waste) || 0;
        const score = parseFloat(inputs.cloud_efficiency_score) || 1;

        const effFactor = 1 - ((score - 1) * 0.05);
        const carbon = ((energy * 0.4) + (waste * 0.1)) * effFactor;

        setPredictedCarbon(carbon);
    }, [inputs]);

    const handleCompute = async () => {
        setLoading(true);
        try {
            const response = await axios.post('http://127.0.0.1:5000/api/saas/compute', inputs);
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
                industry: 'saas'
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
                context: { net_profit: results.net_profit, mrr: results.mrr },
                industry: 'saas'
            });
            setAnalysisData(prev => ({ ...prev, aiText: res.data.analysis }));
        } catch (err) {
            setAnalysisData(prev => ({ ...prev, aiText: "AI Service Unavailable." }));
        }
    };
    // --- DATA VISUALIZATION PREP ---
    const waterfallData = [
        { name: 'Gross Rev/MRR', value: results.gross_revenue },
        { name: 'Refunds', value: -(results.gross_revenue - results.net_revenue) },
        { name: 'COGS', value: -results.cogs },
        { name: 'Marketing', value: -inputs.monthly_marketing_spend },
        { name: 'Fixed Opex', value: -inputs.monthly_fixed_opex },
        { name: 'Net Profit', value: results.net_profit }
    ];

    const pieData = [
        { name: 'Cloud/Infra', value: results.cogs, fill: '#3b82f6' },
        { name: 'Marketing', value: parseFloat(inputs.monthly_marketing_spend), fill: '#f59e0b' },
        { name: 'Fixed Opex', value: parseFloat(inputs.monthly_fixed_opex), fill: '#ef4444' }
    ];

    const trendData = [...(dbData || [])].reverse().map(d => ({
        ...d,
        margin: d.net_revenue ? ((d.net_profit / d.net_revenue) * 100).toFixed(1) : 0
    }));

    const COLORS = {
        bg: isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200',
        text: isDarkMode ? 'text-white' : 'text-slate-900'
    };

    return (
        <div className="p-8 space-y-6">
            {/* TABS NAVIGATION REMOVED - MOVED TO SIDEBAR */}

            {/* SECTION 1: SAAS CORE INPUTS */}
            {activeSection === 'core' && (
                <div className="space-y-6">
                    <div className={`p-6 rounded-xl border ${COLORS.bg}`}>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className={`text-xl font-bold ${COLORS.text}`}>SaaS Subscription Model</h2>
                            <button onClick={handleCompute} className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2">
                                {loading ? <Loader className="animate-spin" size={18} /> : <Save size={18} />} Run Simulation
                            </button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            <Input label="Total Users" name="total_users" val={inputs.total_users} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Total Users', inputs.total_users, 'total_users')} />
                            <Input label="Active Users" name="active_users" val={inputs.active_users} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Active Users', inputs.active_users, 'active_users')} />
                            <Input label="New Users/Mo" name="new_users_per_month" val={inputs.new_users_per_month} set={setInputs} onAnalyze={() => handleAnalyzeMetric('New Users per Month', inputs.new_users_per_month, 'new_users_per_month')} />
                            <Input label="Paid Users" name="paid_users" val={inputs.paid_users} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Paid Users', inputs.paid_users, 'paid_users')} />
                            <Input label="Avg Sub Price" name="avg_subscription_price" val={inputs.avg_subscription_price} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Avg Subscription Price', inputs.avg_subscription_price, 'avg_subscription_price')} />
                            <Input label="Marketing Spend" name="monthly_marketing_spend" val={inputs.monthly_marketing_spend} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Marketing Spend', inputs.monthly_marketing_spend, 'monthly_marketing_spend')} />
                            <Input label="Refund Rate %" name="refund_rate_percent" val={inputs.refund_rate_percent} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Refund Rate', inputs.refund_rate_percent, 'refund_rate_percent')} />
                            <Input label="Churn Rate %" name="churn_rate_percent" val={inputs.churn_rate_percent} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Churn Rate', inputs.churn_rate_percent, 'churn_rate_percent')} />
                            <Input label="Var Cost/User" name="avg_variable_cost_per_user" val={inputs.avg_variable_cost_per_user} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Variable Cost per User', inputs.avg_variable_cost_per_user, 'avg_variable_cost_per_user')} />
                            <Input label="Fixed Opex" name="monthly_fixed_opex" val={inputs.monthly_fixed_opex} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Fixed Opex', inputs.monthly_fixed_opex, 'monthly_fixed_opex')} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card title="MRR" value={results.mrr} icon={DollarSign} isDark={isDarkMode} />
                        <Card title="ARR" value={results.arr} icon={Activity} isDark={isDarkMode} />
                        <Card title="Net Revenue" value={results.net_revenue} icon={TrendingUp} isDark={isDarkMode} />
                        <Card title="Net Profit" value={results.net_profit} icon={DollarSign} isDark={isDarkMode} />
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
                        <h3 className={`font-bold mb-4 ${COLORS.text}`}>SaaS Growth Trends (MRR vs Users vs Profit)</h3>
                        <ResponsiveContainer width="100%" height="90%">
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                <XAxis dataKey="createdAt" hide />
                                <YAxis yAxisId="left" stroke="#3b82f6" />
                                <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', color: isDarkMode ? '#fff' : '#000' }} />
                                <Legend />
                                <Line yAxisId="left" type="monotone" dataKey="mrr" stroke="#3b82f6" name="MRR" strokeWidth={2} />
                                <Line yAxisId="right" type="monotone" dataKey="paid_users" stroke="#f59e0b" name="Paid Users" strokeWidth={2} />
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
                                <Card title="Best MRR" value={Math.max(...dbData.map(d => d.mrr || 0), 0)} icon={TrendingUp} isDark={isDarkMode} />
                                <Card title="Highest Profit" value={Math.max(...dbData.map(d => d.net_profit || 0), 0)} icon={DollarSign} isDark={isDarkMode} />
                                <Card title="Total Simulations" value={dbData.length} icon={Activity} isDark={isDarkMode} />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[800px] lg:h-[600px]">
                                {/* 4-Grid Charts */}
                                <div className="col-span-1 lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 h-full overflow-y-auto pr-2 custom-scrollbar">
                                    {/* Chart 1: MRR Trend */}
                                    <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><TrendingUp size={14} /> MRR Trend</h4>
                                            <button onClick={() => handleAnalyzeMetric('MRR', results.mrr, 'mrr')} className="text-[10px] bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                                        </div>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={trendData}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                                <XAxis dataKey="createdAt" hide />
                                                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                                                <Line type="monotone" dataKey="mrr" stroke="#3b82f6" strokeWidth={2} dot={false} />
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
                                                <Line type="monotone" dataKey="net_profit" stroke="#10b981" strokeWidth={2} dot={false} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Chart 3: Active Users */}
                                    <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><Users size={14} /> Active Users</h4>
                                            <button onClick={() => handleAnalyzeMetric('Active Users', inputs.active_users, 'active_users')} className="text-[10px] bg-amber-100 text-amber-600 px-2 py-1 rounded hover:bg-amber-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
                                        </div>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={trendData}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                                <XAxis dataKey="createdAt" hide />
                                                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000', fontSize: '12px' }} />
                                                <Line type="monotone" dataKey="active_users" stroke="#f59e0b" strokeWidth={2} dot={false} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Chart 4: Profit Margin */}
                                    <div className={`p-4 rounded-xl border ${COLORS.bg} h-[280px] flex flex-col`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className={`text-sm font-bold ${COLORS.text} flex items-center gap-1`}><Activity size={14} /> Profit Margin %</h4>
                                            <button onClick={() => handleAnalyzeMetric('Margin', results.net_profit, 'cm3_margin')} className="text-[10px] bg-purple-100 text-purple-600 px-2 py-1 rounded hover:bg-purple-200 flex gap-1 items-center"><Brain size={10} /> Analyze</button>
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
                                        <input type="text" value={chatMessage} onChange={e => setChatMessage(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleChat()} placeholder="Ask about SaaS metrics..." className={`flex-1 bg-transparent border rounded p-2 text-sm ${isDarkMode ? 'text-white border-slate-700' : 'text-black border-slate-200'}`} />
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
                            <Leaf className="text-green-500" /> Digital Sustainability
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Input label="Server Energy (kWh/mo)" name="server_energy_monthly" val={inputs.server_energy_monthly} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Server Energy')} />
                            <Input label="Unused Data / Waste (GB)" name="digital_waste" val={inputs.digital_waste} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Digital Waste')} />
                            <Input label="Cloud Efficiency Score (1-10)" name="cloud_efficiency_score" val={inputs.cloud_efficiency_score} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Cloud Efficiency')} />
                        </div>
                        <div className="mt-8 flex justify-end">
                            <button onClick={handleCompute} className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition-colors">
                                {loading ? <Loader className="animate-spin" size={18} /> : <Save size={18} />} Calculate Footprint
                            </button>
                        </div>
                    </div>

                    <div className={`p-6 rounded-xl border ${COLORS.bg} mb-6`}>
                        <h2 className={`text-xl font-bold mb-6 ${COLORS.text} flex items-center gap-2`}>
                            <Leaf className="text-green-500" /> Sustainability Metrics
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Input label="Server Energy (kWh/mo)" name="server_energy_monthly" val={inputs.server_energy_monthly} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Server Energy', inputs.server_energy_monthly, 'server_energy_monthly')} />
                            <Input label="Digital Waste (GB)" name="digital_waste" val={inputs.digital_waste} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Digital Waste', inputs.digital_waste, 'digital_waste')} />
                            <Input label="Cloud Efficiency (1-10)" name="cloud_efficiency_score" val={inputs.cloud_efficiency_score} set={setInputs} onAnalyze={() => handleAnalyzeMetric('Cloud Efficiency', inputs.cloud_efficiency_score, 'cloud_efficiency_score')} />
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
                                <h3 className={`font-bold ${COLORS.text}`}>Digital Carbon Footprint</h3>
                                <Leaf className="text-green-500" size={24} />
                            </div>
                            <div className="text-4xl font-bold text-green-500 mb-2">
                                {predictedCarbon > 0 ? predictedCarbon.toLocaleString(undefined, { maximumFractionDigits: 1 }) : (results.digital_carbon_footprint?.toLocaleString() || 0)} <span className="text-sm text-slate-500 font-normal">kg CO2e (Est)</span>
                            </div>
                            <p className="text-sm text-slate-400">Estimated emissions from server operations and data storage inefficiencies.</p>
                        </div>
                        {/* SUSTAINABILITY TREND GRAPH */}
                        <div className={`p-6 rounded-xl border ${COLORS.bg} h-[250px]`}>
                            <h3 className={`font-bold mb-4 ${COLORS.text}`}>Emissions Trend</h3>
                            <ResponsiveContainer width="100%" height="80%">
                                <AreaChart data={dbData.slice(-10)}>
                                    <defs>
                                        <linearGradient id="colorDigiCarbon" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                    <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#0f172a' : '#fff', borderColor: isDarkMode ? '#1e293b' : '#e2e8f0', color: isDarkMode ? '#fff' : '#000' }} />
                                    <Area type="monotone" dataKey="digital_carbon_footprint" stroke="#22c55e" fill="url(#colorDigiCarbon)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {/* SECTION 4: DATABASE RECORDS */}
            {activeSection === 'database' && (
                <DatabaseView activeIndustry="saas" />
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

export default SaaSView;
