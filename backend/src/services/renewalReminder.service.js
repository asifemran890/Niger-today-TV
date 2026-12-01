const { Customer } = require("../models");
const { sendEmail, buildReminderEmailTemplate } = require("./email.service");
const logger = require("../config/logger");
const { getDhakaDayRange, getDhakaDateKey } = require("../utils/dhakaDate");

const reminders = [
  {
    expiryOffset: 3,
    key: "before-3-days",
    status: "Expiring in 3 days",
    subject: "Subscription expires in 3 days — Niger Today TV",
    message:
      "Your subscription will expire in 3 days. Please renew it to continue enjoying uninterrupted service.",
  },
  {
    expiryOffset: 1,
    key: "before-1-day",
    status: "Expiring tomorrow",
    subject: "Subscription expires tomorrow — Niger Today TV",
    message:
      "Your subscription will expire tomorrow. Please renew it to continue enjoying uninterrupted service.",
  },
  {
    expiryOffset: -1,
    key: "after-1-day",
    status: "Expired",
    subject: "Your subscription has expired — Niger Today TV",
    message:
      "Your subscription expired yesterday. Please renew it to restore your service.",
  },
];

const sendDueReminderEmails = async (now = new Date()) => {
  let sent = 0;
  let skipped = 0;
  const failedCustomerIds = [];

  for (const reminder of reminders) {
    const { start, end } = getDhakaDayRange(now, reminder.expiryOffset);
    const customers = await Customer.find({
      expiresAt: { $gte: start, $lt: end },
      email: { $exists: true, $nin: ["", null] },
    })
      .select("_id fullName email expiresAt")
      .lean();

    for (const customer of customers) {
      const reminderKey = `${getDhakaDateKey(customer.expiresAt)}:${reminder.key}`;
      const claim = await Customer.updateOne(
        {
          _id: customer._id,
          expiresAt: customer.expiresAt,
          reminderEmailKeys: { $ne: reminderKey },
        },
        { $addToSet: { reminderEmailKeys: reminderKey } },
      );

      if (claim.modifiedCount !== 1) {
        skipped += 1;
        continue;
      }

      const expiryDate = new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeZone: "Asia/Dhaka",
      }).format(customer.expiresAt);
      const html = buildReminderEmailTemplate({
        customerName: customer.fullName,
        message: reminder.message,
        expiryDate,
        status: reminder.status,
      });

      try {
        await sendEmail(customer.email, reminder.subject, html);
        sent += 1;
      } catch (error) {
        failedCustomerIds.push(String(customer._id));
        logger.error(
          `Failed to send renewal reminder to customer ${customer._id}: ${error.stack || error.message}`,
        );

        try {
          await Customer.updateOne(
            {
              _id: customer._id,
              expiresAt: customer.expiresAt,
              reminderEmailKeys: reminderKey,
            },
            { $pull: { reminderEmailKeys: reminderKey } },
          );
        } catch (cleanupError) {
          logger.error(
            `Failed to release reminder claim for customer ${customer._id}: ${cleanupError.stack || cleanupError.message}`,
          );
        }
      }
    }
  }

  if (failedCustomerIds.length) {
    throw new Error(
      `Could not send renewal reminders to ${failedCustomerIds.length} customer(s): ${failedCustomerIds.join(", ")}`,
    );
  }

  return { sent, skipped };
};

module.exports = {
  sendDueReminderEmails,
};
