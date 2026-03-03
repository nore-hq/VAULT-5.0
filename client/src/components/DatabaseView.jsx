import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Loader, Database, RefreshCw, Trash2, Factory, Cloud, Truck } from 'lucide-react';
import { SimulationContext } from '../context/SimulationContext';

const DatabaseView = ({ activeIndustry }) => {
  const {
    dbData, refreshDb,
    saasDbData, refreshSaasDb,
    logisticsDbData, refreshLogisticsDb
  } = useContext(SimulationContext);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only refresh the relevant DB
    if (activeIndustry === 'financials') refreshDb();
    if (activeIndustry === 'saas') refreshSaasDb();
    if (activeIndustry === 'logistics') refreshLogisticsDb();
  }, [activeIndustry]);

  const handleManualRefresh = async () => {
    setLoading(true);
    if (activeIndustry === 'financials') await refreshDb();
    else if (activeIndustry === 'saas') await refreshSaasDb();
    else if (activeIndustry === 'logistics') await refreshLogisticsDb();
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      let endpoint = '';
      if (activeIndustry === 'financials') endpoint = `http://127.0.0.1:5000/api/manufacturing/delete/${id}`;
      else if (activeIndustry === 'saas') endpoint = `http://127.0.0.1:5000/api/saas/delete/${id}`;
      else if (activeIndustry === 'logistics') endpoint = `http://127.0.0.1:5000/api/logistics/delete/${id}`;

      if (endpoint) {
        await axios.delete(endpoint);
        handleManualRefresh();
      }
    } catch (error) {
      console.error("Delete Error:", error);
      alert("Failed to delete record: " + (error.response?.data?.error || error.message));
    }
  };

  // Determine which data and columns to show based on STRICT activeIndustry prop
  let data = [];
  let title = '';
  let icon = Factory;
  let columns = [];

  if (activeIndustry === 'financials') {
    data = dbData;
    title = 'Manufacturing Database';
    icon = Factory;
    columns = [
      { key: 'createdAt', label: 'Date', render: (v) => new Date(v).toLocaleString() },
      { key: 'units_sold_per_month', label: 'Units' },
      { key: 'revenue', label: 'Revenue', render: (v) => `$${v?.toLocaleString()}` },
      { key: 'net_profit', label: 'Profit', color: 'text-green-400', render: (v) => `$${v?.toLocaleString()}` }
    ];
  } else if (activeIndustry === 'saas') {
    data = saasDbData;
    title = 'SaaS Database';
    icon = Cloud;
    columns = [
      { key: 'createdAt', label: 'Date', render: (v) => new Date(v).toLocaleString() },
      { key: 'paid_users', label: 'Paid Users' },
      { key: 'mrr', label: 'MRR', render: (v) => `$${v?.toLocaleString()}` },
      { key: 'net_profit', label: 'Profit', color: 'text-green-400', render: (v) => `$${v?.toLocaleString()}` }
    ];
  } else if (activeIndustry === 'logistics') {
    data = logisticsDbData;
    title = 'Logistics Database';
    icon = Truck;
    columns = [
      { key: 'createdAt', label: 'Date', render: (v) => new Date(v).toLocaleString() },
      { key: 'completed_orders', label: 'Orders' },
      { key: 'total_revenue', label: 'Revenue', render: (v) => `$${v?.toLocaleString()}` },
      { key: 'net_profit', label: 'Profit', color: 'text-green-400', render: (v) => `$${v?.toLocaleString()}` }
    ];
  }

  const Icon = icon;

  return (
    <div className="p-8 text-white">
      {/* HEADER - No Industry Selector, Strict Context */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Icon className="text-purple-500" /> {title}
        </h2>
        <button onClick={handleManualRefresh} className="bg-slate-800 p-2 rounded hover:bg-slate-700">
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-950 text-slate-200 uppercase font-medium">
            <tr>
              {columns.map(col => (
                <th key={col.key} className={`p-4 ${col.color || ''}`}>{col.label}</th>
              ))}
              <th className="p-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.id} className="border-b border-slate-800 hover:bg-slate-800/50">
                {columns.map(col => (
                  <td key={col.key} className={`p-4 ${col.color || ''} ${col.color ? 'font-bold' : ''}`}>
                    {col.render ? col.render(row[col.key]) : row[col.key]}
                  </td>
                ))}
                <td className="p-4 text-center">
                  <button onClick={() => handleDelete(row.id)} className="text-red-500 hover:text-red-400 p-1">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DatabaseView;