import { DataSource } from "typeorm";
import * as bcrypt from "bcrypt";

import { User, UserRole } from "@/contexts/auth/domain/entities/user.entity";

export async function seedUsers(dataSource: DataSource): Promise<void> {
  const userRepository = dataSource.getRepository(User);

  // Check if users already exist
  const existingUsers = await userRepository.count();
  if (existingUsers > 0) {
    console.log("Users already seeded, skipping...");
    return;
  }

  const users = [
    {
      email: "admin@example.com",
      password: await bcrypt.hash("Admin123!", 10),
      firstName: "Admin",
      lastName: "User",
      role: UserRole.ADMIN,
      isActive: true,
    },
    {
      email: "moderator@example.com",
      password: await bcrypt.hash("Moderator123!", 10),
      firstName: "Moderator",
      lastName: "User",
      role: UserRole.MODERATOR,
      isActive: true,
    },
    {
      email: "user@example.com",
      password: await bcrypt.hash("User123!", 10),
      firstName: "Regular",
      lastName: "User",
      role: UserRole.USER,
      isActive: true,
    },
  ];

  await userRepository.save(users);

  console.log(`✅ Seeded ${users.length} users`);
}
