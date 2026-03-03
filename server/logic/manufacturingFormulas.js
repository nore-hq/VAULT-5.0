const calculateManufacturing = (inputs) => {
    // 1. Safe Parsing (Prevent crashes from empty strings)
    const units = parseInt(inputs.units_sold_per_month) || 0;
    const price = parseFloat(inputs.price_per_unit) || 0;
    const varCost = parseFloat(inputs.variable_cost_per_unit) || 0;
    const marketing = parseFloat(inputs.monthly_marketing_spend) || 0;
    const fixedOpex = parseFloat(inputs.monthly_fixed_opex) || 0;
    const debt = parseFloat(inputs.monthly_debt_payment) || 0;
    // Sustainability inputs
    const energy_per_unit = parseFloat(inputs.energy_per_unit) || 0;
    const water_usage = parseFloat(inputs.water_usage) || 0;
    const waste_generated = parseFloat(inputs.waste_generated) || 0;
    const renewable_energy_percent = parseFloat(inputs.renewable_energy_percent) || 0;
    const recycling_rate = parseFloat(inputs.recycling_rate) || 0;
    const supply_chain_miles = parseFloat(inputs.supply_chain_miles) || 0;
    const carbon_tax_per_ton = parseFloat(inputs.carbon_tax_per_ton) || 0;

    // 2. Calculations
    const revenue = units * price;
    const total_variable_cost = units * varCost;

    // SUSTAINABILITY LOGIC
    // Renewable energy reduces the energy footprint (50% factor base)
    const energy_factor = 0.5 * (1 - (renewable_energy_percent / 100));

    // Transport emissions: approx 0.1kg CO2 per mile per unit (simplified)
    const transport_emissions = supply_chain_miles * 0.1;

    // Total Carbon Footprint (kg CO2e)
    const carbon_footprint_per_unit = (energy_per_unit * energy_factor) + (water_usage * 0.1) + (waste_generated * 1.2) + transport_emissions;
    const carbon_footprint = carbon_footprint_per_unit * units;

    // Carbon Cost (Tax) - assuming footprint is in kg, tax is per ton (1000kg)
    const carbon_cost = (carbon_footprint / 1000) * carbon_tax_per_ton;

    // Net Waste (kg) - reduced by recycling rate
    const net_waste = (units * waste_generated) * (1 - (recycling_rate / 100));

    // Sustainability Score (0-100)
    // Heuristic: Higher renewable/recycling is good. High waste/carbon is bad.
    // Base 50 + Renewable/2 + Recycling/2 - (Carbon/Unit * 2) - (Waste/Unit * 2)
    let score = 50 + (renewable_energy_percent / 2) + (recycling_rate / 2) - (carbon_footprint_per_unit * 0.5) - (waste_generated * 0.5);
    const sustainability_score = Math.max(0, Math.min(100, Math.round(score)));

    // CM1: Gross Profit
    const cm1_margin = revenue - total_variable_cost;

    // CM2: Contribution Margin
    const cm2_margin = cm1_margin - marketing;

    // CM3: Operating Profit - include Carbon Tax here? (Optional, visually interesting)
    // Let's keep Carbon Tax separate for now or subtract from Net Profit
    const cm3_margin = cm2_margin - fixedOpex;

    // Net Profit - Subtract Carbon Tax
    const net_profit = cm3_margin - debt - carbon_cost;

    // 3. Ratios
    const profit_per_unit = units > 0 ? (net_profit / units) : 0;

    // Break Even = Fixed Costs / (Price - Variable Cost)
    const contribution_per_unit = price - varCost;
    const break_even_units = contribution_per_unit > 0
        ? Math.ceil((fixedOpex + marketing) / contribution_per_unit)
        : 0;

    return {
        revenue,
        total_variable_cost,
        cm1_margin,
        cm2_margin,
        cm3_margin,
        net_profit,
        profit_per_unit,
        break_even_units,
        carbon_footprint,
        net_waste,
        carbon_cost,
        sustainability_score
    };
};

module.exports = { calculateManufacturing };