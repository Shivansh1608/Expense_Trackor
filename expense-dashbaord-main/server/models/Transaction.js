import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.js";
import Account from "./Account.js";

const Transaction = sequelize.define("Transaction", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  date: {
    type: DataTypes.STRING, // Store date as YYYY-MM-DD
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  contact: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM("Completed", "Pending", "Rejected"),
    allowNull: false,
    defaultValue: "Completed",
  },
  type: {
    type: DataTypes.ENUM("Income", "Expense"),
    allowNull: false,
  },
  category: {
    type: DataTypes.ENUM(
      "Food",
      "Groceries",
      "Utilities",
      "Entertainment",
      "Transport",
      "Salary",
      "Rent",
      "Shopping",
      "Healthcare",
      "Borrow",
      "Lend",
      "Transfer",
      "Other"
    ),
    allowNull: false,
    defaultValue: "Other",
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
});

// Associations
Transaction.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: "CASCADE" });
User.hasMany(Transaction, { foreignKey: { allowNull: false } });

Transaction.belongsTo(Account, { foreignKey: { allowNull: false }, onDelete: "CASCADE" });
Account.hasMany(Transaction, { foreignKey: { allowNull: false } });

// Association for transfer target account
Transaction.belongsTo(Account, { as: "ToAccount", foreignKey: { name: "ToAccountId", allowNull: true }, onDelete: "CASCADE" });

export default Transaction;
