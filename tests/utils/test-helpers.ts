import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { DataSource } from "typeorm";

import { AppModule } from "@/app/app.module";

export async function createTestApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.init();
  return app;
}

export async function cleanupDatabase(app: INestApplication): Promise<void> {
  const dataSource = app.get(DataSource);

  const entities = dataSource.entityMetadatas;

  for (const entity of entities) {
    const repository = dataSource.getRepository(entity.name);
    await repository.query(
      `TRUNCATE TABLE "${entity.tableName}" RESTART IDENTITY CASCADE;`,
    );
  }
}

export async function closeTestApp(app: INestApplication): Promise<void> {
  await app.close();
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function expectToThrowAsync(
  fn: () => Promise<unknown>,
  expectedError?: new (...args: unknown[]) => Error,
): Promise<void> {
  return fn()
    .then(() => {
      throw new Error("Expected function to throw, but it did not");
    })
    .catch((error) => {
      if (expectedError && !(error instanceof expectedError)) {
        throw new Error(
          `Expected ${expectedError.name}, but got ${error.constructor.name}`,
        );
      }
    });
}
