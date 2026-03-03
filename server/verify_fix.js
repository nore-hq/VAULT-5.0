const axios = require('axios');

async function testManufacturingCompute() {
    const inputs = {
        units_sold_per_month: 100,
        price_per_unit: 50,
        variable_cost_per_unit: 20,
        monthly_marketing_spend: 1000,
        monthly_fixed_opex: 500,
        energy_per_unit: 10,
        water_usage: 50,
        waste_generated: 5,
        renewable_energy_percent: 20
    };

    try {
        console.log("Sending request to /api/manufacturing/compute...");
        const response = await axios.post('http://127.0.0.1:5000/api/manufacturing/compute', inputs);

        if (response.data.success) {
            console.log("✅ Compute Success!");
            console.log("Returned Data:", response.data.data);

            if (response.data.data.carbon_footprint !== undefined) {
                console.log(`✅ Carbon Footprint found: ${response.data.data.carbon_footprint}`);
            } else {
                console.error("❌ Carbon Footprint MISSING in response!");
            }

            // Check if it was saved
            console.log("Checking /api/manufacturing/all...");
            const allRes = await axios.get('http://127.0.0.1:5000/api/manufacturing/all');
            const latest = allRes.data.data[0];
            console.log("Latest DB Record:", latest);

            if (latest.carbon_footprint !== undefined && latest.carbon_footprint !== null) {
                console.log(`✅ Carbon Footprint saved in DB: ${latest.carbon_footprint}`);
            } else {
                console.error("❌ Carbon Footprint MISSING in DB record!");
            }

        } else {
            console.error("❌ Compute Failed:", response.data);
        }
    } catch (error) {
        console.error("❌ Error:", error.message);
        if (error.response) {
            console.error("Response data:", error.response.data);
        }
    }
}

testManufacturingCompute();
