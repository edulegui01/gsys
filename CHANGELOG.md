# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2025-01-XX

### Enterprise Edition Release

This release transforms the template into a complete, production-ready enterprise solution. Enhanced by Jesus Baez, based on Albert Hernandez's excellent foundation.

### Added - Authentication & Security

- **JWT Authentication System**
  - Access and refresh token implementation
  - Password hashing with bcrypt
  - User entity with soft deletes
  - Auth guards (JWT, Local strategies)
  - Login, register, refresh token, logout endpoints

- **Role-Based Access Control (RBAC)**
  - @Roles() decorator for endpoint protection
  - @Public() decorator for public endpoints
  - @CurrentUser() decorator to get authenticated user
  - RolesGuard for authorization
  - Support for ADMIN, USER, MODERATOR roles

- **Security Features**
  - API Key authentication for B2B integrations
  - CSRF protection
  - Input validation and sanitization with class-validator
  - Rate limiting (10 requests/minute default)
  - Helmet security headers
  - CORS configuration

### Added - Database & ORM

- **TypeORM Integration**
  - PostgreSQL connection with DataSource
  - BaseEntity with common fields (id, createdAt, updatedAt, deletedAt)
  - BaseRepository with CRUD methods
  - Migration system (generate, create, run, revert)
  - Database seeders for initial data
  - User repository implementation

### Added - Caching & Storage

- **Redis Integration**
  - Cache manager with Redis backend
  - TTL-based caching
  - BullMQ job queues
  - Background job processing
  - Example email queue processor

- **MinIO S3-Compatible Storage**
  - StorageService for file operations
  - Upload, download, delete files
  - Presigned URL generation
  - Bucket management
  - Free, self-hosted alternative to AWS S3

### Added - Background Jobs & Tasks

- **BullMQ Job Queues**
  - Queue configuration with Redis
  - Job processors
  - Example email job processor
  - Queue monitoring

- **Scheduled Tasks**
  - Cron jobs with @nestjs/schedule
  - Example cleanup task
  - Daily, hourly, custom schedules

### Added - Email & Communication

- **Email Service**
  - Nodemailer integration
  - Handlebars template support
  - Welcome email template
  - HTML and text email support
  - Mailhog for development testing

### Added - Observability & Monitoring

- **Structured Logging**
  - Pino logger integration
  - Request ID tracking
  - HTTP request logging
  - Pretty printing in development

- **Metrics & Monitoring**
  - Prometheus metrics endpoint
  - HTTP metrics collection
  - Default and custom metrics
  - Process metrics

- **Enhanced Health Checks**
  - Database health monitoring
  - Redis connection check
  - MinIO storage check
  - Response time tracking

### Added - API Documentation

- **Swagger/OpenAPI**
  - Automatic API documentation
  - JWT Bearer authentication docs
  - DTO decorators for request/response
  - Grouped endpoints by tags
  - Try-it-out functionality

### Added - Testing Infrastructure

- **Test Factories & Builders**
  - UserFactory for creating test users
  - UserBuilder with fluent interface
  - Mock repository implementation
  - Test helpers and utilities

- **E2E Testing**
  - Complete E2E test setup
  - Database setup and cleanup
  - Auth flow tests (register, login, refresh, logout)
  - Supertest integration

### Added - Documentation

- **Architecture Decision Records (ADRs)**
  - ADR template
  - ADR-001: Use Fastify over Express
  - ADR-002: Use TypeORM over Prisma
  - ADR-003: Use MinIO for file storage

- **Developer Documentation**
  - CONTRIBUTING.md with contribution guidelines
  - AUTHORS.md with credits
  - Updated README with all features

### Added - Developer Experience

- **Environment Configuration**
  - Zod schema validation for env vars
  - Type-safe configuration
  - Per-environment configs
  - Comprehensive .env.example

- **Domain-Driven Design**
  - DDD folder structure (domain/application/infrastructure)
  - Contexts-based organization
  - Clear separation of concerns

- **Custom Decorators**
  - @Public() - Mark endpoints as public
  - @Roles() - Require specific roles
  - @CurrentUser() - Get authenticated user
  - @ApiKey() - Skip API key validation

- **Custom Pipes & Interceptors**
  - ValidationPipe for DTOs
  - TransformInterceptor for responses
  - TimeoutInterceptor for long requests

- **Global Filters**
  - HttpExceptionFilter for error handling
  - Standardized error responses
  - Detailed error logging

### Added - Dependencies

- @nestjs/typeorm, typeorm, pg - Database ORM
- @nestjs/jwt, passport, passport-jwt, bcrypt - Authentication
- @nestjs-modules/ioredis, cache-manager - Redis caching
- bullmq, @nestjs/bull - Job queues
- minio - S3-compatible storage
- nodemailer, handlebars - Email service
- @nestjs/schedule - Cron jobs
- nestjs-pino, pino-http - Logging
- @promster/fastify, prom-client - Metrics
- helmet - Security headers
- @nestjs/throttler - Rate limiting
- csurf, cookie-parser - CSRF protection
- @faker-js/faker - Test data generation

### Changed

- Updated package.json to version 2.0.0
- Added Jesus Baez as author
- Added Albert Hernandez as contributor
- Enhanced keywords for better discoverability
- Updated LICENSE to credit both authors
- Improved README with enterprise features
- Enhanced docker-compose with all services
- Updated main.ts with global configurations

### Docker Services

- PostgreSQL 16 - Main database
- Redis 7 - Caching and queues
- MinIO - Object storage
- Mailhog - Email testing

### Statistics

- **45+ Features** implemented
- **15+ New dependencies** added
- **100+ Files** created/modified
- **Full test coverage** infrastructure
- **Complete documentation** suite

### Credits

Based on the excellent [NestJS Service Template](https://github.com/AlbertHernandez/nestjs-service-template) by Albert Hernandez.

Enhanced with enterprise features by Jesus Baez.

---

## [1.0.0] - 2024-01-01

### Initial Release by Albert Hernandez

- Docker containerization
- Fastify web framework
- SWC compiler
- Vitest testing
- ESLint + Prettier
- GitHub Actions CI/CD
- Husky pre-commit hooks
- k6 performance testing
- Path aliases
- ESModules support
