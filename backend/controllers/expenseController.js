const Expense = require("../models/expense");

//post an expense API
const createExpense = async (req, res) => {
  try {
    const result = await Expense.create({ ...req.body, user: req.user._id });
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

//get all expenses API
const getExpenses = async (req, res) => {
  try {
    const result = await Expense.find({ user: req.user._id }).sort({
      date: -1,
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

//get single expense
const getExpense = async (req, res) => {
  try {
    const result = await Expense.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!result) {
      return res.status(404).json({ error: "Expense not found" });
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

//update an expense
const updateExpense = async (req, res) => {
  try {
    const result = await Expense.findOneAndUpdate(
      { _id: req.params.id, 
        user: req.user._id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!result) {
      return res.status(404).json({ error: "Expense not found" });
    }
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const result = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!result) {
      return res.status(404).json({ error: "Expense not found" });
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createExpense,
  getExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
};
