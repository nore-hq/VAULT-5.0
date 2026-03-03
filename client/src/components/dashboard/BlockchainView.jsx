import React from 'react';
import { ShieldCheck, Link, Box, ArrowRight, Hash, Clock, CheckCircle } from 'lucide-react';

const BlockchainView = ({ blockchain }) => {
    return (
        <div className="p-8 space-y-8 animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-700 pb-6">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <ShieldCheck className="text-emerald-400" size={32} />
                        Private Auditing Blockchain
                    </h2>
                    <p className="text-slate-400 mt-1">Immutable ledger of all manufacturing simulation runs.</p>
                </div>
                <div className="bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-full text-sm font-mono flex items-center gap-2 border border-emerald-500/20">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    NODE STATUS: ONLINE
                </div>
            </div>

            <div className="overflow-x-auto pb-8 custom-scrollbar">
                <div className="flex gap-4 min-w-max px-2">
                    {blockchain.map((block, index) => (
                        <div key={block.hash} className="flex items-center">
                            {/* BLOCK CARD */}
                            <div className="w-[320px] bg-slate-800 border-l-4 border-l-emerald-500 rounded-xl p-5 shadow-lg relative group transition-all hover:-translate-y-1 hover:shadow-emerald-900/20">

                                {/* Header */}
                                <div className="flex justify-between items-start mb-4 border-b border-slate-700 pb-3">
                                    <div className="flex items-center gap-2">
                                        <Box className="text-emerald-500" size={18} />
                                        <span className="font-bold text-white font-mono">BLOCK #{block.index}</span>
                                    </div>
                                    <span className="text-[10px] text-slate-500 bg-slate-900 px-2 py-1 rounded">
                                        {new Date(block.timestamp).toLocaleTimeString()}
                                    </span>
                                </div>

                                {/* Data Payload */}
                                <div className="bg-slate-900/50 p-3 rounded-lg mb-4 space-y-2">
                                    <div className="text-xs text-slate-400 flex items-center gap-1 mb-2">
                                        <CheckCircle size={10} className="text-blue-400" /> ACTION: {block.data.action}
                                    </div>
                                    {block.data.details && (
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="text-xs">
                                                <span className="text-slate-500 block">Revenue</span>
                                                <span className="text-slate-200 font-mono">${block.data.details.revenue?.toLocaleString() || 0}</span>
                                            </div>
                                            <div className="text-xs">
                                                <span className="text-slate-500 block">Profit</span>
                                                <span className="text-emerald-400 font-mono">${block.data.details.profit?.toLocaleString() || 0}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Hashes */}
                                <div className="space-y-2">
                                    <div>
                                        <span className="text-[10px] uppercase text-slate-500 font-bold flex items-center gap-1">
                                            <Hash size={10} /> Previous Hash
                                        </span>
                                        <div className="text-[10px] font-mono text-slate-400 truncate bg-slate-900 p-1 rounded border border-slate-700/50">
                                            {block.previousHash || "0000000000000000"}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-[10px] uppercase text-emerald-500/80 font-bold flex items-center gap-1">
                                            <Hash size={10} /> Current Hash
                                        </span>
                                        <div className="text-[10px] font-mono text-emerald-400 truncate bg-emerald-900/10 p-1 rounded border border-emerald-500/20">
                                            {block.hash}
                                        </div>
                                    </div>
                                </div>

                                {/* Integrity Check Visual */}
                                <div className="absolute -right-3 top-1/2 w-6 h-6 bg-slate-800 rounded-full border border-slate-600 flex items-center justify-center z-10">
                                    <Link size={12} className="text-slate-400" />
                                </div>
                            </div>

                            {/* Connector */}
                            {index < blockchain.length - 1 && (
                                <div className="w-8 h-[2px] bg-slate-600 mx-2 relative">
                                    <div className="absolute right-0 -top-1 w-2 h-2 sm-arrow"></div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-slate-800/50 p-6 rounded-xl border border-dashed border-slate-700">
                <h3 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-2">
                    <Clock size={16} /> Audit Log
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                    {[...blockchain].reverse().map((block) => (
                        <div key={block.hash} className="text-xs text-slate-400 flex justify-between border-b border-slate-700/50 pb-1">
                            <span><span className="text-emerald-500 font-mono">[{block.hash.substring(0, 8)}...]</span> {block.data.action}</span>
                            <span>{new Date(block.timestamp).toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BlockchainView;
