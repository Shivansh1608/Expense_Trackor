import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";

// Get all accounts with dynamic balances
export const getAccounts = async (req, res) => {
  try {
    const userId = req.user.id;
    const accounts = await Account.findAll({
      where: { UserId: userId },
    });

    const transactions = await Transaction.findAll({
      where: { UserId: userId },
    });

    const accountsWithBalance = accounts.map((acc) => {
      let balance = acc.initialBalance;
      transactions.forEach((tx) => {
        if (tx.status !== "Rejected") {
          if (tx.AccountId === acc.id) {
            if (tx.type === "Income") {
              balance += tx.amount;
            } else if (tx.type === "Expense") {
              balance -= tx.amount;
            }
          }
          if (tx.ToAccountId === acc.id) {
            balance += tx.amount;
          }
        }
      });
      return {
        ...acc.toJSON(),
        balance,
      };
    });

    res.status(200).json(accountsWithBalance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a new account
export const createAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, accountNumber, type, initialBalance } = req.body;

    if (!name || !accountNumber || !type) {
      return res.status(400).json({ error: "Name, Account number, and Type are required" });
    }

    const newAccount = await Account.create({
      name,
      accountNumber,
      type,
      initialBalance: parseFloat(initialBalance) || 0.0,
      UserId: userId,
    });

    res.status(201).json({
      ...newAccount.toJSON(),
      balance: newAccount.initialBalance,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update an account
export const updateAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { name, accountNumber, type, initialBalance } = req.body;

    const account = await Account.findOne({ where: { id, UserId: userId } });
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }

    if (name) account.name = name;
    if (accountNumber) account.accountNumber = accountNumber;
    if (type) account.type = type;
    if (initialBalance !== undefined) account.initialBalance = parseFloat(initialBalance) || 0.0;

    await account.save();

    // Re-calculate balance with transactions
    const transactions = await Transaction.findAll({
      where: { UserId: userId },
    });
    let balance = account.initialBalance;
    transactions.forEach((tx) => {
      if (tx.status !== "Rejected") {
        if (tx.AccountId === account.id) {
          if (tx.type === "Income") balance += tx.amount;
          else if (tx.type === "Expense") balance -= tx.amount;
        }
        if (tx.ToAccountId === account.id) {
          balance += tx.amount;
        }
      }
    });

    res.status(200).json({
      ...account.toJSON(),
      balance,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete an account
export const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const account = await Account.findOne({ where: { id, UserId: userId } });
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }

    await account.destroy();
    res.status(200).json({ message: "Account deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
