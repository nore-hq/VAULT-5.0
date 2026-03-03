const express = require('express');
const cors = require('cors');
const axios = require('axios');
const sequelize = require('./config/database');

// --- IMPORTS: MODELS ---
const Manufacturing = require('./models/Manufacturing');
const SaaS = require('./models/SaaS');
const Logistics = require('./models/Logistics');

// --- IMPORTS: LOGIC ---
const { calculateManufacturing } = require('./logic/manufacturingFormulas');
const { calculateSaaS } = require('./logic/saasFormulas');
const { calculateLogistics } = require('./logic/logisticsFormulas');

const app = express();
const PORT = 5000;

// --- MIDDLEWARE ---
app.use(cors({ origin: '*' }));
app.use(express.json());

// ==================================================================
// ROUTE 1: HOME SCREEN (Universal Core) - NOW SAVES TO DB!
// ==================================================================
app.post('/api/compute', async (req, res) => {
  console.log("🏠 Home Screen Compute & Save...");
  try {
    const i = req.body;

    // 1. Calculate Core Logic (Same as before)
    const rev = (parseFloat(i.selling_price) || 0) * (parseFloat(i.units_sold) || 0);
    const variable_total = (parseFloat(i.variable_cost_unit) || 0) * (parseFloat(i.units_sold) || 0);
    const cm1 = rev - variable_total;
    const fixed = parseFloat(i.fixed_costs) || 0;
    const net_profit = cm1 - fixed;

    // 2. Map to Manufacturing Model (DB Schema)
    // We map the simplified Universal inputs to the full Manufacturing model
    const payload = {
      // Inputs
      units_sold_per_month: parseFloat(i.units_sold) || 0,
      price_per_unit: parseFloat(i.selling_price) || 0,
      variable_cost_per_unit: parseFloat(i.variable_cost_unit) || 0,
      monthly_fixed_opex: fixed,

      // Defaults for fields not present in Universal
      monthly_marketing_spend: 0,
      monthly_capex_investment: 0,
      cash_reserve: 0,
      monthly_debt_payment: 0,
      previous_month_profit: 0,
      current_assets_value: 0,

      // Outputs
      revenue: rev,
      total_variable_cost: variable_total,
      cm1_margin: cm1,
      cm2_margin: net_profit, // For Universal layer, CM2 is effectively Net Profit here without other costs
      cm3_margin: net_profit,
      net_profit: net_profit,
      profit_per_unit: parseFloat(i.units_sold) > 0 ? (net_profit / parseFloat(i.units_sold)) : 0,
      break_even_units: (parseFloat(i.selling_price) - parseFloat(i.variable_cost_unit)) > 0
        ? fixed / (parseFloat(i.selling_price) - parseFloat(i.variable_cost_unit))
        : 0
    };

    // 3. Save to Database
    const savedRecord = await Manufacturing.create(payload);

    console.log("✅ Universal Core Data Saved:", savedRecord.id);

    res.json({
      success: true,
      data: savedRecord // Return the full saved object
    });

  } catch (error) {
    console.error("❌ Universal Save Error:", error.message);
    res.status(500).json({ error: "Failed to save calculation." });
  }
});

// ==================================================================
// ROUTE 2: MANUFACTURING COMPUTE (Simulation)
// ==================================================================
app.post('/api/manufacturing/compute', async (req, res) => {
  console.log("🏭 Manufacturing Simulation Requested...");
  try {
    const inputs = req.body;

    // 1. Run the Math Logic
    const results = calculateManufacturing(inputs);

    // 2. Save to Postgres
    const savedRecord = await Manufacturing.create({
      ...inputs,
      ...results
    });

    console.log("✅ Simulation Saved and Computed!");
    res.json({ success: true, data: savedRecord });

  } catch (error) {
    console.error("❌ DB Error:", error.message);
    res.status(500).json({ error: "Failed to save data." });
  }
});

// ==================================================================
// ROUTE 3: DATA PANEL (Fetch All History)
// ==================================================================
app.get('/api/manufacturing/all', async (req, res) => {
  try {
    const allData = await Manufacturing.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: allData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================================================================
// ROUTE 4: DELETE RECORD
// ==================================================================
app.delete('/api/manufacturing/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Manufacturing.destroy({ where: { id } });
    console.log(`🗑️ Record ${id} deleted.`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Delete failed" });
  }
});

// ==================================================================
// ROUTE 5: AI ANALYSIS (Specific Metric)
// ==================================================================
app.post('/api/analyze', async (req, res) => {
  try {
    const { kpi_name, kpi_value, context, industry = 'manufacturing' } = req.body;

    // 1. Fetch History for Context
    let history = [];
    if (industry === 'saas') {
      history = await SaaS.findAll({ limit: 5, order: [['createdAt', 'DESC']] });
    } else if (industry === 'logistics') {
      history = await Logistics.findAll({ limit: 5, order: [['createdAt', 'DESC']] });
    } else {
      history = await Manufacturing.findAll({ limit: 5, order: [['createdAt', 'DESC']] });
    }

    // 2. Prepare Historical Context
    // We try to find the same key in history if possible, or just dump the history clearly.
    // Since kpi_name is a UI label (e.g. "Net Profit"), we might not find an exact key match easily without a mapping.
    // We will dump the last 5 runs summary to the AI and ask IT to find the pattern.
    const historySummary = history.map((h, i) => `Run -${i + 1}: Profit ${h.net_profit}, Rev ${h.total_revenue || h.revenue || h.gross_revenue}`).join('\n');

    const prompt = `
      Act as an expert ${industry} Ops Analyst.
      User wants deep analysis for metric: "${kpi_name}".
      
      Current Value: ${kpi_value}
      Full Context of Run: ${JSON.stringify(context)}
      
      Recent History (Last 5 Runs):
      ${historySummary}
      
      CRITICAL INSTRUCTIONS:
      1. Do NOT just say "increase it" or "decrease it". 
      2. Analyze how "${kpi_name}" is affecting (or affected by) other metrics in the Context (e.g. if Revenue is high but Profit is low, blame Costs).
      3. Compare current value to the History trend.
      4. Provide 1 specific, high-impact recommendation based on these correlations.
      
      Keep response professional, concise (under 60 words).
    `;

    const response = await axios.post('http://127.0.0.1:11434/api/generate', {
      model: "llama3:8b",
      prompt: prompt,
      stream: false
    });

    res.json({ analysis: response.data.response });
  } catch (error) {
    console.error("AI Analysis Error:", error.message);
    res.status(500).json({ error: "AI Analyst Offline" });
  }
});

// ==================================================================
// ROUTE 6: VAULT AI CHAT
// ==================================================================
// ==================================================================
// ROUTE 6: VAULT AI CHAT
// ==================================================================
app.post('/api/chat', async (req, res) => {
  try {
    const { message, industry = 'manufacturing' } = req.body;
    let history;
    let contextPrefix;

    if (industry === 'saas') {
      history = await SaaS.findAll({ limit: 3, order: [['createdAt', 'DESC']] });
      contextPrefix = "SaaS Vault Analyst";
    } else if (industry === 'logistics') {
      history = await Logistics.findAll({ limit: 3, order: [['createdAt', 'DESC']] });
      contextPrefix = "Logistics Vault Analyst";
    } else {
      history = await Manufacturing.findAll({ limit: 3, order: [['createdAt', 'DESC']] });
      contextPrefix = "Manufacturing Vault Analyst";
    }

    const contextData = history.map(h => {
      if (industry === 'saas') return `Run: MRR $${h.mrr}, Profit $${h.net_profit}, Users ${h.active_users}`;
      if (industry === 'logistics') return `Run: Revenue $${h.total_revenue}, Profit $${h.net_profit}, Orders ${h.completed_orders}`;
      return `Run: Revenue $${h.revenue}, Profit $${h.net_profit}`;
    }).join('\n');

    const systemPrompt = `You are the '${contextPrefix}'. Recent Data History:\n${contextData}\nQuestion: ${message}\nKeep your answer helpful but under 40 words.`;

    const response = await axios.post('http://127.0.0.1:11434/api/generate', {
      model: "llama3:8b",
      prompt: systemPrompt,
      stream: false
    });

    res.json({ reply: response.data.response });
  } catch (error) {
    console.error("AI Chat Error:", error.message);
    res.status(500).json({ error: "AI Chat Offline" });
  }
});

// ==================================================================
// ROUTE 7: SAAS COMPUTE (Simulation)
// ==================================================================
app.post('/api/saas/compute', async (req, res) => {
  console.log("☁️ SaaS Simulation Requested...");
  try {
    const inputs = req.body;
    const results = calculateSaaS(inputs);
    const savedRecord = await SaaS.create({ ...inputs, ...results });
    console.log("✅ SaaS Data Saved!");
    res.json({ success: true, data: savedRecord });
  } catch (error) {
    console.error("❌ SaaS DB Error:", error.message);
    res.status(500).json({ error: "Failed to save SaaS data." });
  }
});

app.get('/api/saas/all', async (req, res) => {
  try {
    const allData = await SaaS.findAll({ order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: allData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================================================================
// ROUTE 8: LOGISTICS COMPUTE (Simulation)
// ==================================================================
app.post('/api/logistics/compute', async (req, res) => {
  console.log("🚚 Logistics Simulation Requested...");
  try {
    const inputs = req.body;
    const results = calculateLogistics(inputs);
    const savedRecord = await Logistics.create({ ...inputs, ...results });
    console.log("✅ Logistics Data Saved!");
    res.json({ success: true, data: savedRecord });
  } catch (error) {
    console.error("❌ Logistics DB Error:", error.message);
    res.status(500).json({ error: "Failed to save Logistics data." });
  }
});

app.get('/api/logistics/all', async (req, res) => {
  try {
    const allData = await Logistics.findAll({ order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: allData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/logistics/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Logistics.destroy({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Delete failed" });
  }
});

app.delete('/api/saas/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await SaaS.destroy({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Delete failed" });
  }
});

// START
sequelize.sync({ alter: true }).then(() => {
  console.log('✅ INTELLIGENT BACKEND READY on Port 5000');
  app.listen(PORT);
});