import { GoogleGenerativeAI } from "@google/generative-ai";
import Transaction from "../models/Transaction.js";
import Account from "../models/Account.js";
import Goal from "../models/Goal.js";
import Budget from "../models/Budget.js";

// Helper to compile finance summary for AI context
const getFinanceSummary = async (userId) => {
  const accounts = await Account.findAll({ where: { UserId: userId } });
  const transactions = await Transaction.findAll({ where: { UserId: userId } });
  const goals = await Goal.findAll({ where: { UserId: userId } });
  const budgets = await Budget.findAll({ where: { UserId: userId } });

  let totalBalance = 0;
  let totalIncome = 0;
  let totalExpense = 0;

  const accountBalances = {};
  accounts.forEach((acc) => {
    accountBalances[acc.id] = acc.initialBalance;
  });

  transactions.forEach((tx) => {
    if (tx.status !== "Rejected" && accountBalances[tx.AccountId] !== undefined) {
      if (tx.type === "Income") {
        accountBalances[tx.AccountId] += tx.amount;
        totalIncome += tx.amount;
      } else if (tx.type === "Expense") {
        accountBalances[tx.AccountId] -= tx.amount;
        totalExpense += tx.amount;
      }
    }
  });

  Object.values(accountBalances).forEach((bal) => {
    totalBalance += bal;
  });

  // Category expenses
  const categoryExpenses = {};
  transactions.forEach((tx) => {
    if (tx.status !== "Rejected" && tx.type === "Expense") {
      categoryExpenses[tx.category] = (categoryExpenses[tx.category] || 0) + tx.amount;
    }
  });

  const summary = {
    accounts: accounts.map(a => ({ name: a.name, type: a.type, balance: accountBalances[a.id] })),
    totalBalance,
    totalIncome,
    totalExpense,
    netSavings: totalIncome - totalExpense,
    categoryExpenses,
    budgets: budgets.map(b => ({ category: b.category, limit: b.limitAmount })),
    goals: goals.map(g => ({ title: g.title, target: g.targetAmount, current: g.currentAmount, deadline: g.deadline }))
  };

  return summary;
};

// 1. AI Chatbot Advisor
export const chatWithAdvisor = async (req, res) => {
  try {
    const userId = req.user.id;
    const { message, chatHistory } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const financeSummary = await getFinanceSummary(userId);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // High-Fidelity Local Mock Fallback when API key is missing
      let reply = `[DEMO MODE: Gemini API key not set in server/.env]\n\n`;
      const query = message.toLowerCase();

      if (query.includes("spend") || query.includes("expense") || query.includes("cost") || query.includes("category")) {
        const topCategories = Object.entries(financeSummary.categoryExpenses)
          .sort((a, b) => b[1] - a[1])
          .map(([cat, val]) => ` - **${cat}**: $${val.toFixed(2)}`)
          .join("\n");

        reply += `Here is a summary of your recent expenses:\n` +
          `* **Total Spent**: $${financeSummary.totalExpense.toFixed(2)}\n` +
          `* **Breakdown by Category**:\n${topCategories || "No expenses logged yet."}\n\n` +
          `*Recommendation*: You can reduce non-essential categories like entertainment or shopping to increase your monthly savings.`;
      } else if (query.includes("balance") || query.includes("account") || query.includes("much money")) {
        const accList = financeSummary.accounts
          .map(a => ` - **${a.name}** (${a.type}): $${a.balance.toFixed(2)}`)
          .join("\n");

        reply += `Your current net worth across all payment methods is **$${financeSummary.totalBalance.toFixed(2)}**.\n\n` +
          `**Account Breakdown**:\n${accList || "No accounts configured."}`;
      } else if (query.includes("goal") || query.includes("save") || query.includes("saving")) {
        const goalList = financeSummary.goals
          .map(g => {
            const pct = Math.round((g.current / g.target) * 100) || 0;
            return ` - **${g.title}**: $${g.current} / $${g.target} saved (${pct}% complete, deadline: ${g.deadline})`;
          })
          .join("\n");

        reply += `Here are your current savings goals:\n${goalList || "You haven't set any savings goals yet. Create one in the Financial Planner panel!"}`;
      } else if (query.includes("budget") || query.includes("limit")) {
        const budgetList = financeSummary.budgets
          .map(b => {
            const spent = financeSummary.categoryExpenses[b.category] || 0;
            const pct = Math.round((spent / b.limit) * 100);
            return ` - **${b.category}**: $${spent.toFixed(2)} spent of $${b.limit} limit (${pct}% utilized)`;
          })
          .join("\n");

        reply += `Here is your budget utilization tracker:\n${budgetList || "No category budgets set. You can establish limits in the Financial Planner!"}`;
      } else {
        reply += `Hello ${req.user.name}! I am your AI Finance Advisor. I can analyze your transactions and account balances to help you save.\n\n` +
          `Try asking me things like:\n` +
          `- *"How much money do I have?"*\n` +
          `- *"What are my category expenses?"*\n` +
          `- *"Show me my savings goals."*\n\n` +
          `*(To enable the full Gemini LLM chatbot, set your \`GEMINI_API_KEY\` in the \`server/.env\` file)*`;
      }

      return res.status(200).json({ reply });
    }

    // Call Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Build context
    const contextPrompt = `
      You are an expert AI Personal Finance Advisor named "My-Finance AI". 
      The user is viewing their financial dashboard. Here is their current financial status:
      
      User name: ${req.user.name}
      Current total balance: $${financeSummary.totalBalance.toFixed(2)}
      Total income recorded: $${financeSummary.totalIncome.toFixed(2)}
      Total expenses recorded: $${financeSummary.totalExpense.toFixed(2)}
      Net savings: $${financeSummary.netSavings.toFixed(2)}
      
      Accounts:
      ${JSON.stringify(financeSummary.accounts, null, 2)}
      
      Expense Category Breakdown:
      ${JSON.stringify(financeSummary.categoryExpenses, null, 2)}
      
      Budgets set:
      ${JSON.stringify(financeSummary.budgets, null, 2)}
      
      Savings Goals set:
      ${JSON.stringify(financeSummary.goals, null, 2)}

      Use this data to answer the user's questions accurately. 
      Keep your answers short, concise, and structured. 
      Use bullet points and bold styling where appropriate. 
      Focus on actionable budgeting advice.
    `;

    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: "Introduce yourself and summarize my dashboard." }] },
        { role: "model", parts: [{ text: `Hello ${req.user.name}! I'm your My-Finance AI assistant. I have reviewed your accounts (Net balance: $${financeSummary.totalBalance.toFixed(2)}) and I'm ready to answer any questions about your budget, transactions, and goals!` }] }
      ]
    });

    const result = await chat.sendMessage(message);
    const replyText = result.response.text();

    res.status(200).json({ reply: replyText });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. AI Smart Auto-Categorization
export const autoCategorize = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Transaction description name is required" });
    }

    const categories = [
      "Food", "Groceries", "Utilities", "Entertainment", "Transport",
      "Salary", "Rent", "Shopping", "Healthcare", "Other"
    ];

    // Local Regex Classification (Fast, high-fidelity default)
    const text = name.toLowerCase();
    let suggested = "Other";

    if (text.includes("mcdonald") || text.includes("burger") || text.includes("pizza") || text.includes("restaurant") || text.includes("cafe") || text.includes("starbucks") || text.includes("coffee") || text.includes("dinner") || text.includes("lunch") || text.includes("food")) {
      suggested = "Food";
    } else if (text.includes("walmart") || text.includes("supermarket") || text.includes("grocery") || text.includes("groceries") || text.includes("target") || text.includes("milk") || text.includes("whole foods")) {
      suggested = "Groceries";
    } else if (text.includes("electricity") || text.includes("water") || text.includes("power") || text.includes("gas") || text.includes("internet") || text.includes("wifi") || text.includes("phone bill") || text.includes("bill")) {
      suggested = "Utilities";
    } else if (text.includes("netflix") || text.includes("spotify") || text.includes("movie") || text.includes("cinema") || text.includes("game") || text.includes("concert") || text.includes("steam")) {
      suggested = "Entertainment";
    } else if (text.includes("uber") || text.includes("lyft") || text.includes("taxi") || text.includes("metro") || text.includes("bus") || text.includes("train") || text.includes("gasoline") || text.includes("fuel") || text.includes("flight")) {
      suggested = "Transport";
    } else if (text.includes("salary") || text.includes("payroll") || text.includes("dividend") || text.includes("freelance") || text.includes("payment from") || text.includes("bonus")) {
      suggested = "Salary";
    } else if (text.includes("rent") || text.includes("landlord") || text.includes("apartment") || text.includes("lease")) {
      suggested = "Rent";
    } else if (text.includes("amazon") || text.includes("shoes") || text.includes("clothes") || text.includes("mall") || text.includes("shopping") || text.includes("ebay") || text.includes("store")) {
      suggested = "Shopping";
    } else if (text.includes("doctor") || text.includes("hospital") || text.includes("pharmacy") || text.includes("medicine") || text.includes("clinic") || text.includes("dentist")) {
      suggested = "Healthcare";
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && suggested === "Other") {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `Classify this transaction description "${name}" into exactly one of these categories: ${categories.join(", ")}. Return only the category name, nothing else.`;
        const result = await model.generateContent(prompt);
        const parsed = result.response.text().trim();
        if (categories.includes(parsed)) {
          suggested = parsed;
        }
      } catch (err) {
        console.error("Gemini auto-categorize error:", err);
      }
    }

    res.status(200).json({ category: suggested });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. AI Receipt Scanner
export const scanReceipt = async (req, res) => {
  try {
    const { image } = req.body; // Expect base64 data string (e.g. "data:image/png;base64,iVBORw0...")
    if (!image) {
      return res.status(400).json({ error: "Base64 image is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Mock scanner output for demo purposes
      const mockReceipts = [
        { date: new Date().toISOString().split("T")[0], name: "Whole Foods Market", amount: 64.82, category: "Groceries" },
        { date: new Date().toISOString().split("T")[0], name: "Chevron Service Station", amount: 45.00, category: "Transport" },
        { date: new Date().toISOString().split("T")[0], name: "Starbucks Coffee", amount: 14.50, category: "Food" },
        { date: new Date().toISOString().split("T")[0], name: "Target Store", amount: 89.99, category: "Shopping" }
      ];
      const randomIndex = Math.floor(Math.random() * mockReceipts.length);
      const data = mockReceipts[randomIndex];

      return res.status(200).json({
        message: "Receipt scanned successfully (Demo Mock Mode)",
        data
      });
    }

    // Process real base64
    const match = image.match(/^data:([^;]+);base64,(.*)$/);
    if (!match) {
      return res.status(400).json({ error: "Invalid base64 image format" });
    }
    const mimeType = match[1];
    const base64Data = match[2];

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      },
      "Analyze this receipt image. Extract and return a JSON object with: 'date' (format YYYY-MM-DD), 'name' (merchant name), 'amount' (number), and 'category' (exactly one of: Food, Groceries, Utilities, Entertainment, Transport, Salary, Rent, Shopping, Healthcare, Other). Response must contain ONLY the JSON block, no markdown, no comments, just raw JSON."
    ]);

    let textResponse = result.response.text().trim();
    // Strip code block markers if LLM returns them
    if (textResponse.startsWith("```json")) {
      textResponse = textResponse.substring(7, textResponse.length - 3);
    } else if (textResponse.startsWith("```")) {
      textResponse = textResponse.substring(3, textResponse.length - 3);
    }

    const parsedData = JSON.parse(textResponse.trim());
    res.status(200).json({
      message: "Receipt scanned successfully",
      data: parsedData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
