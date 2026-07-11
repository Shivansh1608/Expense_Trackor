import Goal from "../models/Goal.js";

export const getGoals = async (req, res) => {
  try {
    const userId = req.user.id;
    const goals = await Goal.findAll({ where: { UserId: userId }, order: [["createdAt", "ASC"]] });
    res.status(200).json(goals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, targetAmount, currentAmount, deadline } = req.body;

    if (!title || targetAmount === undefined || !deadline) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const goal = await Goal.create({
      title,
      targetAmount: parseFloat(targetAmount),
      currentAmount: currentAmount !== undefined ? parseFloat(currentAmount) : 0.0,
      deadline,
      UserId: userId,
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, targetAmount, currentAmount, deadline } = req.body;

    const goal = await Goal.findOne({ where: { id, UserId: userId } });
    if (!goal) {
      return res.status(404).json({ error: "Goal not found" });
    }

    if (title) goal.title = title;
    if (targetAmount !== undefined) goal.targetAmount = parseFloat(targetAmount);
    if (currentAmount !== undefined) goal.currentAmount = parseFloat(currentAmount);
    if (deadline) goal.deadline = deadline;

    await goal.save();
    res.status(200).json(goal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const goal = await Goal.findOne({ where: { id, UserId: userId } });
    if (!goal) {
      return res.status(404).json({ error: "Goal not found" });
    }

    await goal.destroy();
    res.status(200).json({ message: "Goal deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
