const { Schema } = require("mongoose");

const PaperTransferSchema = new Schema({
  reference: String,
  type: String,
  method: String,
  amountPaise: Number,
  createdAt: Date,
}, { _id: false });

const UsersSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  paperFunds: {
    balancePaise: Number,
    version: Number,
    transfers: [PaperTransferSchema],
  },
});

module.exports = { UsersSchema };
