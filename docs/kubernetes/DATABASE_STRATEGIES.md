# Database Strategies for Multi-Environment Kubernetes Deployments

This guide explains different database strategies for deploying your NestJS application across multiple environments (development, staging, production).

## 📊 Current Setup

**Default Configuration**: Each environment has its own PostgreSQL instance.

```
Development:
  - Namespace: nestjs-app-dev
  - PostgreSQL Pod: dev-postgres
  - PVC: dev-postgres-pvc (10Gi)
  - Database: nestjs_dev

Staging:
  - Namespace: nestjs-app-staging
  - PostgreSQL Pod: staging-postgres
  - PVC: staging-postgres-pvc (10Gi)
  - Database: nestjs_staging

Production:
  - Namespace: nestjs-app-prod
  - PostgreSQL Pod: prod-postgres
  - PVC: prod-postgres-pvc (50Gi)
  - Database: nestjs_production
```

## 🎯 Database Strategy Options

### Strategy 1: Separate Databases per Environment (Current - ✅ Recommended)

Each environment has its own PostgreSQL instance.

**Pros:**

- ✅ Complete isolation between environments
- ✅ No risk of data contamination
- ✅ Can test destructive operations safely
- ✅ Different resource allocation per environment
- ✅ Independent scaling
- ✅ Environment-specific backups

**Cons:**

- ❌ Higher resource usage (3 databases)
- ❌ More PVCs to manage
- ❌ Slightly more complex backup strategy

**When to Use:**

- Production workloads
- When you need strict isolation
- When environments have different scale requirements
- When you have sufficient cluster resources

**Configuration:**

Already configured! Each overlay uses its own database name:

```bash
# Deploy each environment
kubectl apply -k k8s/overlays/development
kubectl apply -k k8s/overlays/staging
kubectl apply -k k8s/overlays/production
```

---

### Strategy 2: Shared Database, Different Schemas

One PostgreSQL instance, multiple schemas (databases).

**Pros:**

- ✅ Lower resource usage
- ✅ Simpler infrastructure
- ✅ Easier to manage one database
- ✅ Cost-effective for small teams

**Cons:**

- ❌ Less isolation
- ❌ Risk of accidental cross-environment queries
- ❌ Shared resource pool
- ❌ One database failure affects all environments

**When to Use:**

- Development/testing scenarios
- Small teams with limited resources
- Non-production environments only

**Configuration:**

**Step 1:** Deploy a shared PostgreSQL instance

Create `k8s/shared-db/postgres-deployment.yaml`:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: shared-postgres-pvc
  namespace: nestjs-shared
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 50Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shared-postgres
  namespace: nestjs-shared
spec:
  replicas: 1
  selector:
    matchLabels:
      app: shared-postgres
  template:
    metadata:
      labels:
        app: shared-postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: postgres
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: shared-db-secrets
                  key: password
          volumeMounts:
            - name: postgres-storage
              mountPath: /var/lib/postgresql/data
      volumes:
        - name: postgres-storage
          persistentVolumeClaim:
            claimName: shared-postgres-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: shared-postgres-service
  namespace: nestjs-shared
spec:
  selector:
    app: shared-postgres
  ports:
    - port: 5432
  type: ClusterIP
```

**Step 2:** Update each environment to point to shared DB

```yaml
# k8s/overlays/development/configmap-patch.yaml
data:
  DB_HOST: "shared-postgres-service.nestjs-shared.svc.cluster.local"
  DB_NAME: "nestjs_dev"

# k8s/overlays/staging/configmap-patch.yaml
data:
  DB_HOST: "shared-postgres-service.nestjs-shared.svc.cluster.local"
  DB_NAME: "nestjs_staging"

# k8s/overlays/production/configmap-patch.yaml
data:
  DB_HOST: "shared-postgres-service.nestjs-shared.svc.cluster.local"
  DB_NAME: "nestjs_production"
```

---

### Strategy 3: Cloud-Managed Database (Production Recommended)

Use a managed database service (AWS RDS, GCP Cloud SQL, Azure Database).

**Pros:**

- ✅ Automatic backups
- ✅ High availability
- ✅ Automatic scaling
- ✅ Monitoring included
- ✅ Less operational overhead
- ✅ Professional support

**Cons:**

- ❌ Higher cost
- ❌ Vendor lock-in
- ❌ Network latency (if outside cluster)

**When to Use:**

- Production environments
- When you need enterprise-grade reliability
- When you prefer managed services
- When you have the budget

**Configuration:**

**AWS RDS Example:**

```yaml
# k8s/overlays/production/configmap-patch.yaml
data:
  DB_HOST: "nestjs-prod.xxxxxxxxxxxx.us-east-1.rds.amazonaws.com"
  DB_PORT: "5432"
  DB_NAME: "nestjs_production"
  DB_USERNAME: "nestjs_admin"

# Secret (use External Secrets Operator)
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: db-secrets
  namespace: nestjs-app-prod
spec:
  secretStoreRef:
    name: aws-secrets-manager
  target:
    name: app-secrets
  data:
    - secretKey: DB_PASSWORD
      remoteRef:
        key: nestjs/production/db-password
```

**GCP Cloud SQL Example:**

```yaml
# Use Cloud SQL Proxy sidecar
spec:
  template:
    spec:
      containers:
        - name: nestjs-app
          # ... your app container
        - name: cloud-sql-proxy
          image: gcr.io/cloudsql-docker/gce-proxy:latest
          command:
            - "/cloud_sql_proxy"
            - "-instances=project:region:instance=tcp:5432"
          securityContext:
            runAsNonRoot: true
```

---

### Strategy 4: Hybrid Approach (Recommended for Most)

- **Development**: In-cluster PostgreSQL (small)
- **Staging**: In-cluster PostgreSQL (medium)
- **Production**: Cloud-managed database (AWS RDS, etc.)

**Benefits:**

- ✅ Cost-effective for dev/staging
- ✅ Enterprise-grade for production
- ✅ Easy local development
- ✅ Production reliability

**Configuration:**

```bash
# Development: Use in-cluster DB
kubectl apply -k k8s/overlays/development

# Staging: Use in-cluster DB
kubectl apply -k k8s/overlays/staging

# Production: Point to cloud DB
# Edit k8s/overlays/production/configmap-patch.yaml first
kubectl apply -k k8s/overlays/production
```

---

## 🔧 How to Deploy Specific Environments

### Deploy Development Only

```bash
kubectl apply -k k8s/overlays/development
```

### Deploy Staging Only

```bash
kubectl apply -k k8s/overlays/staging
```

### Deploy Production Only

```bash
kubectl apply -k k8s/overlays/production
```

### Deploy All Environments

```bash
kubectl apply -k k8s/overlays/development
kubectl apply -k k8s/overlays/staging
kubectl apply -k k8s/overlays/production
```

---

## 🗄️ Database Schema Management

### TypeORM Schema Sync (NOT for Production)

```typescript
// For development only
{
  type: 'postgres',
  synchronize: process.env.NODE_ENV === 'development',
  // ...
}
```

### Migrations (Production Ready)

Each environment runs migrations independently:

```yaml
# Init container in app-deployment.yaml
initContainers:
  - name: run-migrations
    image: your-registry/nestjs-app:latest
    command: ["npm", "run", "migration:run"]
    envFrom:
      - configMapRef:
          name: app-config
      - secretRef:
          name: app-secrets
```

**Run manually:**

```bash
# Get a pod
POD=$(kubectl get pods -n nestjs-app-prod -l app=nestjs-app -o jsonpath='{.items[0].metadata.name}')

# Run migrations
kubectl exec -it $POD -n nestjs-app-prod -- npm run migration:run

# Or generate new migration
kubectl exec -it $POD -n nestjs-app-prod -- npm run migration:generate -- AddNewTable
```

---

## 📊 Comparison Matrix

| Feature     | Separate DBs | Shared DB | Cloud DB  | Hybrid     |
| ----------- | ------------ | --------- | --------- | ---------- |
| Isolation   | ✅✅✅       | ⚠️        | ✅✅✅    | ✅✅✅     |
| Cost        | Medium       | Low       | High      | Medium     |
| Reliability | Good         | Fair      | Excellent | Excellent  |
| Complexity  | Medium       | Low       | Low       | Medium     |
| Scalability | Good         | Limited   | Excellent | Excellent  |
| Backups     | Manual       | Manual    | Automatic | Mixed      |
| HA          | Manual       | No        | Yes       | Yes (Prod) |

---

## 🔒 Security Best Practices

### 1. Separate Secrets per Environment

```bash
# Development secrets
kubectl create secret generic app-secrets \
  -n nestjs-app-dev \
  --from-literal=DB_PASSWORD=dev-password

# Staging secrets
kubectl create secret generic app-secrets \
  -n nestjs-app-staging \
  --from-literal=DB_PASSWORD=staging-password

# Production secrets (use stronger password!)
kubectl create secret generic app-secrets \
  -n nestjs-app-prod \
  --from-literal=DB_PASSWORD=$(openssl rand -base64 32)
```

### 2. Network Policies

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-access-policy
  namespace: nestjs-app-prod
spec:
  podSelector:
    matchLabels:
      app: postgres
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: nestjs-app
      ports:
        - protocol: TCP
          port: 5432
```

### 3. Read-Only User for Staging/Dev

```sql
-- Create read-only user for development
CREATE USER dev_readonly WITH PASSWORD 'password';
GRANT CONNECT ON DATABASE nestjs_dev TO dev_readonly;
GRANT USAGE ON SCHEMA public TO dev_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO dev_readonly;
```

---

## 🔄 Migration Strategy Between Environments

### Development → Staging

```bash
# 1. Export development data (optional)
kubectl exec -it postgres-pod -n nestjs-app-dev -- \
  pg_dump -U postgres nestjs_dev > dev-data.sql

# 2. Run migrations on staging
kubectl exec -it app-pod -n nestjs-app-staging -- \
  npm run migration:run

# 3. Import test data (optional)
kubectl exec -i postgres-pod -n nestjs-app-staging -- \
  psql -U postgres nestjs_staging < dev-data.sql
```

### Staging → Production

```bash
# 1. Test migrations on staging first
kubectl exec -it app-pod -n nestjs-app-staging -- \
  npm run migration:run

# 2. Verify staging is working
curl https://api-staging.yourdomain.com/api/health

# 3. Backup production
kubectl exec -it postgres-pod -n nestjs-app-prod -- \
  pg_dump -U postgres nestjs_production > prod-backup-$(date +%Y%m%d).sql

# 4. Run migrations on production
kubectl exec -it app-pod -n nestjs-app-prod -- \
  npm run migration:run

# 5. Verify production
curl https://api.yourdomain.com/api/health
```

---

## 📝 Summary

**For most teams, we recommend:**

1. **Development**: In-cluster PostgreSQL with small resources
2. **Staging**: In-cluster PostgreSQL with medium resources
3. **Production**: Cloud-managed database (RDS, Cloud SQL, etc.)

**Quick Answer to Your Question:**

✅ **YES**, you can choose which environment to deploy:

```bash
# Deploy only staging
kubectl apply -k k8s/overlays/staging
```

✅ **YES**, each environment has its own database schema:

- Development: `nestjs_dev`
- Staging: `nestjs_staging`
- Production: `nestjs_production`

✅ **BONUS**: They're now in different namespaces too:

- Development: `nestjs-app-dev`
- Staging: `nestjs-app-staging`
- Production: `nestjs-app-prod`

This gives you **complete isolation** between environments! 🎉
