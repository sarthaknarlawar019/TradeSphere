const { Schema } = require("mongoose");

const HoldingsSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, index: true },
    name: String,
    qty: Number,
    avg: Number,
    costBasisPaise: Number,
    price: Number,
    isLoss: Boolean,
    net: String,
    day: String,
});

module.exports = { HoldingsSchema };
