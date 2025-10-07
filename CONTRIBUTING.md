# Contributing Guide

Thank you for your interest in contributing to this NestJS Service Template!

## Getting Started

### Prerequisites

- Node.js 22.x or higher
- pnpm 9.x
- Docker and Docker Compose
- Git

### Setup

1. Fork the repository
2. Clone your fork:

   ```bash
   git clone https://github.com/YOUR_USERNAME/nestjs-service-template.git
   cd nestjs-service-template
   ```

3. Install dependencies:

   ```bash
   pnpm install
   ```

4. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

5. Start development environment:
   ```bash
   docker-compose up -d
   ```

## Development Workflow

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

### 2. Make Changes

Follow these guidelines:

#### Code Style

- Use TypeScript strict mode
- Follow existing code patterns
- Use path aliases (@/shared, @/contexts, etc.)
- Add JSDoc comments for public APIs
- Keep functions small and focused

#### Naming Conventions

- **Files**: kebab-case (user.service.ts)
- **Classes**: PascalCase (UserService)
- **Interfaces**: PascalCase with 'I' prefix optional
- **Functions/Methods**: camelCase (getUserById)
- **Constants**: UPPER_SNAKE_CASE (MAX_RETRIES)

#### Architecture

- Follow DDD structure (domain/application/infrastructure)
- Keep business logic in services
- Use DTOs for all inputs/outputs
- Extend BaseEntity for entities
- Extend BaseRepository for repositories

### 3. Testing

Write tests for new features:

```bash
# Unit tests
pnpm test:unit

# E2E tests
pnpm test:e2e

# All tests with coverage
pnpm test
```

**Testing Guidelines:**

- Write unit tests for services and utilities
- Write E2E tests for API endpoints
- Use factories for test data
- Mock external dependencies
- Aim for >80% coverage

### 4. Commit Your Changes

We use [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git add .
git commit -m "feat: add user profile endpoint"
```

**Commit Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `perf`: Performance improvements

### 5. Run Pre-commit Checks

The project uses Husky hooks that automatically run:

- ESLint
- TypeScript type checking
- Related tests
- Typo checking

Ensure all checks pass before pushing.

### 6. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Pull Request Guidelines

### PR Title

Follow conventional commits format:

```
feat: add user authentication
fix: resolve database connection issue
docs: update API documentation
```

### PR Description

Include:

1. **What**: What changes were made
2. **Why**: Why these changes were necessary
3. **How**: How the changes work
4. **Testing**: How you tested the changes
5. **Screenshots**: If UI changes (not applicable for this template)

### PR Checklist

- [ ] Code follows project style guidelines
- [ ] Tests added/updated and passing
- [ ] Documentation updated if needed
- [ ] No console.logs or debugging code
- [ ] Environment variables added to .env.example if needed
- [ ] Migration created if database changes
- [ ] ADR created if architectural decision

## Code Review Process

1. **Automated Checks**: GitHub Actions will run tests and linting
2. **Peer Review**: At least one approval required
3. **Changes Requested**: Address all review comments
4. **Approval**: Once approved, maintainers will merge

## Adding New Features

### Adding a New Entity

1. Create entity in `src/contexts/{context}/domain/entities/`
2. Create repository in `src/contexts/{context}/domain/repositories/`
3. Create migration:
   ```bash
   pnpm migration:generate -- src/contexts/shared/database/migrations/AddEntity
   ```
4. Create DTOs in `src/contexts/{context}/application/dtos/`
5. Create service in `src/contexts/{context}/application/services/`
6. Create controller in `src/contexts/{context}/infrastructure/controllers/`
7. Add to module
8. Write tests

### Adding a New Module

1. Create module structure:
   ```
   src/contexts/{context}/
   ├── domain/
   │   ├── entities/
   │   └── repositories/
   ├── application/
   │   ├── dtos/
   │   └── services/
   └── infrastructure/
       └── controllers/
   ```
2. Create {context}.module.ts
3. Import in app.module.ts
4. Write tests

### Adding Environment Variables

1. Add to `.env.example` with description
2. Add to `src/contexts/shared/config/env.validation.ts` (Zod schema)
3. Add to `src/contexts/shared/config/configuration.ts` if needed

## Architectural Decisions

For significant architectural changes, create an ADR:

```bash
cp docs/adr/template.md docs/adr/XXX-your-decision.md
```

Fill in all sections and include in your PR.

## Common Tasks

### Running Migrations

```bash
# Generate migration from entities
pnpm migration:generate -- src/contexts/shared/database/migrations/MigrationName

# Run migrations
pnpm migration:run

# Revert last migration
pnpm migration:revert
```

### Running Seeders

```bash
pnpm seed
```

### Debugging

1. Start dev environment:

   ```bash
   docker-compose up -d my-service-dev
   ```

2. Attach debugger to port 9229

3. VSCode config:
   ```json
   {
     "type": "node",
     "request": "attach",
     "name": "Attach to Docker",
     "port": 9229,
     "remoteRoot": "/app"
   }
   ```

## Questions or Issues?

- Open an issue for bugs or feature requests
- Start a discussion for questions

## Credits

This template is maintained by Jesus Baez and based on the original work by Albert Hernandez.

See [AUTHORS.md](AUTHORS.md) for the full list of contributors.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

This project is based on the [NestJS Service Template](https://github.com/AlbertHernandez/nestjs-service-template) by Albert Hernandez.
