import Budget from "../models/Budget.js";

export const getBudgets = async (req, res) => {
  try {
    const userId = req.user.id;
    const budgets = await Budget.findAll({ where: { UserId: userId }, order: [["category", "ASC"]] });
    res.status(200).json(budgets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createBudget = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category, limitAmount } = req.body;

    if (!category || limitAmount === undefined) {
      return res.status(400).json({ error: "Category and limit amount are required" });
    }

    // Check if budget for category already exists for this user
    const existing = await Budget.findOne({ where: { category, UserId: userId } });
    if (existing) {
      existing.limitAmount = parseFloat(limitAmount);
      await existing.save();
      return res.status(200).json(existing);
    }

    const budget = await Budget.create({
      category,
      limitAmount: parseFloat(limitAmount),
      UserId: userId,
    });

    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateBudget = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { category, limitAmount } = req.body;

    const budget = await Budget.findOne({ where: { id, UserId: userId } });
    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (category) budget.category = category;
    if (limitAmount !== undefined) budget.limitAmount = parseFloat(limitAmount);

    await budget.save();
    res.status(200).json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteBudget = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const budget = await Budget.findOne({ where: { id, UserId: userId } });
    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    await budget.destroy();
    res.status(200).json({ message: "Budget deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
