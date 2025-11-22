require('dotenv').config({ path: '.env.test' });
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "testsecret123";


const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../server");
const { connectDB, disconnectDB } = require("../config/db");

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  await connectDB("mongodb://127.0.0.1:27017/test-db");
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

afterAll(async () => {
  await disconnectDB();
});


// ------------------------------
//           PRODUCT TESTS
// ------------------------------

describe("Products API endpoints tests", () => {
    test("Get all products", async () => {
        const res = await request(app)
        .get('/api/auth/products')

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    if (res.body.length > 0) {
      expect(res.body[0]).toHaveProperty("name");
      expect(res.body[0]).toHaveProperty("price");
      expect(res.body[0]).toHaveProperty("_id");
    }
    
    })
})