import React from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { X, Brain, TrendingUp } from 'lucide-react';

const AIAnalysisModal = ({ isOpen, onClose, data, context }) => {
    if (!isOpen) return null;

    const { attribute, value, aiText, graphData } = data;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">

                {/* HEADER */}
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950 rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                            <Brain className="text-purple-400" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">AI Analyst Insight</h2>
                            <p className="text-slate-400 text-sm">Analyzing: <span className="text-purple-300 font-medium">{attribute}</span></p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* CONTENT */}
                <div className="p-6 overflow-y-auto space-y-6">

                    {/* 1. TEXT INSIGHT */}
                    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                        <h3 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-2">
                            <TrendingUp size={16} className="text-green-400" /> Strategic Implication
                        </h3>
                        <p className="text-slate-200 leading-relaxed">
                            {aiText || "Thinking..."}
                        </p>
                    </div>

                    {/* 2. SENSITIVITY GRAPH */}
                    <div className="h-[300px] bg-slate-950 rounded-xl border border-slate-800 p-4">
                        <h3 className="text-sm font-bold text-slate-400 mb-4 text-center">Sensitivity Analysis: Net Profit Impact</h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={graphData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                                <XAxis
                                    dataKey="x"
                                    stroke="#94a3b8"
                                    tickFormatter={(val) => `${val}%`}
                                    label={{ value: 'Change in Input', position: 'insideBottom', offset: -5, fill: '#64748b' }}
                                />
                                <YAxis
                                    stroke="#94a3b8"
                                    tickFormatter={(val) => `$${val / 1000}k`}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                                    itemStyle={{ color: '#818cf8' }}
                                    formatter={(value) => [`$${value.toLocaleString()}`, 'Net Profit']}
                                    labelFormatter={(label) => `Change: ${label}%`}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="y"
                                    stroke="#8b5cf6"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#8b5cf6' }}
                                    activeDot={{ r: 6, fill: '#fff' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIAnalysisModal;
