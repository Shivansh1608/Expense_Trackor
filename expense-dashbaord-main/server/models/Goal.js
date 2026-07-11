import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.js";

const Goal = sequelize.define("Goal", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  targetAmount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  currentAmount: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0.0,
  },
  deadline: {
    type: DataTypes.STRING, // Store date as YYYY-MM-DD
    allowNull: false,
  },
});

// Associations
Goal.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: "CASCADE" });
User.hasMany(Goal, { foreignKey: { allowNull: false } });

export default Goal;
