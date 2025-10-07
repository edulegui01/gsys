# Authors and Contributors

## Lead Author

**Jesus Baez**

- GitHub: [@iamLayzo](https://github.com/iamLayzo)
- Email: jesusbclock@gmail.com
- Role: Enhanced the template with enterprise features and production-ready infrastructure

## Original Template

**Albert Hernandez**

- GitHub: [@AlbertHernandez](https://github.com/AlbertHernandez)
- Email: alberthernandezdev@gmail.com
- Repository: [nestjs-service-template](https://github.com/AlbertHernandez/nestjs-service-template)
- Role: Created the original NestJS service template with Docker, Fastify, SWC, and best practices

## Acknowledgments

This project is built upon Albert Hernandez's excellent NestJS Service Template. The original template provided:

- Docker containerization for development and production
- Fastify integration for improved performance
- SWC compiler for ~20x faster builds
- Vitest testing framework
- ESLint and Prettier configuration
- GitHub Actions CI/CD
- Husky pre-commit hooks
- Performance testing with k6

The enhanced version by Jesus Baez adds:

- Complete JWT authentication system with refresh tokens
- TypeORM integration with PostgreSQL, migrations, and seeders
- Redis caching and BullMQ job queues
- MinIO S3-compatible file storage
- Email service with Handlebars templates
- Role-based access control (RBAC)
- Comprehensive security features (Helmet, CORS, rate limiting, CSRF, API keys)
- Prometheus metrics and structured logging
- Test factories and E2E tests infrastructure
- Architecture Decision Records (ADRs)
- Complete documentation (CONTRIBUTING.md)
- Domain-Driven Design structure

## License

Both the original template and this enhanced version are licensed under the MIT License.
