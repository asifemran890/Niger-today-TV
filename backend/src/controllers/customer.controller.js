const httpStatus = require("http-status");
const catchAsync = require("../utils/catchAsync");
const response = require("../config/response");
const { customerService, emailService } = require("../services");
const ApiError = require("../utils/ApiError");

//createCustomer
const createCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.createCustomer(req.body);
  res.status(httpStatus.CREATED).json(
    response({
      message: "Customer Created",
      status: "OK",
      statusCode: httpStatus.CREATED,
      data: customer,
    }),
  );
});

// getCustomerAll
const getCustomerAll = catchAsync(async (req, res) => {
  const customers = await customerService.getCustomerAll();
  res.status(httpStatus.OK).json(
    response({
      message: "Customer List",
      status: "OK",
      statusCode: httpStatus.OK,
      data: customers,
    }),
  );
});
// get customer :id
const getCustomerById = catchAsync(async (req, res) => {
  const customer = await customerService.getCustomerById(req.params.id);

  res.status(httpStatus.OK).json(
    response({
      message: "Customer Details",
      status: "OK",
      statusCode: httpStatus.OK,
      data: customer,
    }),
  );
});

//delete customer :id
const deleteCustomerById = catchAsync(async (req, res) => {
  await customerService.deleteCustomerById(req.params.id);
  res.status(httpStatus.OK).json(
    response({
      message: "Customer Deleted",
      status: "OK",
      statusCode: httpStatus.OK,
    }),
  );
});

//update customer :id
const updateCustomerById = catchAsync(async (req, res) => {
  const customer = await customerService.updateCustomerById(
    req.params.id,
    req.body,
  );
  res.status(httpStatus.OK).json(
    response({
      message: "Customer Updated",
      status: "OK",
      statusCode: httpStatus.OK,
      data: customer,
    }),
  );
});

//get dashboard stats
const getDashboardStats = catchAsync(async (req, res) => {
  const stats = await customerService.getDashboardStats();
  res.status(httpStatus.OK).json(
    response({
      message: "Dashboard Stats",
      status: "OK",
      statusCode: httpStatus.OK,
      data: stats,
    }),
  );
});

const sendReminderEmail = catchAsync(async (req, res) => {
  const customer = await customerService.getCustomerById(req.params.id);
  if (!customer.email) {
    throw new ApiError(httpStatus.BAD_REQUEST, "This customer has no email address");
  }

  const expiryDate = customer.expiresAt
    ? new Date(customer.expiresAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Not available";
  const now = new Date();
  const expiry = customer.expiresAt ? new Date(customer.expiresAt) : null;
  const status = !expiry
    ? "No expiry date"
    : expiry < now
      ? "Expired"
      : "Expiring soon";
  const html = emailService.buildReminderEmailTemplate({
    customerName: customer.fullName,
    message: req.body.message,
    expiryDate,
    status,
  });

  await emailService.sendEmail(customer.email, "Subscription reminder — Niger Today TV", html);
  res.status(httpStatus.OK).json(
    response({
      message: "Email Sent",
      status: "OK",
      statusCode: httpStatus.OK,
      data: {},
    }),
  );
});

module.exports = {
  createCustomer,
  getCustomerAll,
  getCustomerById,
  updateCustomerById,
  getDashboardStats,
  deleteCustomerById,
  sendReminderEmail,
};
