# Plantilla Enterprise de NestJS

**Mejorado por Jesus Baez** | Basado en la [plantilla de Albert Hernandez](https://github.com/AlbertHernandez/nestjs-service-template)

## Descripción

Esta es una plantilla **lista para producción** y de **nivel empresarial** para servicios NestJS que va más allá de la configuración básica del CLI.

### ¿Qué la hace diferente?

Esta plantilla incluye todo lo que necesitas para construir aplicaciones de producción:

- **Sistema de Autenticación Completo** - JWT con refresh tokens, control de acceso basado en roles
- **Base de Datos Lista** - TypeORM con migraciones, seeders y patrón repository
- **Sistemas Distribuidos** - Caché Redis, colas de trabajos BullMQ, almacenamiento de archivos MinIO
- **Monitoreo de Producción** - Métricas Prometheus, logging estructurado, health checks
- **Seguridad Primero** - Helmet, CORS, rate limiting, protección CSRF, API keys
- **Experiencia de Desarrollo** - Documentación Swagger, test factories, tests E2E, ADRs

## Inicio Rápido

### Prerrequisitos

- Node.js 22.x o superior
- pnpm 9.x
- Docker y Docker Compose
- Git

### Instalación

1. **Clonar el repositorio**

   ```bash
   git clone <tu-repo-url>
   cd nestjs-service-template
   ```

2. **Instalar pnpm globalmente**

   ```bash
   npm install -g pnpm@9.14.2
   ```

3. **Copiar variables de entorno**

   ```bash
   cp .env.example .env
   ```

   ⚠️ **Importante**: Actualiza las variables JWT_SECRET y JWT_REFRESH_SECRET con valores seguros de al menos 32 caracteres.

4. **Iniciar todos los servicios con Docker**

   ```bash
   docker-compose up -d
   ```

   Esto iniciará:
   - **PostgreSQL 16** - Base de datos principal (puerto 5432)
   - **Redis 7** - Caché y colas (puerto 6379)
   - **MinIO** - Almacenamiento de archivos (puerto 9000, consola 9001)
   - **Mailhog** - Testing de emails (SMTP 1025, UI 8025)
   - **La aplicación** - API NestJS (puerto 3000)

5. **Acceder a los servicios**
   - API: http://localhost:3000/api
   - Swagger: http://localhost:3000/api/docs
   - MinIO Console: http://localhost:9001 (usuario: `minioadmin`, contraseña: `minioadmin`)
   - Mailhog UI: http://localhost:8025
   - Métricas Prometheus: http://localhost:3000/api/metrics

## Características Principales

### Autenticación y Seguridad

- Sistema completo de autenticación JWT
- Refresh tokens
- Hash de contraseñas con bcrypt
- Control de acceso basado en roles (RBAC)
- Protección CSRF
- Rate limiting
- Validación de entrada
- API Keys para integraciones B2B

### Base de Datos

```bash
# Generar migración desde cambios en entidades
node --run migration:generate -- src/contexts/shared/database/migrations/NombreMigracion

# Ejecutar migraciones pendientes
node --run migration:run

# Ejecutar seeders (crea usuarios admin, moderator y regular)
node --run seed
```

### Caché y Almacenamiento

- **Redis**: Caché con TTL
- **MinIO**: Almacenamiento S3-compatible (gratis y auto-hospedado)
- **BullMQ**: Procesamiento de trabajos en segundo plano

### Emails

- Servicio de email con Nodemailer
- Plantillas Handlebars
- Mailhog para testing en desarrollo

### Observabilidad

- Logging estructurado con Pino
- Métricas de Prometheus
- Health checks mejorados (DB, Redis, MinIO)

## Testing

```bash
# Todos los tests
node --run test

# Solo tests unitarios
node --run test:unit

# Solo tests E2E
node --run test:e2e

# Tests de rendimiento
docker-compose up k6
```

## Estructura del Proyecto

```
src/
├── app/
│   ├── app.module.ts           # Módulo raíz
│   └── health/                 # Health checks
├── contexts/
│   ├── auth/                   # Contexto de autenticación
│   │   ├── domain/             # Entidades y repositorios
│   │   ├── application/        # DTOs y servicios
│   │   └── infrastructure/     # Controladores y estrategias
│   ├── users/                  # Contexto de usuarios
│   └── shared/                 # Módulos compartidos
│       ├── cache/              # Módulo de caché Redis
│       ├── config/             # Configuración con validación Zod
│       ├── database/           # TypeORM, entidades base, migraciones
│       ├── decorators/         # Decoradores personalizados
│       ├── email/              # Servicio de email
│       ├── guards/             # Guards de autenticación
│       ├── queue/              # Procesadores BullMQ
│       └── storage/            # Servicio MinIO
└── main.ts                     # Bootstrap de la aplicación
```

## Decoradores Personalizados

```typescript
// Marcar endpoint como público (sin autenticación)
@Public()
@Post('login')
async login() { }

// Obtener usuario autenticado
@Get('profile')
async getProfile(@CurrentUser() user: User) { }

// Proteger por roles
@Roles(UserRole.ADMIN)
@Delete(':id')
async delete(@Param('id') id: string) { }
```

## Documentación

- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Guía de contribución
- **[AUTHORS.md](AUTHORS.md)** - Autores y contribuidores
- **[CHANGELOG.md](CHANGELOG.md)** - Historial de cambios
- **[docs/adr/](docs/adr/)** - Registros de decisiones arquitectónicas

## Comandos Útiles

```bash
# Desarrollo
docker-compose up -d my-service-dev
docker-compose logs -f my-service-dev

# Producción
docker-compose up -d my-service-production

# Build
node --run build

# Linting
node --run lint
node --run lint:fix

# Detener servicios
docker-compose down
```

## Características Completas (45+)

### Core (6)

- Docker con desarrollo y producción
- Fastify (más rápido que Express)
- SWC (20x más rápido que tsc)
- pnpm package manager
- ESModules
- Path aliases

### Base de Datos (3)

- TypeORM con PostgreSQL
- Sistema de migraciones
- Seeders

### Autenticación (8)

- JWT con refresh tokens
- Control de acceso basado en roles
- Helmet security headers
- CORS
- Rate limiting
- API Key authentication
- Protección CSRF
- Validación y sanitización

### Caché & Storage (3)

- Redis para caché
- MinIO S3-compatible
- Servicio de subida de archivos

### Jobs & Tasks (2)

- BullMQ para trabajos en segundo plano
- Tareas programadas con cron

### Email (2)

- Servicio de email con plantillas
- Mailhog para testing

### Documentación (2)

- Swagger/OpenAPI
- Health checks mejorados

### Observabilidad (3)

- Logging estructurado con Pino
- Métricas Prometheus
- Interceptores

### Manejo de Errores (3)

- Manejo global de excepciones
- Pipes de validación
- DTOs personalizados

### Testing (5)

- Vitest para tests
- Factories y builders
- Repositorios mock
- k6 para rendimiento
- Cobertura combinada

### Experiencia de Desarrollo (5)

- Husky pre-commit hooks
- GitHub Actions CI/CD
- Validación Zod
- Estructura DDD
- Convenciones de commits

### Documentación (3)

- ADRs
- CONTRIBUTING.md

## Autor

**Jesus Baez**

- GitHub: [@iamLayzo](https://github.com/iamLayzo)
- Email: jesusbclock@gmail.com

## Créditos

Esta plantilla está construida sobre el excelente trabajo de:

- **[Albert Hernandez](https://github.com/AlbertHernandez)** - Plantilla original de NestJS Service
- **Mejorado por [Jesus Baez](https://github.com/iamLayzo)** - Características empresariales y stack listo para producción

Agradecimientos especiales a Albert por crear la plantilla original que proporcionó la base para esta versión mejorada.

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE.md](LICENSE.md) para detalles.

Basado en la [Plantilla de Servicio NestJS](https://github.com/AlbertHernandez/nestjs-service-template) original por Albert Hernandez.
