const mongoose = require("mongoose");
const config = require("./config");
const logger = require("./logger");

let connectionPromise;

const connectToDatabase = () => {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose.connection);
  }

  if (!connectionPromise || mongoose.connection.readyState === 0) {
    connectionPromise = mongoose
      .connect(config.mongoose.url, config.mongoose.options)
      .then(() => {
        logger.info("Connected to MongoDB");
        return mongoose.connection;
      })
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }

  return connectionPromise;
};

mongoose.connection.on("disconnected", () => {
  connectionPromise = undefined;
});

module.exports = connectToDatabase;
