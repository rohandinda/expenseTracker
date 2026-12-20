
const mongoose  = require("mongoose");

const expenseSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
    min: [0, "Amount must be positive"],
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxLength: [100, "Description too long"],
  },
  category: {
    type: String,
    required: true,
    enum: {
      values: ["Food", "Transport", "Utilities", "Entertainment", "Other"],
      message: "Category is not valid",
    }
  },
  date:{
    type: Date,
    required: true,
    default: Date.now
  },
  user:{
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "User"
  }

},
  { timestamps: true
});

// Fix: Check if model already exists before compiling
module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);