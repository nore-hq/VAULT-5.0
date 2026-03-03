const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Manufacturing = sequelize.define('Manufacturing', {
  // --- 10 CORE INPUTS (From your Word Doc) ---
  units_sold_per_month: { type: DataTypes.INTEGER, defaultValue: 0 },
  price_per_unit: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  variable_cost_per_unit: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  monthly_marketing_spend: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  monthly_fixed_opex: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  monthly_capex_investment: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  cash_reserve: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  monthly_debt_payment: { type: DataTypes.FLOAT, defaultValue: 0 },
  previous_month_profit: { type: DataTypes.FLOAT, defaultValue: 0 },
  current_assets_value: { type: DataTypes.FLOAT, defaultValue: 0 },
  // --- SUSTAINABILITY INPUTS ---
  energy_per_unit: { type: DataTypes.FLOAT, defaultValue: 0 },
  water_usage: { type: DataTypes.FLOAT, defaultValue: 0 },
  waste_generated: { type: DataTypes.FLOAT, defaultValue: 0 },
  renewable_energy_percent: { type: DataTypes.FLOAT, defaultValue: 0 },
  recycling_rate: { type: DataTypes.FLOAT, defaultValue: 0 },
  supply_chain_miles: { type: DataTypes.FLOAT, defaultValue: 0 },
  carbon_tax_per_ton: { type: DataTypes.FLOAT, defaultValue: 0 },

  // --- CALCULATED OUTPUTS ---
  revenue: { type: DataTypes.FLOAT },
  total_variable_cost: { type: DataTypes.FLOAT },
  cm1_margin: { type: DataTypes.FLOAT }, // Gross Profit
  cm2_margin: { type: DataTypes.FLOAT }, // Contribution Margin
  cm3_margin: { type: DataTypes.FLOAT }, // Operating Profit
  net_profit: { type: DataTypes.FLOAT },
  profit_per_unit: { type: DataTypes.FLOAT },
  break_even_units: { type: DataTypes.FLOAT },
  carbon_footprint: { type: DataTypes.FLOAT },
  net_waste: { type: DataTypes.FLOAT },
  carbon_cost: { type: DataTypes.FLOAT },
  sustainability_score: { type: DataTypes.FLOAT }
});

module.exports = Manufacturing;