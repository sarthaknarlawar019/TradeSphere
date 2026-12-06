const { Schema, model } = require("mongoose");

const pricePointSchema = new Schema({
  at: { type: Date, required: true },
  pricePaise: { type: Number, required: true },
}, { _id: false });

const marketQuoteSchema = new Schema({
  _id: String,
  pricePaise: { type: Number, required: true },
  previousClosePaise: { type: Number, required: true },
  previousTickPaise: Number,
  openingPricePaise: Number,
  sessionDate: String,
  updatedAt: Date,
  history: [pricePointSchema],
  afterHours: {
    pricePaise: Number,
    previousTickPaise: Number,
    updatedAt: Date,
    history: [pricePointSchema],
  },
});

module.exports = model("MarketQuote", marketQuoteSchema);
