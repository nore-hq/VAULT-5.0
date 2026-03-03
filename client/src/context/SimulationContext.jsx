import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const SimulationContext = createContext();

export const SimulationProvider = ({ children }) => {
  // --- UNIVERSAL DASHBOARD STATE ---
  const [universalInputs, setUniversalInputs] = useState({
    selling_price: 0,
    variable_cost_unit: 0,
    units_sold: 0,
    fixed_costs: 0
  });

  const [universalResults, setUniversalResults] = useState({
    revenue: 0, cm1_total: 0, cm2_margin: 0, net_profit: 0
  });

  // --- MANUFACTURING / FINANCIAL DASHBOARD STATE ---
  const [financialInputs, setFinancialInputs] = useState({
    units_sold_per_month: 0, price_per_unit: 0, variable_cost_per_unit: 0,
    monthly_marketing_spend: 0, monthly_fixed_opex: 0, monthly_capex_investment: 0,
    cash_reserve: 0, monthly_debt_payment: 0, previous_month_profit: 0, current_assets_value: 0,
    // Sustainability
    energy_per_unit: 0, water_usage: 0, waste_generated: 0, renewable_energy_percent: 0,
    recycling_rate: 0, supply_chain_miles: 0, carbon_tax_per_ton: 0
  });

  const [financialResults, setFinancialResults] = useState({
    revenue: 0, cm1_margin: 0, cm2_margin: 0, cm3_margin: 0, net_profit: 0, break_even_units: 0,
    carbon_footprint: 0, net_waste: 0, carbon_cost: 0, sustainability_score: 0
  });

  const [dbData, setDbData] = useState([]);

  // Fetch DB data once on mount or explicitly refreshed
  const refreshDb = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/api/manufacturing/all');
      if (res.data.success) setDbData(res.data.data);
    } catch (err) { console.error("Database Fetch Error", err); }
  };

  // --- SAAS DASHBOARD STATE ---
  const [saasInputs, setSaasInputs] = useState({
    total_users: 0, active_users: 0, new_users_per_month: 0, paid_users: 0, avg_subscription_price: 0,
    monthly_marketing_spend: 0, refund_rate_percent: 0, churn_rate_percent: 0,
    avg_variable_cost_per_user: 0, monthly_fixed_opex: 0,
    // Sustainability
    server_energy_monthly: 0, digital_waste: 0
  });

  const [saasResults, setSaasResults] = useState({
    mrr: 0, arr: 0, gross_revenue: 0, net_revenue: 0,
    cm1_margin: 0, cm2_margin: 0, cm3_margin: 0, net_profit: 0,
    digital_carbon_footprint: 0
  });

  const [saasDbData, setSaasDbData] = useState([]);

  const refreshSaasDb = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/api/saas/all');
      if (res.data.success) setSaasDbData(res.data.data);
    } catch (err) { console.error("SaaS DB Fetch Error", err); }
  };

  // --- LOGISTICS DASHBOARD STATE ---
  const [logisticsInputs, setLogisticsInputs] = useState({
    total_orders_per_month: 0, completed_orders: 0, return_rate_percent: 0, cancellation_rate_percent: 0,
    avg_revenue_per_order: 0, avg_operational_cost_per_order: 0, vehicles_available: 0,
    vehicle_utilization_percent: 0, avg_distance_per_delivery: 0, driver_count: 0,
    monthly_marketing_spend: 0, monthly_fixed_opex: 0,
    // Sustainability
    fuel_consumption_liters: 0, emissions_factor: 2.68,
    electric_vehicle_percent: 0, fuel_price_per_liter: 1.5,
    fuel_consumption_per_100km: 0 // New Input
  });

  const [logisticsResults, setLogisticsResults] = useState({
    total_revenue: 0, revenue_per_km: 0, aov: 0, operational_cost: 0,
    gross_profit: 0, net_profit: 0, profit_per_delivery: 0,
    fleet_emissions: 0
  });

  const [logisticsDbData, setLogisticsDbData] = useState([]);

  const refreshLogisticsDb = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/api/logistics/all');
      if (res.data.success) setLogisticsDbData(res.data.data);
    } catch (err) { console.error("Logistics DB Fetch Error", err); }
  };

  // Initial fetch
  useEffect(() => {
    refreshDb();
    refreshSaasDb();
    refreshLogisticsDb();
  }, []);

  return (
    <SimulationContext.Provider value={{
      universalInputs, setUniversalInputs,
      universalResults, setUniversalResults,
      financialInputs, setFinancialInputs,
      financialResults, setFinancialResults,
      dbData, setDbData, refreshDb,

      // --- SAAS STATE ---
      saasInputs, setSaasInputs,
      saasResults, setSaasResults,
      saasDbData, setSaasDbData, refreshSaasDb,

      // --- LOGISTICS STATE ---
      logisticsInputs, setLogisticsInputs,
      logisticsResults, setLogisticsResults,
      logisticsDbData, setLogisticsDbData, refreshLogisticsDb
    }}>
      {children}
    </SimulationContext.Provider>
  );
};
