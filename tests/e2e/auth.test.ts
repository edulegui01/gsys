import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { INestApplication } from "@nestjs/common";
import * as request from "supertest";

import { createTestApp, cleanupDatabase, closeTestApp } from "@/tests/utils/test-helpers";

describe("Auth E2E", () => {
  let app: INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    app = await createTestApp();
    await cleanupDatabase(app);
  });

  afterAll(async () => {
    await cleanupDatabase(app);
    await closeTestApp(app);
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user", async () => {
      const response = await request(app.getHttpServer())
        .post("/api/auth/register")
        .send({
          email: "test@example.com",
          password: "Test123!",
          firstName: "Test",
          lastName: "User",
        })
        .expect(201);

      expect(response.body).toHaveProperty("accessToken");
      expect(response.body).toHaveProperty("refreshToken");
      expect(response.body).toHaveProperty("user");
      expect(response.body.user.email).toBe("test@example.com");

      accessToken = response.body.accessToken;
    });

    it("should return 409 if user already exists", async () => {
      await request(app.getHttpServer())
        .post("/api/auth/register")
        .send({
          email: "test@example.com",
          password: "Test123!",
          firstName: "Test",
          lastName: "User",
        })
        .expect(409);
    });

    it("should return 400 for invalid email", async () => {
      await request(app.getHttpServer())
        .post("/api/auth/register")
        .send({
          email: "invalid-email",
          password: "Test123!",
          firstName: "Test",
          lastName: "User",
        })
        .expect(400);
    });

    it("should return 400 for short password", async () => {
      await request(app.getHttpServer())
        .post("/api/auth/register")
        .send({
          email: "test2@example.com",
          password: "12345",
          firstName: "Test",
          lastName: "User",
        })
        .expect(400);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login with valid credentials", async () => {
      const response = await request(app.getHttpServer())
        .post("/api/auth/login")
        .send({
          email: "test@example.com",
          password: "Test123!",
        })
        .expect(200);

      expect(response.body).toHaveProperty("accessToken");
      expect(response.body).toHaveProperty("refreshToken");
    });

    it("should return 401 for invalid credentials", async () => {
      await request(app.getHttpServer())
        .post("/api/auth/login")
        .send({
          email: "test@example.com",
          password: "WrongPassword",
        })
        .expect(401);
    });

    it("should return 401 for non-existent user", async () => {
      await request(app.getHttpServer())
        .post("/api/auth/login")
        .send({
          email: "nonexistent@example.com",
          password: "Test123!",
        })
        .expect(401);
    });
  });

  describe("POST /api/auth/logout", () => {
    it("should logout authenticated user", async () => {
      await request(app.getHttpServer())
        .post("/api/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(204);
    });

    it("should return 401 without token", async () => {
      await request(app.getHttpServer()).post("/api/auth/logout").expect(401);
    });
  });

  describe("GET /api/health", () => {
    it("should return health status", async () => {
      const response = await request(app.getHttpServer())
        .get("/api/health")
        .expect(200);

      expect(response.body).toHaveProperty("status");
      expect(response.body).toHaveProperty("services");
      expect(response.body.services).toHaveProperty("database");
      expect(response.body.services).toHaveProperty("redis");
      expect(response.body.services).toHaveProperty("storage");
    });
  });
});
