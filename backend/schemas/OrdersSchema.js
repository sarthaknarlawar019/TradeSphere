const { Schema } = require("mongoose");

const OrdersSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, index: true },
    clientOrderId: String,
    name: String,
    qty: Number,
    price: Number,
    mode: String,
});

OrdersSchema.index(
    { userId: 1, clientOrderId: 1 },
    { unique: true, partialFilterExpression: { clientOrderId: { $type: "string" } } },
);

module.exports = { OrdersSchema };
