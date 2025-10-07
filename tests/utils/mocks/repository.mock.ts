import { DeepPartial, FindOptionsWhere } from "typeorm";

export class MockRepository<T> {
  private entities: T[] = [];

  async find(): Promise<T[]> {
    return this.entities;
  }

  async findOne(options: { where: FindOptionsWhere<T> }): Promise<T | null> {
    const entity = this.entities.find((e) => {
      return Object.entries(options.where).every(
        ([key, value]) => e[key as keyof T] === value,
      );
    });
    return entity || null;
  }

  async findOneBy(where: FindOptionsWhere<T>): Promise<T | null> {
    return this.findOne({ where });
  }

  async save(entity: T | DeepPartial<T>): Promise<T> {
    const existing = this.entities.find(
      (e) => e["id" as keyof T] === entity["id" as keyof T],
    );

    if (existing) {
      Object.assign(existing, entity);
      return existing;
    }

    const newEntity = entity as T;
    this.entities.push(newEntity);
    return newEntity;
  }

  async create(data: DeepPartial<T>): T {
    return data as T;
  }

  async update(
    criteria: string | FindOptionsWhere<T>,
    data: DeepPartial<T>,
  ): Promise<void> {
    const entity =
      typeof criteria === "string"
        ? this.entities.find((e) => e["id" as keyof T] === criteria)
        : this.entities.find((e) => {
            return Object.entries(criteria).every(
              ([key, value]) => e[key as keyof T] === value,
            );
          });

    if (entity) {
      Object.assign(entity, data);
    }
  }

  async delete(criteria: string | FindOptionsWhere<T>): Promise<void> {
    if (typeof criteria === "string") {
      this.entities = this.entities.filter(
        (e) => e["id" as keyof T] !== criteria,
      );
    } else {
      this.entities = this.entities.filter((e) => {
        return !Object.entries(criteria).every(
          ([key, value]) => e[key as keyof T] === value,
        );
      });
    }
  }

  async softDelete(id: string): Promise<void> {
    const entity = this.entities.find((e) => e["id" as keyof T] === id);
    if (entity) {
      entity["deletedAt" as keyof T] = new Date() as T[keyof T];
    }
  }

  // Utility methods for testing
  setEntities(entities: T[]): void {
    this.entities = entities;
  }

  clear(): void {
    this.entities = [];
  }

  getAll(): T[] {
    return this.entities;
  }
}
