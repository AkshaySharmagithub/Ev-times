import http from 'k6/http';
import { sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },   // warm-up
    { duration: '30s', target: 50 },   // normal traffic
    { duration: '30s', target: 100 },  // spike
    { duration: '30s', target: 200 },  // stress zone
    { duration: '30s', target: 0 },    // cool down
  ],
};

export default function () {
  http.get('http://localhost:3000/api/news/getNews');
  sleep(1);
}