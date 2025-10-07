# Performance Testing with k6

This guide covers performance testing for the NestJS Enterprise Service Template using k6.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Test Scenarios](#test-scenarios)
- [Running Tests](#running-tests)
- [Understanding Results](#understanding-results)
- [Performance Tuning](#performance-tuning)
- [CI/CD Integration](#cicd-integration)

## Overview

We use [k6](https://k6.io/) for performance testing, which provides:

- **Load Testing**: Verify system behavior under expected load
- **Stress Testing**: Find breaking points and system limits
- **Spike Testing**: Test sudden traffic bursts
- **Soak Testing**: Verify stability over extended periods

### Available Test Suites

| Test File         | Purpose                  | Duration | Max VUs |
| ----------------- | ------------------------ | -------- | ------- |
| `auth-flow.mjs`   | Complete auth workflow   | ~5 min   | 100     |
| `load-test.mjs`   | Multi-scenario load test | ~10 min  | 300     |
| `stress-test.mjs` | Find breaking point      | ~18 min  | 500     |
| `get-users.mjs`   | Simple endpoint test     | ~40 sec  | 100     |

## Installation

### Option 1: Docker (Recommended)

```bash
# Using docker-compose
docker-compose up k6

# Standalone
docker run --rm -i grafana/k6 run - <tests/performance/load-test.mjs
```

### Option 2: Local Installation

**macOS:**

```bash
brew install k6
```

**Linux:**

```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

**Windows:**

```powershell
choco install k6
```

## Test Scenarios

### 1. Authentication Flow Test

Tests complete user journey:

- User registration
- Login
- Access protected resources
- Token refresh
- Logout

```bash
k6 run tests/performance/auth-flow.mjs
```

**Stages:**

- Ramp up: 20 → 50 → 100 users over 3.5 minutes
- Peak: 100 users for 1 minute
- Ramp down: 100 → 0 over 30 seconds

**Thresholds:**

- 95% of requests < 500ms
- 99% of requests < 1000ms
- Error rate < 1%

### 2. Load Test

Multi-scenario test covering:

- Constant load (50 VUs for 2 minutes)
- Ramping load (0 → 100 VUs)
- Spike test (sudden 300 VUs)

```bash
k6 run tests/performance/load-test.mjs
```

**Custom Scenarios:**

```javascript
scenarios: {
  constant_load: {
    executor: 'constant-vus',
    vus: 50,
    duration: '2m',
  },
  ramping_load: {
    executor: 'ramping-vus',
    stages: [
      { duration: '1m', target: 100 },
      { duration: '3m', target: 100 },
      { duration: '1m', target: 0 },
    ],
    startTime: '2m',
  },
  spike_test: {
    executor: 'ramping-vus',
    stages: [
      { duration: '10s', target: 300 },
      { duration: '1m', target: 300 },
      { duration: '10s', target: 0 },
    ],
    startTime: '7m',
  },
}
```

### 3. Stress Test

Progressively increases load to find breaking point:

```bash
k6 run tests/performance/stress-test.mjs
```

**Stages:**

- 50 → 100 → 200 → 300 → 400 → 500 VUs
- Holds at 500 VUs for 5 minutes
- Identifies system limits and degradation points

### 4. Simple Endpoint Test

Quick test for specific endpoints:

```bash
k6 run tests/performance/contexts/users/get-users.mjs
```

## Running Tests

### Basic Execution

```bash
# Run specific test
k6 run tests/performance/auth-flow.mjs

# Run with custom base URL
k6 run -e BASE_URL=https://api.staging.com tests/performance/load-test.mjs

# Run with custom VUs and duration
k6 run --vus 100 --duration 30s tests/performance/load-test.mjs
```

### Docker Execution

```bash
# Using docker-compose
docker-compose up k6

# Custom test file
docker-compose run k6 run /scripts/stress-test.mjs

# With environment variable
docker-compose run -e BASE_URL=https://api.production.com k6 run /scripts/load-test.mjs
```

### Output Formats

```bash
# JSON output
k6 run --out json=results.json tests/performance/load-test.mjs

# CSV output
k6 run --out csv=results.csv tests/performance/load-test.mjs

# InfluxDB output (for Grafana)
k6 run --out influxdb=http://localhost:8086/k6 tests/performance/load-test.mjs

# Multiple outputs
k6 run \
  --out json=results.json \
  --out influxdb=http://localhost:8086/k6 \
  tests/performance/load-test.mjs
```

### Advanced Options

```bash
# Run with specific tags
k6 run --tag testid=load-001 --tag env=staging tests/performance/load-test.mjs

# Run with custom thresholds
k6 run --threshold http_req_duration=p(95)<200 tests/performance/auth-flow.mjs

# Run with summary export
k6 run --summary-export=summary.json tests/performance/load-test.mjs
```

## Understanding Results

### Key Metrics

#### HTTP Metrics

- **http_reqs**: Total number of HTTP requests
- **http_req_duration**: Request duration (avg, min, med, max, p90, p95, p99)
- **http_req_blocked**: Time blocked before request
- **http_req_connecting**: Time establishing TCP connection
- **http_req_sending**: Time sending data
- **http_req_waiting**: Time waiting for response
- **http_req_receiving**: Time receiving response
- **http_req_failed**: Rate of failed requests

#### Custom Metrics

- **errors**: Custom error rate
- **auth_duration**: Authentication duration trend
- **health_check_duration**: Health check response time
- **registrations**: Registration counter
- **logins**: Login counter

### Sample Output

```
✓ register status is 201
✓ login status is 200
✓ profile status is 200
✓ refresh status is 200
✓ logout status is 200

checks.........................: 100.00% ✓ 5000      ✗ 0
data_received..................: 15 MB   250 kB/s
data_sent......................: 8.5 MB  142 kB/s
http_req_blocked...............: avg=1.2ms    min=0s     med=1ms    max=50ms   p(90)=2ms    p(95)=3ms
http_req_connecting............: avg=500µs    min=0s     med=400µs  max=20ms   p(90)=800µs  p(95)=1ms
http_req_duration..............: avg=145ms    min=50ms   med=120ms  max=2s     p(90)=250ms  p(95)=350ms
http_req_failed................: 0.50%   ✓ 25        ✗ 4975
http_req_receiving.............: avg=500µs    min=100µs  med=400µs  max=10ms   p(90)=800µs  p(95)=1ms
http_req_sending...............: avg=200µs    min=50µs   med=150µs  max=5ms    p(90)=300µs  p(95)=400µs
http_req_waiting...............: avg=144.3ms  min=49.8ms med=119.6ms max=1.99s  p(90)=249ms  p(95)=349ms
http_reqs......................: 5000    83.33/s
iteration_duration.............: avg=5.2s     min=4.5s   med=5s     max=7s     p(90)=5.8s   p(95)=6.2s
iterations.....................: 1000    16.67/s
vus............................: 100     min=0       max=100
vus_max........................: 100     min=100     max=100
```

### Interpreting Results

#### ✅ Good Performance

- p95 < 500ms
- p99 < 1000ms
- Error rate < 1%
- Consistent response times across percentiles

#### ⚠️ Warning Signs

- p95 > 1000ms
- Error rate > 1%
- Large gap between p95 and p99
- Increasing response times over time

#### 🚨 Poor Performance

- p95 > 2000ms
- Error rate > 5%
- Timeouts occurring
- System degradation under load

## Performance Tuning

### Application-Level Optimizations

#### 1. Database Query Optimization

```typescript
// Bad: N+1 queries
const users = await userRepository.find();
for (const user of users) {
  user.posts = await postRepository.find({ userId: user.id });
}

// Good: Single query with relations
const users = await userRepository.find({
  relations: ["posts"],
});
```

#### 2. Caching

```typescript
// Cache frequently accessed data
@Injectable()
export class UserService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async findOne(id: string): Promise<User> {
    const cacheKey = `user:${id}`;
    const cached = await this.cacheManager.get<User>(cacheKey);
    if (cached) return cached;

    const user = await this.userRepository.findByIdOrFail(id);
    await this.cacheManager.set(cacheKey, user, 60000); // 60s TTL
    return user;
  }
}
```

#### 3. Connection Pooling

```typescript
// TypeORM configuration
{
  type: 'postgres',
  extra: {
    max: 20, // Maximum pool size
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  }
}
```

### Infrastructure Optimizations

#### 1. Kubernetes Resources

```yaml
resources:
  requests:
    memory: "512Mi" # Guaranteed
    cpu: "500m"
  limits:
    memory: "1Gi" # Maximum
    cpu: "1000m"
```

#### 2. Horizontal Pod Autoscaling

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

#### 3. Redis Configuration

```yaml
# Redis memory policy
maxmemory: 256mb
maxmemory-policy: allkeys-lru

# Persistence
save 900 1      # Save after 900s if 1 key changed
save 300 10     # Save after 300s if 10 keys changed
save 60 10000   # Save after 60s if 10000 keys changed
```

### Load Balancer Configuration

```nginx
upstream backend {
  least_conn;  # Use least connections algorithm
  server app1:3000 max_fails=3 fail_timeout=30s;
  server app2:3000 max_fails=3 fail_timeout=30s;
  server app3:3000 max_fails=3 fail_timeout=30s;
  keepalive 32;
}
```

## CI/CD Integration

### GitHub Actions

```yaml
name: Performance Tests

on:
  pull_request:
    branches: [main, develop]
  schedule:
    - cron: "0 2 * * *" # Daily at 2 AM

jobs:
  performance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Start services
        run: docker-compose up -d my-service-production postgres redis minio

      - name: Wait for services
        run: sleep 30

      - name: Run k6 tests
        uses: grafana/k6-action@v0.3.0
        with:
          filename: tests/performance/load-test.mjs
          flags: --out json=results.json

      - name: Upload results
        uses: actions/upload-artifact@v3
        with:
          name: k6-results
          path: results.json

      - name: Check thresholds
        run: |
          if grep -q "failed" results.json; then
            echo "Performance thresholds not met!"
            exit 1
          fi
```

### GitLab CI

```yaml
performance_test:
  stage: test
  image: grafana/k6:latest
  services:
    - postgres:16
    - redis:7
  script:
    - k6 run --out json=results.json tests/performance/load-test.mjs
  artifacts:
    paths:
      - results.json
    reports:
      performance: results.json
  only:
    - main
    - develop
```

## Best Practices

1. **Baseline First**: Establish baseline performance before optimization
2. **Test Regularly**: Run performance tests on every major change
3. **Test Production-Like**: Use production-like data and configuration
4. **Monitor During Tests**: Watch system metrics (CPU, memory, network)
5. **Gradual Load**: Ramp up gradually to avoid overwhelming the system
6. **Multiple Scenarios**: Test different user behaviors and patterns
7. **Document Results**: Keep a history of performance test results
8. **Set Realistic Thresholds**: Base on business requirements, not arbitrary numbers

## Troubleshooting

### High Response Times

1. Check database query performance
2. Verify connection pool size
3. Review caching strategy
4. Check for N+1 queries
5. Monitor resource usage (CPU, memory)

### High Error Rate

1. Check application logs
2. Verify database connections
3. Check resource limits
4. Review rate limiting configuration
5. Verify external service availability

### Inconsistent Results

1. Run multiple iterations
2. Ensure test environment stability
3. Check for background processes
4. Verify network stability
5. Use consistent test data

## Further Reading

- [k6 Documentation](https://k6.io/docs/)
- [Performance Testing Best Practices](https://k6.io/docs/testing-guides/automated-performance-testing/)
- [Kubernetes Performance Tuning](https://kubernetes.io/docs/tasks/administer-cluster/manage-resources/)
- [NestJS Performance](https://docs.nestjs.com/techniques/performance)
