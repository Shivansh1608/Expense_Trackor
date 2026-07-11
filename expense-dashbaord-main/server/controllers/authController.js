import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET || "default_jwt_secret_key_12345",
    { expiresIn: "7d" }
  );
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // --- SEED SAMPLE DATA FOR THE NEW USER ---
    // 1. Create default accounts
    const cryptoAcc = await Account.create({
      name: "Crypto",
      accountNumber: "codewave@gmail.com",
      type: "crypto",
      initialBalance: 85345.00,
      UserId: newUser.id
    });

    const visaAcc = await Account.create({
      name: "Visa Debit Card",
      accountNumber: "2463********8473",
      type: "card",
      initialBalance: 15345.00,
      UserId: newUser.id
    });

    const masterAcc = await Account.create({
      name: "MasterCard",
      accountNumber: "6785********8473",
      type: "card",
      initialBalance: 55345.00,
      UserId: newUser.id
    });

    const paypalAcc = await Account.create({
      name: "Paypal",
      accountNumber: "codewave@gmail.com",
      type: "paypal",
      initialBalance: 35345.00,
      UserId: newUser.id
    });

    const cashAcc = await Account.create({
      name: "Cash",
      accountNumber: "Physical Cash",
      type: "cash",
      initialBalance: 1200.00,
      UserId: newUser.id
    });

    const upiAcc = await Account.create({
      name: "UPI",
      accountNumber: "shiva@upi",
      type: "upi",
      initialBalance: 4500.00,
      UserId: newUser.id
    });

    // Get current month-year strings for seeding realistic transaction dates
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = String(now.getMonth() + 1).padStart(2, "0");
    const prevMonth = String(now.getMonth() === 0 ? 12 : now.getMonth()).padStart(2, "0");
    const prevYear = now.getMonth() === 0 ? curYear - 1 : curYear;

    // 2. Create default transactions
    const seedTransactions = [
      {
        date: `${prevYear}-${prevMonth}-05`,
        name: "Online Store",
        contact: "+1234567890",
        status: "Completed",
        type: "Expense",
        category: "Shopping",
        amount: 150.00,
        AccountId: masterAcc.id,
        UserId: newUser.id
      },
      {
        date: `${prevYear}-${prevMonth}-12`,
        name: "Grocery Store",
        contact: "+1987654321",
        status: "Rejected",
        type: "Expense",
        category: "Groceries",
        amount: 75.00,
        AccountId: upiAcc.id,
        UserId: newUser.id
      },
      {
        date: `${prevYear}-${prevMonth}-20`,
        name: "Utility Bill",
        contact: "+1122334455",
        status: "Pending",
        type: "Expense",
        category: "Utilities",
        amount: 100.00,
        AccountId: visaAcc.id,
        UserId: newUser.id
      },
      {
        date: `${curYear}-${curMonth}-03`,
        name: "Restaurant",
        contact: "+1555666777",
        status: "Completed",
        type: "Expense",
        category: "Food",
        amount: 50.00,
        AccountId: cashAcc.id,
        UserId: newUser.id
      },
      {
        date: `${curYear}-${curMonth}-10`,
        name: "Online Subscription",
        contact: "+1444333222",
        status: "Completed",
        type: "Expense",
        category: "Entertainment",
        amount: 25.00,
        AccountId: masterAcc.id,
        UserId: newUser.id
      },
      {
        date: `${curYear}-${curMonth}-18`,
        name: "Gas Station",
        contact: "+1777888999",
        status: "Completed",
        type: "Expense",
        category: "Transport",
        amount: 40.00,
        AccountId: upiAcc.id,
        UserId: newUser.id
      },
      {
        date: `${curYear}-${curMonth}-22`,
        name: "Freelance Project",
        contact: "Upwork Global",
        status: "Completed",
        type: "Income",
        category: "Salary",
        amount: 1200.00,
        AccountId: paypalAcc.id,
        UserId: newUser.id
      },
      {
        date: `${curYear}-${curMonth}-25`,
        name: "Capital Dividend",
        contact: "Brokerage Corp",
        status: "Completed",
        type: "Income",
        category: "Other",
        amount: 800.00,
        AccountId: cryptoAcc.id,
        UserId: newUser.id
      }
    ];

    await Transaction.bulkCreate(seedTransactions);
    
    const token = generateToken(newUser);

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = generateToken(user);

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
