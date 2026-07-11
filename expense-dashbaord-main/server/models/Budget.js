import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.js";

const Budget = sequelize.define("Budget", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  limitAmount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
});

// Associations
Budget.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: "CASCADE" });
User.hasMany(Budget, { foreignKey: { allowNull: false } });

export default Budget;
