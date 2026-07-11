import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.js";

const Account = sequelize.define("Account", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  accountNumber: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.STRING, // e.g., 'crypto', 'card', 'paypal', 'bank'
    allowNull: false,
    defaultValue: "card",
  },
  initialBalance: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0.0,
  },
});

// Associations
Account.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: "CASCADE" });
User.hasMany(Account, { foreignKey: { allowNull: false } });

export default Account;
