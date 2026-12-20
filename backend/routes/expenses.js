const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

const {
  createExpense,
  deleteExpense,
  updateExpense,
  getExpense,
  getExpenses,
} = require("../controllers/expenseController");

router.route("/").get(protect,getExpenses).post(protect,createExpense);
router.route("/:id").get(protect,getExpense).delete(protect,deleteExpense).put(protect,updateExpense);

module.exports = router;
