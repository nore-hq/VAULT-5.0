function calculateLogistics(inputs) {
    const i = {
        total_orders_per_month: parseFloat(inputs.total_orders_per_month) || 0,
        completed_orders: parseFloat(inputs.completed_orders) || 0,
        avg_revenue_per_order: parseFloat(inputs.avg_revenue_per_order) || 0,
        avg_operational_cost_per_order: parseFloat(inputs.avg_operational_cost_per_order) || 0,
        avg_distance_per_delivery: parseFloat(inputs.avg_distance_per_delivery) || 0,
        return_rate_percent: parseFloat(inputs.return_rate_percent) || 0,
        cancellation_rate_percent: parseFloat(inputs.cancellation_rate_percent) || 0,
        vehicles_available: parseFloat(inputs.vehicles_available) || 0,
        vehicle_utilization_percent: parseFloat(inputs.vehicle_utilization_percent) || 0,
        driver_count: parseFloat(inputs.driver_count) || 0,
        monthly_marketing_spend: parseFloat(inputs.monthly_marketing_spend) || 0,
        monthly_fixed_opex: parseFloat(inputs.monthly_fixed_opex) || 0,
        // Sustainability
        fuel_consumption_liters: parseFloat(inputs.fuel_consumption_liters) || 0,
        fuel_consumption_per_100km: parseFloat(inputs.fuel_consumption_per_100km) || 0,
        emissions_factor: parseFloat(inputs.emissions_factor) || 2.68, // Diesel default
        electric_vehicle_percent: parseFloat(inputs.electric_vehicle_percent) || 0, // New
        fuel_price_per_liter: parseFloat(inputs.fuel_price_per_liter) || 1.5 // New
    };

    // 1. Revenue Metrics
    const total_revenue = i.completed_orders > 0 ? i.completed_orders * i.avg_revenue_per_order : i.total_orders_per_month * i.avg_revenue_per_order; // Fallback to total if completed not set (simulation logic usually derives completed from total, but here we take direct input or derived)
    // Actually, usually Completed = Total * (1 - Cancel%). Let's assume input is correct for now or minimal logic:
    // Better logic:
    const completed = i.completed_orders || (i.total_orders_per_month * (1 - ((i.cancellation_rate_percent + i.return_rate_percent) / 100)));
    const final_revenue = completed * i.avg_revenue_per_order;

    const total_distance = completed * i.avg_distance_per_delivery;
    const revenue_per_km = total_distance > 0 ? (final_revenue / total_distance) : 0;
    const aov = i.avg_revenue_per_order;

    // 2. Cost Metrics
    // Calculate fuel liters from efficiency if liters not explicit
    let calculated_fuel_liters = i.fuel_consumption_liters;
    if (calculated_fuel_liters === 0 && i.fuel_consumption_per_100km > 0) {
        calculated_fuel_liters = (total_distance / 100) * i.fuel_consumption_per_100km;
    }

    const total_fuel_cost = calculated_fuel_liters * i.fuel_price_per_liter;

    // Operational Cost (Variable)
    const variable_ops_cost = (completed * i.avg_operational_cost_per_order) + total_fuel_cost;

    const total_cost = variable_ops_cost + i.monthly_marketing_spend + i.monthly_fixed_opex;

    // Fuel Cost per KM
    const fuel_cost_per_km = total_distance > 0 ? (total_fuel_cost / total_distance) : 0;

    // Maintenance Ratio
    const maintenance_ratio = 0.1; // Placeholder standard

    // 3. Profitability Metrics
    const gross_profit = final_revenue - variable_ops_cost;
    const net_profit = final_revenue - total_cost;

    const profit_per_delivery = completed > 0 ? (net_profit / completed) : 0;

    // SUSTAINABILITY
    // Electric vehicles have 0 tailpipe emissions
    const ev_factor = 1 - (i.electric_vehicle_percent / 100);
    const fleet_emissions = (calculated_fuel_liters * i.emissions_factor) * ev_factor; // Use calculated liters

    return {
        total_revenue: final_revenue,
        completed_orders: completed,
        revenue_per_km,
        aov,
        operational_cost: variable_ops_cost, // Keep as variable for waterfall split
        fuel_cost_per_km,
        maintenance_ratio,
        gross_profit,
        net_profit,
        profit_per_delivery,
        fleet_emissions,
        total_fuel_cost, // Export for Waterfall
        fuel_consumption_liters: calculated_fuel_liters // Return calculated value
    };
}

module.exports = { calculateLogistics };
