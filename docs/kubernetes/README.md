# Kubernetes Deployment Guide

This guide covers deploying the NestJS Enterprise Service Template to Kubernetes using either raw manifests with Kustomize or Helm charts.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Deployment Options](#deployment-options)
- [Option 1: Kustomize Deployment](#option-1-kustomize-deployment)
- [Option 2: Helm Deployment](#option-2-helm-deployment)
- [Configuration](#configuration)
- [Monitoring](#monitoring)
- [Scaling](#scaling)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Tools

```bash
# kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"

# kustomize
curl -s "https://raw.githubusercontent.com/kubernetes-sigs/kustomize/master/hack/install_kustomize.sh" | bash

# Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

### Kubernetes Cluster

You need access to a Kubernetes cluster. Options:

- **Local Development**: Minikube, kind, k3s, Docker Desktop
- **Cloud Providers**: GKE, EKS, AKS, DigitalOcean Kubernetes
- **On-Premise**: kubeadm, Rancher, OpenShift

```bash
# Verify cluster access
kubectl cluster-info
kubectl get nodes
```

### Required Add-ons

#### 1. Ingress Controller (Nginx)

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml
```

#### 2. Metrics Server (for HPA)

```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

#### 3. Cert-Manager (Optional, for HTTPS)

```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml
```

---

## Deployment Options

### Quick Comparison

| Feature        | Kustomize      | Helm                |
| -------------- | -------------- | ------------------- |
| Complexity     | Low            | Medium              |
| Flexibility    | Medium         | High                |
| Templating     | Patches        | Go Templates        |
| Best For       | GitOps, Simple | Complex Deployments |
| Learning Curve | Easy           | Moderate            |

---

## Option 1: Kustomize Deployment

### 1.1 Build the Docker Image

```bash
# Build and tag
docker build -t your-registry/nestjs-app:2.0.0 .

# Push to registry
docker push your-registry/nestjs-app:2.0.0
```

### 1.2 Update Manifests

Edit `k8s/base/app-deployment.yaml`:

```yaml
spec:
  template:
    spec:
      containers:
        - name: nestjs-app
          image: your-registry/nestjs-app:2.0.0 # Update this
```

### 1.3 Configure Secrets

⚠️ **IMPORTANT**: Never commit real secrets to git!

```bash
# Generate strong secrets
JWT_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)

# Create secret
kubectl create secret generic app-secrets \
  --namespace=nestjs-app \
  --from-literal=JWT_SECRET="$JWT_SECRET" \
  --from-literal=JWT_REFRESH_SECRET="$JWT_REFRESH_SECRET" \
  --from-literal=DB_PASSWORD="your-db-password" \
  --from-literal=MINIO_ACCESS_KEY="minioadmin" \
  --from-literal=MINIO_SECRET_KEY="minioadmin" \
  --dry-run=client -o yaml | kubectl apply -f -
```

### 1.4 Deploy to Development

```bash
# Preview changes
kubectl kustomize k8s/overlays/development

# Apply
kubectl apply -k k8s/overlays/development

# Watch deployment
kubectl get pods -n nestjs-app-dev -w
```

### 1.5 Deploy to Staging

```bash
kubectl apply -k k8s/overlays/staging
kubectl get pods -n nestjs-app-staging -w
```

### 1.6 Deploy to Production

```bash
# Review changes carefully
kubectl kustomize k8s/overlays/production

# Apply
kubectl apply -k k8s/overlays/production

# Monitor rollout
kubectl rollout status deployment/prod-nestjs-app -n nestjs-app-prod
```

### 1.7 Access the Application

```bash
# Using NodePort (development)
kubectl get svc -n nestjs-app-dev
# Access at http://<node-ip>:30080

# Using Ingress (staging/production)
kubectl get ingress -n nestjs-app-prod
# Access at configured domain
```

---

## Option 2: Helm Deployment

### 2.1 Prepare Helm Chart

```bash
cd helm/nestjs-app

# Validate chart
helm lint .

# Check templates
helm template . --debug
```

### 2.2 Create Namespace and Secrets

```bash
# Create namespace
kubectl create namespace nestjs-app

# Create secrets
kubectl create secret generic app-secrets \
  --namespace=nestjs-app \
  --from-literal=jwtSecret="$(openssl rand -base64 32)" \
  --from-literal=jwtRefreshSecret="$(openssl rand -base64 32)" \
  --from-literal=postgresql.password="your-db-password"
```

### 2.3 Deploy to Development

```bash
helm install nestjs-app . \
  --namespace nestjs-app \
  --values values-dev.yaml \
  --create-namespace
```

### 2.4 Deploy to Staging

```bash
helm install nestjs-app-staging . \
  --namespace nestjs-app-staging \
  --values values-staging.yaml \
  --create-namespace
```

### 2.5 Deploy to Production

```bash
# Dry run first
helm install nestjs-app-prod . \
  --namespace nestjs-app-prod \
  --values values-prod.yaml \
  --create-namespace \
  --dry-run --debug

# Install
helm install nestjs-app-prod . \
  --namespace nestjs-app-prod \
  --values values-prod.yaml \
  --create-namespace
```

### 2.6 Upgrade Deployment

```bash
# Update image version in values.yaml
# Then upgrade
helm upgrade nestjs-app . \
  --namespace nestjs-app \
  --values values-prod.yaml

# Rollback if needed
helm rollback nestjs-app 1 --namespace nestjs-app
```

### 2.7 Helm Management Commands

```bash
# List releases
helm list --all-namespaces

# Get values
helm get values nestjs-app -n nestjs-app

# Get status
helm status nestjs-app -n nestjs-app

# Uninstall
helm uninstall nestjs-app -n nestjs-app
```

---

## Configuration

### Environment Variables

Configure via ConfigMap (`k8s/base/configmap.yaml` or Helm `values.yaml`):

```yaml
data:
  NODE_ENV: "production"
  ENABLE_SWAGGER: "false"
  LOG_LEVEL: "info"
  # ... etc
```

### Secrets Management

**Production Best Practices:**

1. **Sealed Secrets**: Encrypt secrets in git

   ```bash
   kubeseal --format=yaml < secret.yaml > sealed-secret.yaml
   ```

2. **External Secrets Operator**: Sync from cloud providers

   ```yaml
   apiVersion: external-secrets.io/v1beta1
   kind: ExternalSecret
   metadata:
     name: app-secrets
   spec:
     secretStoreRef:
       name: aws-secrets-manager
     target:
       name: app-secrets
     data:
       - secretKey: JWT_SECRET
         remoteRef:
           key: nestjs-app/jwt-secret
   ```

3. **HashiCorp Vault**: Inject secrets at runtime

### Resource Limits

Adjust based on load testing results:

```yaml
resources:
  requests:
    memory: "512Mi"
    cpu: "500m"
  limits:
    memory: "1Gi"
    cpu: "1000m"
```

---

## Monitoring

### Health Checks

Application provides `/api/health` endpoint:

```bash
kubectl exec -it <pod-name> -n nestjs-app -- curl localhost:3000/api/health
```

### Prometheus Metrics

Metrics available at `/api/metrics`:

```yaml
annotations:
  prometheus.io/scrape: "true"
  prometheus.io/port: "3000"
  prometheus.io/path: "/api/metrics"
```

### Logs

```bash
# View logs
kubectl logs -f deployment/nestjs-app -n nestjs-app

# Logs from all pods
kubectl logs -l app=nestjs-app -n nestjs-app --all-containers=true

# Logs from specific pod
kubectl logs <pod-name> -n nestjs-app --tail=100
```

### Events

```bash
kubectl get events -n nestjs-app --sort-by='.lastTimestamp'
```

---

## Scaling

### Manual Scaling

```bash
# Scale replicas
kubectl scale deployment nestjs-app --replicas=5 -n nestjs-app

# Scale with Helm
helm upgrade nestjs-app . --set replicaCount=5
```

### Horizontal Pod Autoscaler (HPA)

HPA is configured automatically:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
  targetMemoryUtilizationPercentage: 80
```

Check HPA status:

```bash
kubectl get hpa -n nestjs-app
kubectl describe hpa nestjs-app-hpa -n nestjs-app
```

### Vertical Pod Autoscaler (VPA)

Install VPA:

```bash
git clone https://github.com/kubernetes/autoscaler.git
cd autoscaler/vertical-pod-autoscaler
./hack/vpa-up.sh
```

Create VPA:

```yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: nestjs-app-vpa
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: nestjs-app
  updatePolicy:
    updateMode: "Auto"
```

---

## Troubleshooting

### Pod Not Starting

```bash
# Check pod status
kubectl get pods -n nestjs-app

# Describe pod
kubectl describe pod <pod-name> -n nestjs-app

# Check logs
kubectl logs <pod-name> -n nestjs-app
```

Common issues:

- **ImagePullBackOff**: Wrong image name or registry authentication
- **CrashLoopBackOff**: Application error, check logs
- **Pending**: Insufficient resources or PVC not bound

### Database Connection Issues

```bash
# Test PostgreSQL connection
kubectl run -it --rm debug --image=postgres:16-alpine --restart=Never -n nestjs-app -- \
  psql -h postgres-service -U postgres -d nestjs_db

# Check service
kubectl get svc postgres-service -n nestjs-app
```

### Redis Connection Issues

```bash
# Test Redis connection
kubectl run -it --rm debug --image=redis:7-alpine --restart=Never -n nestjs-app -- \
  redis-cli -h redis-service ping
```

### Ingress Not Working

```bash
# Check ingress
kubectl get ingress -n nestjs-app
kubectl describe ingress nestjs-app-ingress -n nestjs-app

# Check ingress controller
kubectl get pods -n ingress-nginx

# Test service directly
kubectl port-forward svc/nestjs-app-service 8080:80 -n nestjs-app
# Then visit http://localhost:8080
```

### Performance Issues

```bash
# Check resource usage
kubectl top pods -n nestjs-app
kubectl top nodes

# Check HPA
kubectl get hpa -n nestjs-app

# Review metrics
kubectl get --raw /apis/metrics.k8s.io/v1beta1/nodes
```

---

## Cleanup

### Remove Kustomize Deployment

```bash
kubectl delete -k k8s/overlays/production
kubectl delete -k k8s/overlays/staging
kubectl delete -k k8s/overlays/development
```

### Remove Helm Deployment

```bash
helm uninstall nestjs-app-prod -n nestjs-app-prod
helm uninstall nestjs-app-staging -n nestjs-app-staging
helm uninstall nestjs-app -n nestjs-app

# Delete namespaces
kubectl delete namespace nestjs-app-prod
kubectl delete namespace nestjs-app-staging
kubectl delete namespace nestjs-app
```

---

## Production Checklist

- [ ] Secrets managed securely (Sealed Secrets, External Secrets, Vault)
- [ ] Resource limits configured based on load testing
- [ ] HPA configured and tested
- [ ] Ingress with TLS/SSL certificates
- [ ] Persistent volumes configured for stateful services
- [ ] Monitoring and alerting configured (Prometheus, Grafana)
- [ ] Logging centralized (ELK, Loki, Cloud Logging)
- [ ] Network policies configured
- [ ] Pod security policies/standards enforced
- [ ] Backup strategy for databases
- [ ] Disaster recovery plan documented
- [ ] CI/CD pipeline configured
- [ ] Blue-green or canary deployment strategy

---

## Next Steps

- [Performance Testing with k6](../performance-testing.md)
- [Monitoring Setup](../monitoring.md)
- [Security Best Practices](../security.md)
- [CI/CD Integration](../cicd.md)
