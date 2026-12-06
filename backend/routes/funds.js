const express = require("express");
const { UsersModel } = require("../model/UsersModels");
const { maximumBalancePaise } = require("../paperFunds");

const router = express.Router();
const historySize = 20;
const depositMethods = new Set(["phonepe", "google-pay", "paytm"]);

const readFunds = async (userId) => {
  const user = await UsersModel.findById(userId).select("paperFunds").lean();
  return {
    balancePaise: user?.paperFunds?.balancePaise ?? 0,
    version: user?.paperFunds?.version ?? 0,
    transfers: user?.paperFunds?.transfers ?? [],
  };
};

router.get("/", async (req, res) => {
  res.json(await readFunds(req.user.id));
});

router.post("/transfers", async (req, res) => {
  const { type, amountPaise, reference, version, method } = req.body || {};
  const validReference = typeof reference === "string" &&
    /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(reference);

  if (!["deposit", "withdrawal"].includes(type) ||
      (method !== undefined && (type !== "deposit" || !depositMethods.has(method))) ||
      !Number.isSafeInteger(amountPaise) || amountPaise <= 0 || amountPaise > maximumBalancePaise ||
      !Number.isSafeInteger(version) || version < 0 || !validReference) {
    return res.status(400).json({ message: "Enter a valid transfer amount." });
  }

  const funds = await readFunds(req.user.id);
  const balanceChange = type === "deposit" ? amountPaise : -amountPaise;
  const nextBalance = funds.balancePaise + balanceChange;
  const previous = funds.transfers.find((transfer) => transfer.reference === reference);

  if (!previous && funds.version === version) {
    if (nextBalance < 0) {
      return res.status(422).json({ message: "The withdrawal exceeds your available balance.", funds });
    }
    if (nextBalance > maximumBalancePaise) {
      return res.status(422).json({ message: "This deposit exceeds the balance limit.", funds });
    }

    const updated = await UsersModel.findOneAndUpdate(
      { _id: req.user.id, "paperFunds.version": version === 0 ? { $in: [0, null] } : version },
      {
        $inc: { "paperFunds.balancePaise": balanceChange, "paperFunds.version": 1 },
        $push: {
          "paperFunds.transfers": {
            $each: [{ type, amountPaise, reference, method, createdAt: new Date() }],
            $position: 0,
            $slice: historySize,
          },
        },
      },
      { returnDocument: "after", projection: { paperFunds: 1 } },
    ).lean();
    if (updated) return res.json(updated.paperFunds);
  }

  // A retry can arrive while the original transfer is still being saved.
  const latest = previous ? funds : await readFunds(req.user.id);
  const saved = previous || latest.transfers.find((transfer) => transfer.reference === reference);
  if (saved && saved.type === type && saved.amountPaise === amountPaise && saved.method === method) {
    return res.json(latest);
  }

  const message = saved
    ? "This transfer reference is already in use."
    : "Your balance changed. Review it and try again.";
  res.status(409).json({ message, funds: latest });
});

module.exports = router;
