import { check, group, sleep } from 'k6';
import http from 'k6/http';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const healthCheckDuration = new Trend('health_check_duration');
const apiResponseTime = new Trend('api_response_time');

// Configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const API_PREFIX = '/api';

// Load test scenarios
export const options = {
  scenarios: {
    // Scenario 1: Constant load
    constant_load: {
      executor: 'constant-vus',
      vus: 50,
      duration: '2m',
      tags: { scenario: 'constant' },
    },
    // Scenario 2: Ramping load
    ramping_load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 100 },
        { duration: '3m', target: 100 },
        { duration: '1m', target: 0 },
      ],
      tags: { scenario: 'ramping' },
      startTime: '2m', // Start after constant load
    },
    // Scenario 3: Spike test
    spike_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 300 }, // Sudden spike
        { duration: '1m', target: 300 },  // Hold spike
        { duration: '10s', target: 0 },   // Drop
      ],
      tags: { scenario: 'spike' },
      startTime: '7m', // Start after ramping load
    },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
    errors: ['rate<0.05'],
    'http_req_duration{scenario:constant}': ['p(95)<400'],
    'http_req_duration{scenario:spike}': ['p(95)<1000'],
  },
};

export default function () {
  group('Health Checks', () => {
    const healthStart = Date.now();
    const healthRes = http.get(`${BASE_URL}${API_PREFIX}/health`);
    const healthDuration = Date.now() - healthStart;

    const healthSuccess = check(healthRes, {
      'health status is 200': (r) => r.status === 200,
      'health check is healthy': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.status === 'ok';
        } catch {
          return false;
        }
      },
    });

    errorRate.add(!healthSuccess);
    healthCheckDuration.add(healthDuration);
  });

  sleep(1);

  group('Metrics Endpoint', () => {
    const metricsRes = http.get(`${BASE_URL}${API_PREFIX}/metrics`);

    check(metricsRes, {
      'metrics status is 200': (r) => r.status === 200,
      'metrics content type is text': (r) => r.headers['Content-Type'].includes('text'),
    });
  });

  sleep(1);

  group('API Documentation', () => {
    const docsRes = http.get(`${BASE_URL}${API_PREFIX}/docs`);

    check(docsRes, {
      'docs status is 200 or 404': (r) => r.status === 200 || r.status === 404,
    });
  });

  sleep(Math.random() * 2 + 1);
}

export function handleSummary(data) {
  console.log('\n=== Load Test Summary ===\n');
  console.log(`Duration: ${data.state.testRunDurationMs}ms`);
  console.log(`Total Requests: ${data.metrics.http_reqs.values.count}`);
  console.log(`Request Rate: ${data.metrics.http_reqs.values.rate.toFixed(2)}/s`);
  console.log(`Failed Requests: ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%`);
  console.log(`Avg Response: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms`);
  console.log(`P95 Response: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`);
  console.log(`P99 Response: ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)}ms`);
  console.log('\n========================\n');

  return {
    'load-test-summary.json': JSON.stringify(data, null, 2),
  };
}
