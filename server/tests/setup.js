const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { Bug } = require("../src/models/Bug");

let mongoServer;

async function connectTestDatabase() {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Bug.init();
}

async function clearTestDatabase() {
  await Bug.deleteMany({});
}

async function disconnectTestDatabase() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = undefined;
  }
}

module.exports = {
  clearTestDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
};
