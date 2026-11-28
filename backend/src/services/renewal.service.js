const httpStatus = require("http-status");
const { User } = require("../models");
const { Renewal } = require("../models");
const ApiError = require("../utils/ApiError");
//create renewal
const createRenewal = async (renewalBody) => {
  if (await User.isEmailTaken(renewalBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Email already taken");
  }
  const renewal = await Renewal.create(renewalBody);
  return renewal;
};

//get Renewal All
const getRenewalAll = async () => {
  const renewals = await Renewal.find();
  return renewals;
};
//update renewal
const updateRenewal = async (customerId, updateBody) => {
  const renewal = await Renewal.findByIdAndUpdate(customerId, updateBody, {
    new: true,
  });

  console.log(renewal);
  if (!renewal) {
    throw new ApiError(httpStatus.NOT_FOUND, "Renewal not found");
  }
  return renewal;
};
//delete renewal
const deleteRenewal = async (customerId) => {
  const renewal = await Renewal.findByIdAndDelete(customerId);
  if (!renewal) {
    throw new ApiError(httpStatus.NOT_FOUND, "Renewal not found");
  }
  return renewal;
};
//get renewal by id
const getRenewalById = async (customerId) => {
  const renewal = await Renewal.findById(customerId);
  if (!renewal) {
    throw new ApiError(httpStatus.NOT_FOUND, "Renewal not found");
  }
  return renewal;
};

module.exports = {
  createRenewal,
  getRenewalAll,
  updateRenewal,
  deleteRenewal,
  getRenewalById,
};
