import React from 'react';
import { Factory, BrainCircuit, LineChart, LayoutDashboard } from 'lucide-react';

const Hub = ({ onSelect }) => {
    const industries = [
        {
            id: 'financials',
            label: 'Manufacturing Loop',
            icon: Factory,
            desc: 'Simulate production costs, Capex, and unit economics.',
            color: 'bg-blue-600',
            hover: 'hover:border-blue-500'
        },
        {
            id: 'saas',
            label: 'SaaS Loop',
            icon: BrainCircuit,
            desc: 'Track MRR, Churn, LTV, and subscription metrics.',
            color: 'bg-purple-600',
            hover: 'hover:border-purple-500'
        },
        {
            id: 'logistics',
            label: 'Logistics Loop',
            icon: LineChart,
            desc: 'Optimize fleet, delivery costs, and supply chain profits.',
            color: 'bg-green-600',
            hover: 'hover:border-green-500'
        }
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-8">
            <div className="mb-12 text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center font-bold text-4xl mx-auto mb-6 shadow-lg shadow-blue-500/20">V</div>
                <h1 className="text-4xl font-bold mb-3 tracking-tight">Welcome to VAULT</h1>
                <p className="text-slate-400 text-lg max-w-lg mx-auto">Select an Industry Loop to begin your simulation.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
                {industries.map((ind) => {
                    const Icon = ind.icon;
                    return (
                        <button
                            key={ind.id}
                            onClick={() => onSelect(ind.id)}
                            className={`text-left p-8 rounded-2xl bg-slate-900 border border-slate-800 ${ind.hover} transition-all duration-300 group hover:scale-105 hover:shadow-xl`}
                        >
                            <div className={`w-12 h-12 rounded-xl ${ind.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                                <Icon size={24} className="text-white" />
                            </div>
                            <h3 className="text-xl font-bold mb-2 text-slate-100 group-hover:text-white">{ind.label}</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">{ind.desc}</p>
                        </button>
                    );
                })}
            </div>

            <footer className="mt-16 text-slate-600 text-sm">
                Industry 5.0 Simulation Engine • v1.0
            </footer>
        </div>
    );
};

export default Hub;
