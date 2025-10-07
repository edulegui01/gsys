import { check, group, sleep } from 'k6';
import http from 'k6/http';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const authDuration = new Trend('auth_duration');
const registerCounter = new Counter('registrations');
const loginCounter = new Counter('logins');

// Configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const API_PREFIX = '/api';

// Test configuration
export const options = {
  stages: [
    { duration: '30s', target: 20 },  // Ramp up to 20 users
    { duration: '1m', target: 50 },   // Ramp up to 50 users
    { duration: '2m', target: 50 },   // Stay at 50 users
    { duration: '30s', target: 100 }, // Spike to 100 users
    { duration: '1m', target: 100 },  // Stay at peak
    { duration: '30s', target: 0 },   // Ramp down to 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'], // 95% < 500ms, 99% < 1s
    http_req_failed: ['rate<0.01'],                  // Error rate < 1%
    errors: ['rate<0.05'],                           // Custom error rate < 5%
  },
};

// Generate random user data
function generateUserData() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return {
    email: `user_${timestamp}_${random}@loadtest.com`,
    password: `SecurePass123!${random}`,
    firstName: `Load`,
    lastName: `Test${timestamp}`,
  };
}

export default function () {
  const userData = generateUserData();

  group('Authentication Flow', () => {
    // 1. Register new user
    group('Register', () => {
      const registerPayload = JSON.stringify(userData);
      const registerParams = {
        headers: { 'Content-Type': 'application/json' },
      };

      const registerRes = http.post(
        `${BASE_URL}${API_PREFIX}/auth/register`,
        registerPayload,
        registerParams
      );

      const registerSuccess = check(registerRes, {
        'register status is 201': (r) => r.status === 201,
        'register has access token': (r) => {
          try {
            const body = JSON.parse(r.body);
            return body.accessToken !== undefined;
          } catch {
            return false;
          }
        },
        'register has refresh token': (r) => {
          try {
            const body = JSON.parse(r.body);
            return body.refreshToken !== undefined;
          } catch {
            return false;
          }
        },
      });

      errorRate.add(!registerSuccess);
      if (registerSuccess) {
        registerCounter.add(1);
      }
    });

    sleep(1);

    // 2. Login with credentials
    group('Login', () => {
      const loginPayload = JSON.stringify({
        email: userData.email,
        password: userData.password,
      });
      const loginParams = {
        headers: { 'Content-Type': 'application/json' },
      };

      const loginStart = Date.now();
      const loginRes = http.post(
        `${BASE_URL}${API_PREFIX}/auth/login`,
        loginPayload,
        loginParams
      );
      const loginDuration = Date.now() - loginStart;

      const loginSuccess = check(loginRes, {
        'login status is 200': (r) => r.status === 200,
        'login has access token': (r) => {
          try {
            const body = JSON.parse(r.body);
            return body.accessToken !== undefined;
          } catch {
            return false;
          }
        },
      });

      errorRate.add(!loginSuccess);
      authDuration.add(loginDuration);

      if (loginSuccess) {
        loginCounter.add(1);
        const tokens = JSON.parse(loginRes.body);
        const accessToken = tokens.accessToken;
        const refreshToken = tokens.refreshToken;

        sleep(1);

        // 3. Access protected resource
        group('Protected Resource', () => {
          const profileRes = http.get(`${BASE_URL}${API_PREFIX}/auth/profile`, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });

          check(profileRes, {
            'profile status is 200': (r) => r.status === 200,
            'profile has user data': (r) => {
              try {
                const body = JSON.parse(r.body);
                return body.email === userData.email;
              } catch {
                return false;
              }
            },
          });
        });

        sleep(1);

        // 4. Refresh token
        group('Refresh Token', () => {
          const refreshPayload = JSON.stringify({ refreshToken });
          const refreshRes = http.post(
            `${BASE_URL}${API_PREFIX}/auth/refresh`,
            refreshPayload,
            {
              headers: { 'Content-Type': 'application/json' },
            }
          );

          check(refreshRes, {
            'refresh status is 200': (r) => r.status === 200,
            'refresh has new access token': (r) => {
              try {
                const body = JSON.parse(r.body);
                return body.accessToken !== undefined && body.accessToken !== accessToken;
              } catch {
                return false;
              }
            },
          });
        });

        sleep(1);

        // 5. Logout
        group('Logout', () => {
          const logoutRes = http.post(`${BASE_URL}${API_PREFIX}/auth/logout`, null, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });

          check(logoutRes, {
            'logout status is 200 or 204': (r) => r.status === 200 || r.status === 204,
          });
        });
      }
    });
  });

  sleep(Math.random() * 3 + 2); // Random sleep 2-5 seconds
}

export function handleSummary(data) {
  return {
    'summary.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  const indent = options?.indent || '';
  let output = '\n';

  output += `${indent}✓ Test Duration: ${data.state.testRunDurationMs}ms\n`;
  output += `${indent}✓ Total VUs: ${data.metrics.vus.values.max}\n`;
  output += `${indent}✓ Total Requests: ${data.metrics.http_reqs.values.count}\n`;
  output += `${indent}✓ Request Rate: ${data.metrics.http_reqs.values.rate.toFixed(2)}/s\n`;
  output += `${indent}✓ Failed Requests: ${data.metrics.http_req_failed.values.rate * 100}%\n`;
  output += `${indent}✓ Avg Response Time: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms\n`;
  output += `${indent}✓ P95 Response Time: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms\n`;
  output += `${indent}✓ P99 Response Time: ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)}ms\n`;

  return output;
}
