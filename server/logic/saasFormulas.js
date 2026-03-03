function calculateSaaS(inputs) {
    const i = {
        total_users: parseFloat(inputs.total_users) || 0,
        paid_users: parseFloat(inputs.paid_users) || 0,
        active_users: parseFloat(inputs.active_users) || 0,
        avg_subscription_price: parseFloat(inputs.avg_subscription_price) || 0,
        avg_variable_cost_per_user: parseFloat(inputs.avg_variable_cost_per_user) || 0,
        monthly_marketing_spend: parseFloat(inputs.monthly_marketing_spend) || 0,
        monthly_fixed_opex: parseFloat(inputs.monthly_fixed_opex) || 0,
        refund_rate_percent: parseFloat(inputs.refund_rate_percent) || 0,
        // Sustainability
        server_energy_monthly: parseFloat(inputs.server_energy_monthly) || 0,
        digital_waste: parseFloat(inputs.digital_waste) || 0,
        cloud_efficiency_score: parseFloat(inputs.cloud_efficiency_score) || 5 // 1-10 Scale
    };

    // 1. Revenue Metrics
    const mrr = i.paid_users * i.avg_subscription_price;
    const arr = mrr * 12;
    const gross_revenue = mrr;

    // Net Revenue = MRR * (1 - refund_rate)
    const net_revenue = mrr * (1 - (i.refund_rate_percent / 100));

    // 2. Cost Metrics
    // Total Variable Cost = Active Users * Cost per User
    const total_variable_cost = i.active_users * i.avg_variable_cost_per_user;

    // COGS ≈ Total Variable Cost (Direct service delivery cost)
    const cogs = total_variable_cost;

    // Operating Cost = Variable + Fixed + Marketing
    const operating_cost = total_variable_cost + i.monthly_fixed_opex + i.monthly_marketing_spend;

    // 3. Profitability Metrics
    // CM1 = Revenue - Variable Cost (Profit after direct costs)
    const cm1_margin = net_revenue - total_variable_cost;

    // CM2 = CM1 - Marketing Spend
    const cm2_margin = cm1_margin - i.monthly_marketing_spend;

    // CM3 = CM2 - Fixed Opex
    const cm3_margin = cm2_margin - i.monthly_fixed_opex;

    // Net Profit = CM3 (Profit after all operating costs)
    const net_profit = cm3_margin;

    // SUSTAINABILITY
    // 0.4 kg CO2 per kWh (approx grid avg), 0.1 kg per GB of stored waste
    // Efficiency Score (1-10): Higher score reduces footprint by up to 50%
    const efficiency_factor = 1 - ((i.cloud_efficiency_score - 1) * 0.05); // Map 1->1.0, 10->0.55
    const digital_carbon_footprint = ((i.server_energy_monthly * 0.4) + (i.digital_waste * 0.1)) * efficiency_factor;

    return {
        mrr,
        arr,
        gross_revenue,
        net_revenue,
        total_variable_cost,
        cogs,
        operating_cost,
        cm1_margin,
        cm2_margin,
        cm3_margin,
        net_profit,
        digital_carbon_footprint
    };
}

module.exports = { calculateSaaS };
