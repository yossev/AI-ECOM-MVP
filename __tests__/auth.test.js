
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
//           TESTS
// ------------------------------

describe("Auth API Tests", () => {

  test("Register a user", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "John",
        email: "john@example.com",
        password: "123456",
        location: "testlocation"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.msg).toBe("User registered");
    expect(res.body.user.email).toBe("john@example.com");
  });


  test("Login a user", async () => {
    // Create a user first
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "John",
        email: "john@example.com",
        password: "123456",
        location: "testlocation"
      });

    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });


  test("Access protected route with token", async () => {
    // Register
    const register = await request(app)
      .post("/api/auth/register")
      .send({
        name: "John",
        email: "john@example.com",
        password: "123456",
        location: "testlocation"
      });

    // Login
    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
        password: "123456"
      });

    const token = login.body.token;

    // Access protected route
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", token);

    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe("john@example.com");
  });

});


// ------------------------------
//           ADMIN TESTS
// ------------------------------

describe("Admin Only Routes Tests", () => {
  test("Only admins can access Users list", async() => {
    // Create a user
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "John",
        email: "john@example.com",
        password: "123456",
        location: "testlocation"
      });
    // Login that user
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
        password: "123456"
      });
    // Try accessing the User list
  const token = loginRes.body.token;
  const res = await request(app)
      .get("/api/auth/admin/users")
      .set("Authorization", token);   // <-- IMPORTANT

    expect(res.statusCode).toBe(403);
  })
})