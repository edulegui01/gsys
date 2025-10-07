# 2. Use TypeORM over Prisma

Date: 2024-01-01

## Status

Accepted

## Context

Need to choose an ORM for PostgreSQL database access. Main requirements:

- Type safety
- Migration support
- Active Record or Data Mapper pattern
- Good NestJS integration
- Production-ready

## Decision

Use TypeORM with Data Mapper pattern.

## Consequences

### Positive

- **Native NestJS Support**: Official @nestjs/typeorm package
- **Decorator-based**: Aligns well with NestJS philosophy
- **Flexible Patterns**: Supports both Active Record and Data Mapper
- **Migration System**: Robust migration CLI
- **Database Agnostic**: Easy to switch databases if needed
- **Repository Pattern**: Built-in repository support

### Negative

- **Type Safety**: Less type-safe than Prisma in some scenarios
- **Query Builder**: More verbose than Prisma's query API
- **Performance**: Slightly slower than Prisma in some cases

### Neutral

- **Learning Curve**: Similar to other ORMs
- **Documentation**: Good but not as polished as Prisma

## Alternatives Considered

### Prisma

- Pros: Excellent type safety, modern DX, auto-generated types
- Cons: Less NestJS ecosystem support, Active Record not supported
- **Rejected**: TypeORM has better NestJS integration and more flexibility

### Sequelize

- Pros: Mature, large ecosystem
- Cons: Older architecture, less TypeScript-friendly
- **Rejected**: TypeORM is more modern and type-safe

## Related Decisions

- ADR-003: Use Repository Pattern (enabled by TypeORM)
