# 1. Use Fastify over Express

Date: 2024-01-01

## Status

Accepted

## Context

NestJS supports multiple HTTP adapters, with Express being the default. However, we need to choose the best web framework for our production service considering:

- Performance requirements
- Community support
- Compatibility with NestJS
- Developer experience

## Decision

Use Fastify as the HTTP adapter instead of Express.

## Consequences

### Positive

- **Performance**: Fastify is significantly faster than Express (~20% faster in benchmarks)
- **TypeScript Support**: Better TypeScript support out of the box
- **Schema Validation**: Built-in JSON schema validation
- **Plugin System**: Robust plugin ecosystem
- **Logging**: Integrated with Pino logger (high performance)
- **Full NestJS Compatibility**: NestJS provides first-class support

### Negative

- **Smaller Ecosystem**: Fewer middleware options compared to Express
- **Migration**: Need to use Fastify-specific plugins instead of Express middleware
- **Learning Curve**: Team needs to learn Fastify-specific patterns

### Neutral

- **Helmet Integration**: Requires using fastify-helmet instead of helmet
- **CORS**: Different API but same functionality

## Alternatives Considered

### Express

- Pros: Default option, larger ecosystem, more familiar
- Cons: Slower performance, less modern architecture
- **Rejected**: Performance is critical for our use case

### Koa

- Pros: Modern, lightweight, middleware composition
- Cons: Less mature NestJS integration, smaller ecosystem
- **Rejected**: Fastify provides better NestJS integration

## Related Decisions

- ADR-002: Use Pino for Logging (complements Fastify)
