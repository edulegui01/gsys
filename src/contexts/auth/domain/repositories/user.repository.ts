import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { BaseRepository } from "@/shared/database/repositories/base.repository";

import { User } from "../entities/user.entity";

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(private dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.findOne({
      where: { email },
      select: ["id", "email", "password", "firstName", "lastName", "role", "isActive"],
    });
  }

  async findByEmailWithRefreshToken(email: string): Promise<User | null> {
    return this.findOne({
      where: { email },
      select: ["id", "email", "password", "firstName", "lastName", "role", "isActive", "refreshToken"],
    });
  }

  async updateRefreshToken(userId: string, refreshToken: string | null): Promise<void> {
    await this.update(userId, { refreshToken } as never);
  }
}
