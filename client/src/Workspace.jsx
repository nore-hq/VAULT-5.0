import React, { useState, useEffect } from 'react';
import { Bell, UserCircle, Sun, Moon, Database, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// --- COMPONENTS ---
// --- COMPONENTS ---
import Sidebar from './components/layout/Sidebar';
import UniversalCore from './components/dashboard/UniversalCore';
import ChatWidget from './components/ChatWidget';
import DatabaseView from './components/DatabaseView'; // Keep for future use if needed

// --- NEW IMPORT (The Manufacturing Dashboard) ---
import ManufacturingView from './components/dashboard/ManufacturingView';
import SaaSView from './components/dashboard/SaaSView';
import LogisticsView from './components/dashboard/LogisticsView';
import Hub from './components/dashboard/Hub';

// --- PLACEHOLDERS (For other future tabs) ---
const AiAnalystView = () => <div className="p-8 text-slate-500">AI Analyst View Component</div>;
const IndustryView = () => <div className="p-8 text-slate-500">Industry View Component</div>;

function Workspace({ startState = 'dashboard' }) {
    // --- STATE ---
    // Removed appState, selectedIndustry, businessData as we are skipping onboarding
    const [activeTab, setActiveTab] = useState('overview');
    const [activeSection, setActiveSection] = useState('core');

    const [isDarkMode, setIsDarkMode] = useState(true);

    const navigate = useNavigate();

    const handleTabChange = (tabId) => {
        setActiveTab(tabId);
        setActiveSection('core'); // Reset section when changing top-level tabs
    }

    // --- HUB VIEW (No Sidebar) ---
    if (activeTab === 'overview') {
        return <Hub onSelect={handleTabChange} />;
    }

    // --- DASHBOARD STYLES ---
    const bgClass = isDarkMode ? 'bg-slate-950' : 'bg-slate-50';
    const textClass = isDarkMode ? 'text-slate-100' : 'text-slate-900';
    const headerClass = isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';

    return (
        <div className={`flex min-h-screen font-sans ${bgClass} ${textClass}`}>

            {/* SIDEBAR */}
            <Sidebar
                activeTab={activeTab}
                setActiveTab={handleTabChange}
                activeSection={activeSection}
                setActiveSection={setActiveSection}
            />

            {/* MAIN CONTENT */}
            <main className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ml-64`}>

                {/* HEADER */}
                <header className={`h-16 border-b flex items-center justify-between px-8 sticky top-0 z-40 transition-colors duration-300 ${headerClass}`}>
                    <div className="flex items-center gap-6">
                        <div>
                            <span className="text-slate-400 text-sm block leading-none mb-1">Workspace</span>
                            <span className={`font-bold text-lg leading-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                Industry 5.0 Core
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsDarkMode(!isDarkMode)} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                        <div className={`h-8 w-[1px] mx-2 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden md:block">
                                <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Admin</p>
                                <p className="text-xs text-blue-500 font-medium">Developer</p>
                            </div>
                            <UserCircle size={32} className={isDarkMode ? 'text-slate-300' : 'text-slate-400'} />
                        </div>
                    </div>
                </header>

                {/* BODY */}
                <div className={`flex-1 overflow-auto ${bgClass}`}>
                    {/* --- TABS --- */}
                    {/* The 'overview' tab is handled by an early return, so it won't be rendered here */}

                    {/* HERE IS YOUR NEW DASHBOARD LINKED TO 'FINANCIALS' TAB */}
                    {activeTab === 'financials' && <ManufacturingView isDarkMode={isDarkMode} activeSection={activeSection} setActiveSection={setActiveSection} />}

                    {activeTab === 'saas' && <SaaSView isDarkMode={isDarkMode} activeSection={activeSection} setActiveSection={setActiveSection} />}
                    {activeTab === 'logistics' && <LogisticsView isDarkMode={isDarkMode} activeSection={activeSection} setActiveSection={setActiveSection} />}
                    {activeTab === 'ai-analyst' && <AiAnalystView />}
                    {activeTab === 'industry' && <IndustryView />}
                </div>
            </main>

            <ChatWidget />
        </div>
    );
}

export default Workspace;
