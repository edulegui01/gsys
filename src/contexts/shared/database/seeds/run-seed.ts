import { DataSource } from "typeorm";

import dataSource from "../data-source";
import { seedUsers } from "./user.seeder";

async function runSeeders() {
  console.log("🌱 Starting database seeding...\n");

  try {
    await dataSource.initialize();
    console.log("✅ Data Source initialized\n");

    await seedUsers(dataSource);

    console.log("\n✅ All seeds completed successfully!");
  } catch (error) {
    console.error("❌ Error during seeding:", error);
    throw error;
  } finally {
    await dataSource.destroy();
  }
}

runSeeders()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
