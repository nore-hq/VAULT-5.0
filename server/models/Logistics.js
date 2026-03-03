const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Logistics = sequelize.define('Logistics', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    // --- INPUTS (Top 10) ---
    total_orders_per_month: { type: DataTypes.FLOAT, defaultValue: 0 },
    completed_orders: { type: DataTypes.FLOAT, defaultValue: 0 },
    return_rate_percent: { type: DataTypes.FLOAT, defaultValue: 0 },
    cancellation_rate_percent: { type: DataTypes.FLOAT, defaultValue: 0 },
    avg_revenue_per_order: { type: DataTypes.FLOAT, defaultValue: 0 },
    avg_operational_cost_per_order: { type: DataTypes.FLOAT, defaultValue: 0 },
    vehicles_available: { type: DataTypes.FLOAT, defaultValue: 0 },
    vehicle_utilization_percent: { type: DataTypes.FLOAT, defaultValue: 0 },
    avg_distance_per_delivery: { type: DataTypes.FLOAT, defaultValue: 0 },
    driver_count: { type: DataTypes.FLOAT, defaultValue: 0 },
    // --- SUSTAINABILITY INPUTS ---
    fuel_consumption_liters: { type: DataTypes.FLOAT, defaultValue: 0 },
    emissions_factor: { type: DataTypes.FLOAT, defaultValue: 0 }, // kg CO2 per liter
    electric_vehicle_percent: { type: DataTypes.FLOAT, defaultValue: 0 },
    fuel_price_per_liter: { type: DataTypes.FLOAT, defaultValue: 1.5 },

    // --- OUTPUTS ---
    total_revenue: { type: DataTypes.FLOAT, defaultValue: 0 },
    revenue_per_km: { type: DataTypes.FLOAT, defaultValue: 0 },
    aov: { type: DataTypes.FLOAT, defaultValue: 0 },
    operational_cost: { type: DataTypes.FLOAT, defaultValue: 0 },
    fuel_cost_per_km: { type: DataTypes.FLOAT, defaultValue: 0 },
    maintenance_ratio: { type: DataTypes.FLOAT, defaultValue: 0 },
    gross_profit: { type: DataTypes.FLOAT, defaultValue: 0 },
    net_profit: { type: DataTypes.FLOAT, defaultValue: 0 },
    profit_per_delivery: { type: DataTypes.FLOAT, defaultValue: 0 },
    // --- SUSTAINABILITY OUTPUTS ---
    fleet_emissions: { type: DataTypes.FLOAT, defaultValue: 0 },

}, {
    timestamps: true // Adds createdAt, updatedAt automatically
});

module.exports = Logistics;
