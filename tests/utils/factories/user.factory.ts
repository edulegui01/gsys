import { faker } from "@faker-js/faker";

import { User, UserRole } from "@/contexts/auth/domain/entities/user.entity";

export class UserFactory {
  static create(overrides?: Partial<User>): User {
    const user = new User();
    user.id = faker.string.uuid();
    user.email = faker.internet.email();
    user.password = faker.internet.password({ length: 12 });
    user.firstName = faker.person.firstName();
    user.lastName = faker.person.lastName();
    user.role = UserRole.USER;
    user.isActive = true;
    user.createdAt = faker.date.past();
    user.updatedAt = faker.date.recent();
    user.deletedAt = null;

    return Object.assign(user, overrides);
  }

  static createMany(count: number, overrides?: Partial<User>): User[] {
    return Array.from({ length: count }, () => this.create(overrides));
  }

  static createAdmin(overrides?: Partial<User>): User {
    return this.create({ role: UserRole.ADMIN, ...overrides });
  }

  static createModerator(overrides?: Partial<User>): User {
    return this.create({ role: UserRole.MODERATOR, ...overrides });
  }

  static createInactive(overrides?: Partial<User>): User {
    return this.create({ isActive: false, ...overrides });
  }
}

export class UserBuilder {
  private user: Partial<User> = {};

  withEmail(email: string): this {
    this.user.email = email;
    return this;
  }

  withRole(role: UserRole): this {
    this.user.role = role;
    return this;
  }

  asAdmin(): this {
    this.user.role = UserRole.ADMIN;
    return this;
  }

  asModerator(): this {
    this.user.role = UserRole.MODERATOR;
    return this;
  }

  inactive(): this {
    this.user.isActive = false;
    return this;
  }

  withPassword(password: string): this {
    this.user.password = password;
    return this;
  }

  build(): User {
    return UserFactory.create(this.user);
  }

  buildMany(count: number): User[] {
    return Array.from({ length: count }, () => this.build());
  }
}
