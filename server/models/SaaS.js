const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SaaS = sequelize.define('SaaS', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    // --- INPUTS (Top 10) ---
    total_users: { type: DataTypes.FLOAT, defaultValue: 0 },
    active_users: { type: DataTypes.FLOAT, defaultValue: 0 },
    new_users_per_month: { type: DataTypes.FLOAT, defaultValue: 0 },
    paid_users: { type: DataTypes.FLOAT, defaultValue: 0 },
    avg_subscription_price: { type: DataTypes.FLOAT, defaultValue: 0 },
    monthly_marketing_spend: { type: DataTypes.FLOAT, defaultValue: 0 },
    refund_rate_percent: { type: DataTypes.FLOAT, defaultValue: 0 },
    churn_rate_percent: { type: DataTypes.FLOAT, defaultValue: 0 },
    avg_variable_cost_per_user: { type: DataTypes.FLOAT, defaultValue: 0 },
    // --- SUSTAINABILITY INPUTS ---
    server_energy_monthly: { type: DataTypes.FLOAT, defaultValue: 0 }, // kWh
    digital_waste: { type: DataTypes.FLOAT, defaultValue: 0 }, // GBs of unused data
    monthly_fixed_opex: { type: DataTypes.FLOAT, defaultValue: 0 },

    // --- OUTPUTS ---
    mrr: { type: DataTypes.FLOAT, defaultValue: 0 },
    arr: { type: DataTypes.FLOAT, defaultValue: 0 },
    gross_revenue: { type: DataTypes.FLOAT, defaultValue: 0 },
    net_revenue: { type: DataTypes.FLOAT, defaultValue: 0 },
    total_variable_cost: { type: DataTypes.FLOAT, defaultValue: 0 },
    cogs: { type: DataTypes.FLOAT, defaultValue: 0 },
    operating_cost: { type: DataTypes.FLOAT, defaultValue: 0 },
    cm1_margin: { type: DataTypes.FLOAT, defaultValue: 0 },
    cm2_margin: { type: DataTypes.FLOAT, defaultValue: 0 },
    cm3_margin: { type: DataTypes.FLOAT, defaultValue: 0 },
    net_profit: { type: DataTypes.FLOAT, defaultValue: 0 },
    // --- SUSTAINABILITY OUTPUTS ---
    digital_carbon_footprint: { type: DataTypes.FLOAT, defaultValue: 0 },

}, {
    timestamps: true // Adds createdAt, updatedAt automatically
});

module.exports = SaaS;
