import { Repository, FindOptionsWhere, DeepPartial, ObjectLiteral } from "typeorm";

import { NotFoundException } from "@/shared/exceptions";

export abstract class BaseRepository<T extends ObjectLiteral> extends Repository<T> {
  async findByIdOrFail(id: string): Promise<T> {
    const entity = await this.findOneBy({ id } as unknown as FindOptionsWhere<T>);
    if (!entity) {
      throw new NotFoundException(this.metadata.name, id);
    }
    return entity;
  }

  async createEntity(data: DeepPartial<T>): Promise<T> {
    const entity = this.create(data);
    return this.save(entity);
  }

  async updateEntity(id: string, data: DeepPartial<T>): Promise<T> {
    await this.findByIdOrFail(id);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await this.update(id, data as any);
    return this.findByIdOrFail(id);
  }

  async softDeleteEntity(id: string): Promise<void> {
    await this.findByIdOrFail(id);
    await this.softDelete(id);
  }

  async hardDeleteEntity(id: string): Promise<void> {
    await this.findByIdOrFail(id);
    await this.delete(id);
  }
}
