const httpStatus = require("http-status");
const catchAsync = require("../utils/catchAsync");
const response = require("../config/response");
const { sendDueReminderEmails } = require("../services/renewalReminder.service");

const sendRenewalReminders = catchAsync(async (req, res) => {
  const result = await sendDueReminderEmails();
  res.status(httpStatus.OK).json(
    response({
      message: "Renewal reminders processed",
      statusCode: httpStatus.OK,
      data: result,
    }),
  );
});

module.exports = {
  sendRenewalReminders,
};
