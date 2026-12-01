const express = require("express");
const httpStatus = require("http-status");
const config = require("../../config/config");
const ApiError = require("../../utils/ApiError");
const { sendRenewalReminders } = require("../../controllers/cron.controller");

const router = express.Router();

router.get("/renewal-reminders", (req, res, next) => {
  if (!config.cron.secret) {
    return next(
      new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Cron secret is not configured",
      ),
    );
  }

  if (req.get("authorization") !== `Bearer ${config.cron.secret}`) {
    return res.sendStatus(httpStatus.UNAUTHORIZED);
  }

  return next();
}, sendRenewalReminders);

module.exports = router;
