import { check, group, sleep } from 'k6';
import http from 'k6/http';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');

// Configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const API_PREFIX = '/api';

// Stress test - find breaking point
export const options = {
  stages: [
    { duration: '1m', target: 50 },   // Warm up
    { duration: '2m', target: 100 },  // Normal load
    { duration: '2m', target: 200 },  // High load
    { duration: '2m', target: 300 },  // Very high load
    { duration: '2m', target: 400 },  // Extreme load
    { duration: '2m', target: 500 },  // Beyond capacity
    { duration: '5m', target: 500 },  // Hold at max
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],  // More lenient for stress test
    http_req_failed: ['rate<0.10'],     // Allow 10% failure
  },
};

export default function () {
  const healthRes = http.get(`${BASE_URL}${API_PREFIX}/health`);

  const success = check(healthRes, {
    'status is 200': (r) => r.status === 200,
    'response time < 2s': (r) => r.timings.duration < 2000,
  });

  errorRate.add(!success);

  sleep(0.5);
}

export function handleSummary(data) {
  const metrics = data.metrics;

  console.log('\n=== Stress Test Results ===\n');
  console.log(`Max VUs: ${metrics.vus.values.max}`);
  console.log(`Total Requests: ${metrics.http_reqs.values.count}`);
  console.log(`Peak Request Rate: ${metrics.http_reqs.values.rate.toFixed(2)}/s`);
  console.log(`Error Rate: ${(metrics.http_req_failed.values.rate * 100).toFixed(2)}%`);
  console.log(`Avg Response: ${metrics.http_req_duration.values.avg.toFixed(2)}ms`);
  console.log(`P95 Response: ${metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`);
  console.log(`P99 Response: ${metrics.http_req_duration.values['p(99)'].toFixed(2)}ms`);
  console.log(`Max Response: ${metrics.http_req_duration.values.max.toFixed(2)}ms`);
  console.log('\n=========================\n');

  // Determine breaking point
  const breakingPoint = findBreakingPoint(data);
  if (breakingPoint) {
    console.log(`⚠️  Breaking point detected at ~${breakingPoint} VUs\n`);
  } else {
    console.log(`✅ System handled ${metrics.vus.values.max} VUs successfully\n`);
  }

  return {
    'stress-test-summary.json': JSON.stringify(data, null, 2),
  };
}

function findBreakingPoint(data) {
  // Simple heuristic: if error rate > 5%, that's the breaking point
  const errorRate = data.metrics.http_req_failed.values.rate;
  if (errorRate > 0.05) {
    return Math.floor(data.metrics.vus.values.max * 0.8);
  }
  return null;
}
