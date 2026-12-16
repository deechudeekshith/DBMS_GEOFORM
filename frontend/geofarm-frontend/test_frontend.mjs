import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

async function runTest() {
  console.log("Testing Complete Flow: Frontend -> FastAPI -> Oracle -> FastAPI -> Frontend");
  try {
    const payload = {
      farmer: {
        name: "Test User",
        phone: "+12345678901",
        email: "test@example.com"
      },
      points: [
        [77.5946, 12.9716],
        [77.5950, 12.9716],
        [77.5950, 12.9720],
        [77.5946, 12.9720]
      ],
      optional_answers: {}
    };

    console.log("Sending POST to /onboarding...");
    const response = await api.post('/onboarding', payload);
    console.log("SUCCESS! Response received at Frontend:");
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error("ERROR:");
    if (error.response) {
      console.error(error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

runTest();
