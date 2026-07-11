import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.js";

const Todo = sequelize.define("Todo", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  task: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  completed: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
});

// Associations
Todo.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: "CASCADE" });
User.hasMany(Todo, { foreignKey: { allowNull: false } });

export default Todo;
