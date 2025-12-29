import { access, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import type { CustomerSchema } from "../../modules/customers/infrastructure/customer.mapper.ts";
import type { OrderSchema } from "../../modules/orders/infrastructure/order.mapper.ts";
import type { ProductSchema } from "../../modules/products/infrastructure/product.mapper.ts";

export interface DatabaseSchema {
  products: ProductSchema[];
  customers: CustomerSchema[];
  orders: OrderSchema[];
}

const defaultData: DatabaseSchema = {
  products: [],
  customers: [],
  orders: [],
};

async function ensureDirectoryExists(dirPath: string): Promise<void> {
  try {
    await access(dirPath);
  } catch {
    await mkdir(dirPath, { recursive: true });
  }
}

export async function initializeDatabase(dbPath: string): Promise<Low<DatabaseSchema>> {
  const dir = dirname(dbPath);
  await ensureDirectoryExists(dir);

  const adapter = new JSONFile<DatabaseSchema>(dbPath);
  const db = new Low<DatabaseSchema>(adapter, defaultData);

  await db.read();

  if (!db.data.products) {
    db.data = defaultData;
    await db.write();
  }

  return db;
}

export async function seedCustomers(db: Low<DatabaseSchema>): Promise<void> {
  await db.read();

  if (db.data.customers.length === 0) {
    db.data.customers = [
      { id: "11111111-1111-1111-1111-111111111111", name: "John Doe (US)", location: "US" },
      { id: "22222222-2222-2222-2222-222222222222", name: "Hans Mueller (EU)", location: "EU" },
      { id: "33333333-3333-3333-3333-333333333333", name: "Yuki Tanaka (Asia)", location: "ASIA" },
    ];
    await db.write();
  }
}
