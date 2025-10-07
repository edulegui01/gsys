<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="images/nestjs.png" alt="Nest Logo" width="512" /></a>
</p>

<h1 align="center"> NestJS Enterprise Service Template </h1>

<p align="center">
  Production-ready NestJS template with TypeORM, Redis, MinIO, JWT Auth, and complete enterprise stack
</p>

<p align="center">
  <strong>Enhanced by Jesus Baez</strong> | Based on <a href="https://github.com/AlbertHernandez/nestjs-service-template">Albert Hernandez's template</a>
</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README_ES.md">Español</a>
</p>

<p align="center">
  <a href="https://github.com/AlbertHernandez/nestjs-service-template/actions/workflows/node.yml?branch=main"><img src="https://github.com/AlbertHernandez/nestjs-service-template/actions/workflows/node.yml/badge.svg?branch=main" alt="nodejs"/></a>
  <a href="https://nodejs.org/docs/latest-v22.x/api/index.html"><img src="https://img.shields.io/badge/node-22.x-green.svg" alt="node"/></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/typescript-5.x-blue.svg" alt="typescript"/></a>
  <a href="https://pnpm.io/"><img src="https://img.shields.io/badge/pnpm-9.x-red.svg" alt="pnpm"/></a>
  <a href="https://fastify.dev/"><img src="https://img.shields.io/badge/Web_Framework-Fastify_⚡-black.svg" alt="fastify"/></a>
  <a href="https://swc.rs/"><img src="https://img.shields.io/badge/Compiler-SWC_-orange.svg" alt="swc"/></a>
  <a href="https://vitest.dev/"><img src="https://img.shields.io/badge/Test-Vitest_-yellow.svg" alt="swc"/></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Dockerized 🐳_-blue.svg" alt="docker"/></a>
</p>

## Motivation

This is an **enterprise-ready**, **production-grade** NestJS service template that goes beyond the basic CLI setup. While the original [NestJS Service Template by Albert Hernandez](https://github.com/AlbertHernandez/nestjs-service-template) provided an excellent foundation with Docker, SWC, Fastify, and best practices, this enhanced version extends it with a complete enterprise stack.

### What Makes This Different?

This template includes everything you need to build production applications:

- **Complete Authentication System** - JWT with refresh tokens, role-based access control
- **Database Ready** - TypeORM with migrations, seeders, and repository pattern
- **Distributed Systems** - Redis caching, BullMQ job queues, MinIO file storage
- **Production Monitoring** - Prometheus metrics, structured logging, health checks
- **Security First** - Helmet, CORS, rate limiting, CSRF protection, API keys
- **Developer Experience** - Swagger docs, test factories, E2E tests, ADRs

The goal is to provide a **batteries-included** template that lets you start building features immediately without spending weeks setting up infrastructure.

## Credits

This template is built upon the excellent work of:

- **[Albert Hernandez](https://github.com/AlbertHernandez)** - Original NestJS Service Template
- **Enhanced by [Jesus Baez](https://github.com/iamLayzo)** - Enterprise features and production-ready stack

Special thanks to Albert for creating the original template that provided the foundation for this enhanced version.

## What is including this template?

### Core Infrastructure

1. Fully dockerized service ready for development and production environments with the best practices for docker, trying to provide a performance and small image just with the code we really need in your environments.
2. Use [SWC](https://swc.rs/) for compiling and running the tests of the service. As commented in the own [NestJS docs](https://docs.nestjs.com/recipes/swc), this is approximately x20 times faster than default typescript compiler that is the one that comes by default in NestJS.
3. Use [Fastify](https://fastify.dev/) as Web Framework. By default, [NestJS is using Express](https://docs.nestjs.com/techniques/performance) because is the most widely-used framework for working with NodeJS, however, this does not imply is the one is going to give us the most performance. Also, NestJS is fully compatible with Fastify, so we are providing this integration by default. You can check [here](https://github.com/fastify/benchmarks#benchmarks) comparison between different web frameworks.
4. Use of [pnpm](https://pnpm.io/) as package manager, which is faster and more efficient than npm or yarn.
5. Usage of ESModules instead of CommonJS, which is the standard in JavaScript.
6. Custom path aliases, where you can define your own paths (you will be able to use imports like `@/shared/logger` instead of `../../../src/shared/logger`).

### Database & ORM

7. [TypeORM](https://typeorm.io/) integration with PostgreSQL including migrations, seeders, BaseEntity and BaseRepository pattern.
8. Database migration system with CLI commands for generating, running and reverting migrations.
9. Database seeders for initial data population.

### Authentication & Security

10. Complete JWT authentication system with access and refresh tokens, password hashing with bcrypt.
11. Role-based access control (RBAC) with custom decorators (@Roles, @Public, @CurrentUser).
12. Security headers with [Helmet](https://github.com/fastify/fastify-helmet).
13. CORS configuration ready for production.
14. Rate limiting to prevent abuse.
15. API Key authentication for B2B integrations.
16. CSRF protection.
17. Input validation and sanitization with class-validator.

### Caching & Storage

18. [Redis](https://redis.io/) integration for caching and session management.
19. [MinIO](https://min.io/) S3-compatible object storage for file uploads (free and self-hosted).
20. File upload service with presigned URLs support.

### Background Jobs & Tasks

21. [BullMQ](https://docs.bullmq.io/) for background job processing with Redis.
22. Scheduled tasks with cron support using @nestjs/schedule.

### Email & Notifications

23. Email service with [Nodemailer](https://nodemailer.com/) and [Handlebars](https://handlebarsjs.com/) templates.
24. [Mailhog](https://github.com/mailhog/MailHog) for email testing in development.

### API Documentation

25. [Swagger/OpenAPI](https://swagger.io/) automatic API documentation with decorators.
26. Enhanced health checks monitoring database, Redis, and MinIO with latency metrics.

### Observability & Monitoring

27. Structured logging with [Pino](https://getpino.io/) including request ID tracking.
28. [Prometheus](https://prometheus.io/) metrics endpoint for monitoring.
29. Request/Response interceptors with transformation and timeout support.

### Error Handling & Validation

30. Global exception handling with custom exceptions (NotFoundException, ValidationException, etc.).
31. Global validation pipes with class-validator and class-transformer.
32. Custom DTOs for all inputs and outputs.

### Testing

33. Testing with [Vitest](https://vitest.dev/) and [supertest](https://github.com/ladjs/supertest) for unit and e2e tests.
34. Test factories and builders for generating test data.
35. Mock repositories and utilities for testing.
36. Performance testing using [k6](https://grafana.com/oss/k6/).
37. Combine unit and e2e test coverage. In the services we may have both type of tests, unit and e2e tests, and usually we would like to see what is the combined test coverage, so we can see the full picture.
38. Separate tests over production code. By default, NestJS is combining in the same folder, the `src`, the unit tests and the code we are developing for production. This is something I personally don't like so here I am separating this and having a dedicated folder for the unit tests.

### Development Experience

39. Integration with [husky](https://typicode.github.io/husky/) to ensure we have good quality and conventions while we are developing like:

- Running the linter over the files that have been changed
- Use [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/) to ensure our commits have a convention.
- Run the tests automatically.
- Check our project does not have type errors with Typescript.
- Check typos to ensure we don't have grammar mistakes.

40. CI/CD using GitHub Actions, helping ensure a good quality of our code and providing useful insights about dependencies, security vulnerabilities and others.
41. Environment configuration with [Zod](https://zod.dev/) validation.
42. Domain-Driven Design (DDD) structure with domain/application/infrastructure layers.

### Kubernetes & Cloud Native

43. Complete Kubernetes manifests with Kustomize overlays (dev, staging, production).
44. Helm charts for easier deployment with environment-specific values.
45. Horizontal Pod Autoscaler (HPA) configuration for auto-scaling.
46. Rolling updates and health checks for zero-downtime deployments.
47. Ingress configuration with TLS/SSL support.

### Performance Testing

48. Comprehensive [k6](https://k6.io/) performance test suites:

- Authentication flow testing
- Load testing with multiple scenarios
- Stress testing to find breaking points
- Spike testing for traffic bursts

### Documentation

49. Architecture Decision Records (ADRs) documenting key technical decisions.
50. CONTRIBUTING.md guide for developers.
51. Complete Kubernetes deployment guide with troubleshooting.
52. Performance testing guide with optimization tips.

## Other templates

Are you thinking in start new projects in other frameworks or create a super fancy library? If you like this template there are others base on this you can check:

- [Template for new Typescript Libraries](https://github.com/AlbertHernandez/typescript-library-template)
- [Template for new Typescript Express Services](https://github.com/AlbertHernandez/express-typescript-service-template)
- [Template for new GitHub Actions based on NodeJS](https://github.com/AlbertHernandez/github-action-nodejs-template)

## Developing

First, we will need to create our .env file, we can create a copy from the example one:

```bash
cp .env.example .env
```

Now, we will need to install `pnpm` globally, you can do it running:

```bash
npm install -g pnpm@9.14.2
```

The project is fully dockerized 🐳, if we want to start the app in **development mode**, we just need to run:

```bash
docker-compose up -d my-service-dev
```

This development mode will work with **hot-reload** and expose a **debug port**, port `9229`, so later we can connect to it from our editor.

Now, you should be able to start debugging configuring using your IDE. For example, if you are using vscode, you can create a `.vscode/launch.json` file with the following configuration:

```json
{
  "version": "0.1.0",
  "configurations": [
    {
      "type": "node",
      "request": "attach",
      "name": "Attach to docker",
      "restart": true,
      "port": 9229,
      "remoteRoot": "/app"
    }
  ]
}
```

Also, if you want to run the **production mode**, you can run:

```bash
docker-compose up -d my-service-production
```

The service provides several important endpoints:

**Health Check** (monitors DB, Redis, MinIO):

```bash
curl --request GET \
  --url http://localhost:3000/api/health
```

**Swagger API Documentation**:

```bash
# Open in browser
http://localhost:3000/api/docs
```

**Prometheus Metrics**:

```bash
curl --request GET \
  --url http://localhost:3000/api/metrics
```

**Authentication endpoints** (register, login, refresh token, logout) are available at `/api/auth/*`

### Docker Services

The docker-compose setup includes:

- **PostgreSQL 16** - Main database (port 5432)
- **Redis 7** - Caching and job queues (port 6379)
- **MinIO** - S3-compatible file storage (port 9000, console 9001)
- **Mailhog** - Email testing (SMTP 1025, web UI 8025)

**Access MinIO Console**: http://localhost:9001 (user: `minioadmin`, pass: `minioadmin`)
**Access Mailhog UI**: http://localhost:8025

If you want to stop developing, you can stop the service running:

```bash
docker-compose down
```

## Kubernetes Deployment

Deploy to Kubernetes using Kustomize or Helm:

### Option 1: Kustomize

```bash
# Development
kubectl apply -k k8s/overlays/development

# Staging
kubectl apply -k k8s/overlays/staging

# Production
kubectl apply -k k8s/overlays/production
```

### Option 2: Helm

```bash
# Development
helm install nestjs-app helm/nestjs-app -f helm/nestjs-app/values-dev.yaml

# Staging
helm install nestjs-app helm/nestjs-app -f helm/nestjs-app/values-staging.yaml

# Production
helm install nestjs-app helm/nestjs-app -f helm/nestjs-app/values-prod.yaml
```

See [Kubernetes Deployment Guide](docs/kubernetes/README.md) for complete instructions.

## Database

### Migrations

```bash
# Generate migration from entity changes
node --run migration:generate -- src/contexts/shared/database/migrations/MigrationName

# Create empty migration
node --run migration:create -- src/contexts/shared/database/migrations/MigrationName

# Run pending migrations
node --run migration:run

# Revert last migration
node --run migration:revert
```

### Seeders

```bash
# Run seeders (creates admin, moderator, and regular users)
node --run seed
```

## Building

```bash
node --run build
```

## Testing

The service provide different scripts for running the tests, to run all of them you can run:

```bash
node --run test
```

If you are interested just in the unit tests, you can run:

```bash
node --run test:unit
```

Or if you want e2e tests, you can execute:

```bash
node --run test:e2e
```

We also have performance testing with [k6](https://k6.io/), if you want to run it via docker, execute:

```bash
docker-compose up k6
```

Or if you want to run it from your machine, execute:

```bash
brew install k6
node --run test:performance
```

## Linting

To run the linter you can execute:

```bash
node --run lint
```

And for trying to fix lint issues automatically, you can run:

```bash
node --run lint:fix
```

## Author

**Jesus Baez**

- GitHub: [@iamLayzo](https://github.com/iamLayzo)
- Email: jesusbclock@gmail.com

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

Based on the original [NestJS Service Template](https://github.com/AlbertHernandez/nestjs-service-template) by Albert Hernandez.
