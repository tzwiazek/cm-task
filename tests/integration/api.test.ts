import type { Express } from "express";
import { Low, Memory } from "lowdb";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/infrastructure/http/app.js";
import type { DatabaseSchema } from "../../src/infrastructure/persistence/database.js";

describe("Inventory Management API", () => {
  let app: Express;
  let db: Low<DatabaseSchema>;

  beforeAll(async () => {
    const adapter = new Memory<DatabaseSchema>();
    db = new Low<DatabaseSchema>(adapter, { products: [], customers: [], orders: [] });
    await db.write();
    app = createApp(db);
  });

  beforeEach(async () => {
    db.data = {
      products: [],
      customers: [
        { id: "11111111-1111-1111-1111-111111111111", name: "US Customer", location: "US" },
        { id: "22222222-2222-2222-2222-222222222222", name: "EU Customer", location: "EU" },
        { id: "33333333-3333-3333-3333-333333333333", name: "Asia Customer", location: "ASIA" },
      ],
      orders: [],
    };
    await db.write();
  });

  describe("Health Check", () => {
    it("confirms API is running", async () => {
      const response = await request(app).get("/health");

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("ok");
    });
  });

  describe("Product Catalog", () => {
    describe("listing products", () => {
      it("returns empty catalog when no products exist", async () => {
        const response = await request(app).get("/products");

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
      });

      it("returns all products in catalog", async () => {
        await request(app).post("/products").send({
          name: "Test Product",
          description: "Test Description",
          price: 99.99,
          stock: 10,
          category: "ELECTRONICS",
        });

        const response = await request(app).get("/products");

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].name).toBe("Test Product");
      });
    });

    describe("adding new product", () => {
      it("creates product with valid data", async () => {
        const response = await request(app).post("/products").send({
          name: "New Product",
          description: "New Description",
          price: 49.99,
          stock: 100,
          category: "CLOTHING",
        });

        expect(response.status).toBe(201);
        expect(response.body.name).toBe("New Product");
        expect(response.body.price).toBe(49.99);
        expect(response.body.stock).toBe(100);
        expect(response.body.id).toBeDefined();
      });

      it("rejects product with missing required fields", async () => {
        const response = await request(app).post("/products").send({
          name: "Incomplete",
        });

        expect(response.status).toBe(400);
      });

      it("rejects product with negative price", async () => {
        const response = await request(app).post("/products").send({
          name: "Bad Product",
          description: "Bad",
          price: -10,
          stock: 10,
          category: "OTHER",
        });

        expect(response.status).toBe(400);
      });

      it("rejects product name exceeding 50 characters", async () => {
        const response = await request(app)
          .post("/products")
          .send({
            name: "a".repeat(51),
            description: "Valid",
            price: 10,
            stock: 10,
            category: "OTHER",
          });

        expect(response.status).toBe(400);
      });

      it("rejects invalid product category", async () => {
        const response = await request(app).post("/products").send({
          name: "Product",
          description: "Desc",
          price: 10,
          stock: 10,
          category: "INVALID",
        });

        expect(response.status).toBe(400);
      });
    });

    describe("restocking product", () => {
      let productId: string;

      beforeEach(async () => {
        const response = await request(app).post("/products").send({
          name: "Stock Product",
          description: "For restock test",
          price: 10,
          stock: 5,
          category: "OTHER",
        });
        productId = response.body.id;
      });

      it("increases stock by specified amount", async () => {
        const response = await request(app)
          .post(`/products/${productId}/restock`)
          .send({ amount: 10 });

        expect(response.status).toBe(200);
        expect(response.body.stock).toBe(15);
      });

      it("returns 404 for non-existent product", async () => {
        const response = await request(app)
          .post("/products/99999999-9999-9999-9999-999999999999/restock")
          .send({ amount: 10 });

        expect(response.status).toBe(404);
      });

      it("rejects negative restock amount", async () => {
        const response = await request(app)
          .post(`/products/${productId}/restock`)
          .send({ amount: -5 });

        expect(response.status).toBe(400);
      });
    });

    describe("selling product", () => {
      let productId: string;

      beforeEach(async () => {
        const response = await request(app).post("/products").send({
          name: "Sellable Product",
          description: "For sell test",
          price: 10,
          stock: 10,
          category: "OTHER",
        });
        productId = response.body.id;
      });

      it("decreases stock by sold amount", async () => {
        const response = await request(app).post(`/products/${productId}/sell`).send({ amount: 3 });

        expect(response.status).toBe(200);
        expect(response.body.stock).toBe(7);
      });

      it("rejects sale when insufficient stock", async () => {
        const response = await request(app)
          .post(`/products/${productId}/sell`)
          .send({ amount: 15 });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain("Insufficient stock");
      });
    });
  });

  describe("Order Processing", () => {
    let productId: string;
    const usCustomerId = "11111111-1111-1111-1111-111111111111";

    beforeEach(async () => {
      const response = await request(app).post("/products").send({
        name: "Order Product",
        description: "For order test",
        price: 100,
        stock: 50,
        category: "ELECTRONICS",
      });
      productId = response.body.id;
    });

    describe("creating orders", () => {
      it("successfully creates order with valid data", async () => {
        const response = await request(app)
          .post("/orders")
          .send({
            customerId: usCustomerId,
            products: [{ productId, quantity: 2 }],
          });

        expect(response.status).toBe(201);
        expect(response.body.customerId).toBe(usCustomerId);
        expect(response.body.lines).toHaveLength(1);
        expect(response.body.totalQuantity).toBe(2);
      });

      it("calculates order subtotal correctly", async () => {
        const response = await request(app)
          .post("/orders")
          .send({
            customerId: usCustomerId,
            products: [{ productId, quantity: 2 }],
          });

        expect(response.body.subtotal).toBe(200);
      });

      it("reduces product stock after order is placed", async () => {
        await request(app)
          .post("/orders")
          .send({
            customerId: usCustomerId,
            products: [{ productId, quantity: 5 }],
          });

        const productResponse = await request(app).get("/products");
        expect(productResponse.body[0].stock).toBe(45);
      });

      it("rejects order when stock is insufficient", async () => {
        const response = await request(app)
          .post("/orders")
          .send({
            customerId: usCustomerId,
            products: [{ productId, quantity: 100 }],
          });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain("Insufficient stock");
      });

      it("rejects order for non-existent customer", async () => {
        const response = await request(app)
          .post("/orders")
          .send({
            customerId: "99999999-9999-9999-9999-999999999999",
            products: [{ productId, quantity: 1 }],
          });

        expect(response.status).toBe(404);
      });

      it("rejects order with non-existent product", async () => {
        const response = await request(app)
          .post("/orders")
          .send({
            customerId: usCustomerId,
            products: [{ productId: "99999999-9999-9999-9999-999999999999", quantity: 1 }],
          });

        expect(response.status).toBe(404);
      });

      it("rejects empty order", async () => {
        const response = await request(app).post("/orders").send({
          customerId: usCustomerId,
          products: [],
        });

        expect(response.status).toBe(400);
      });
    });

    describe("discount application", () => {
      it("applies 10% volume discount for 5+ units", async () => {
        const response = await request(app)
          .post("/orders")
          .send({
            customerId: usCustomerId,
            products: [{ productId, quantity: 5 }],
          });

        expect(response.body.subtotal).toBe(500);
        expect(response.body.total).toBe(450);
        expect(response.body.appliedDiscount.type).toBe("VOLUME_DISCOUNT");
      });

      it("adds 15% VAT for European customers", async () => {
        const response = await request(app)
          .post("/orders")
          .send({
            customerId: "22222222-2222-2222-2222-222222222222",
            products: [{ productId, quantity: 1 }],
          });

        expect(response.body.subtotal).toBe(100);
        expect(response.body.total).toBe(115);
        expect(response.body.appliedDiscount.type).toBe("LOCATION_EU_VAT");
      });

      it("applies 5% discount for Asian customers", async () => {
        const response = await request(app)
          .post("/orders")
          .send({
            customerId: "33333333-3333-3333-3333-333333333333",
            products: [{ productId, quantity: 1 }],
          });

        expect(response.body.subtotal).toBe(100);
        expect(response.body.total).toBe(95);
        expect(response.body.appliedDiscount.type).toBe("LOCATION_ASIA_DISCOUNT");
      });
    });
  });
});
