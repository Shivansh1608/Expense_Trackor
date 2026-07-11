import Todo from "../models/Todo.js";

export const getTodos = async (req, res) => {
  try {
    const userId = req.user.id;
    const todos = await Todo.findAll({ where: { UserId: userId }, order: [["createdAt", "DESC"]] });
    res.status(200).json(todos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createTodo = async (req, res) => {
  try {
    const userId = req.user.id;
    const { task } = req.body;

    if (!task) {
      return res.status(400).json({ error: "Task description is required" });
    }

    const todo = await Todo.create({
      task,
      completed: false,
      UserId: userId,
    });

    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateTodo = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { task, completed } = req.body;

    const todo = await Todo.findOne({ where: { id, UserId: userId } });
    if (!todo) {
      return res.status(404).json({ error: "Todo item not found" });
    }

    if (task !== undefined) todo.task = task;
    if (completed !== undefined) todo.completed = completed;

    await todo.save();
    res.status(200).json(todo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteTodo = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const todo = await Todo.findOne({ where: { id, UserId: userId } });
    if (!todo) {
      return res.status(404).json({ error: "Todo item not found" });
    }

    await todo.destroy();
    res.status(200).json({ message: "Todo deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
