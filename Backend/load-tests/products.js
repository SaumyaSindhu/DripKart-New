import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";

export const options = {
  stages: [
    { duration: "15s", target: 10 },
    { duration: "20s", target: 25 },
    { duration: "20s", target: 50 },
    { duration: "10s", target: 0 },
  ],
};

export default function () {
  const response = http.get(`${BASE_URL}/api/products`);

  check(response, {
    "status is 200": (r) => r.status === 200,
    "response is JSON": (r) =>
      r.headers["Content-Type"]?.includes("application/json"),
  });

  sleep(2);
}
