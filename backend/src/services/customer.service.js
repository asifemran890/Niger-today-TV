const httpStatus = require("http-status");
const { Customer } = require("../models");

const ApiError = require("../utils/ApiError");

const getExpiryDate = (startDate, durationMonths) => {
  const expiryDate = new Date(startDate);
  const dayOfMonth = expiryDate.getUTCDate();
  expiryDate.setUTCDate(1);
  expiryDate.setUTCMonth(expiryDate.getUTCMonth() + durationMonths);
  const lastDayOfMonth = new Date(
    Date.UTC(expiryDate.getUTCFullYear(), expiryDate.getUTCMonth() + 1, 0),
  ).getUTCDate();
  expiryDate.setUTCDate(Math.min(dayOfMonth, lastDayOfMonth));
  return expiryDate;
};

//createCustomer
const createCustomer = async (customerBody) => {
  const customer = {
    fullName: customerBody.fullName,
    phone: customerBody.phone,
    startDate: customerBody.startDate,
    durationMonths: customerBody.durationMonths,
    expiresAt: getExpiryDate(customerBody.startDate, customerBody.durationMonths),
  };
  if (customerBody.email) {
    customer.email = customerBody.email;
    if (await Customer.findOne({ email: customer.email })) {
      throw new ApiError(httpStatus.BAD_REQUEST, "A customer with this email already exists");
    }
  }
  try {
    return await Customer.create(customer);
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      throw new ApiError(httpStatus.BAD_REQUEST, "A customer with this email already exists");
    }
    throw error;
  }
};

//getCustomerAll
const getCustomerAll = async () => {
  const customers = await Customer.find();
  return customers;
};

//getCustomerById
const getCustomerById = async (customerId) => {
  const customer = await Customer.findById(customerId); // Or your ORM/DB query
  if (!customer) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }
  return customer;
};
//delete customerById
const deleteCustomerById = async (customerId) => {
  const customer = await Customer.findByIdAndDelete(customerId);
  if (!customer) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }
  return customer;
};

//update customerById
const updateCustomerById = async (customerId, updateBody) => {
  const updates = { ...updateBody };
  const unset = {};
  if (Object.prototype.hasOwnProperty.call(updates, "email") && !updates.email) {
    delete updates.email;
    unset.email = 1;
  }
  const updateDocument = {};
  if (Object.keys(updates).length) updateDocument.$set = updates;
  if (Object.keys(unset).length) updateDocument.$unset = unset;

  let customer;
  try {
    customer = await Customer.findByIdAndUpdate(customerId, updateDocument, {
      new: true,
      runValidators: true,
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      throw new ApiError(httpStatus.BAD_REQUEST, "A customer with this email already exists");
    }
    throw error;
  }
  if (!customer) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }
  return customer;
};
//get dashboard stats
const getDashboardStats = async () => {
  const now = new Date();
  const sevenDaysLater = new Date();
  sevenDaysLater.setDate(now.getDate() + 7);

  const [total, expiringSoon, expired] = await Promise.all([
    Customer.countDocuments({}),
    Customer.countDocuments({ expiresAt: { $gte: now, $lte: sevenDaysLater } }),
    Customer.countDocuments({ expiresAt: { $lt: now } }),
  ]);

  const active = total - expired;

  return {
    total,
    active,
    expiringSoon,
    expired,
  };
};


module.exports = {
  createCustomer,
  getCustomerAll,
  getCustomerById,
  deleteCustomerById,
  updateCustomerById,
  getDashboardStats,
};
