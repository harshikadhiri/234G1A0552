const axios = require("axios");

async function auth() {
  try {
    const response = await axios.post(
      "http://4.224.186.213/evaluation-service/auth",
      {
        email: "harshikadhiri@gmail.com",
        name: "Harshitha Kadhiri",
        rollNo: "234G1A0552",
        clientID: "a6068d97-b92f-4741-b90c-0b343a55bb46",
        clientSecret: "mPCRmrJnNPrABRnU",
        accessCode: "SdkjJG"
      },
      {
        timeout: 30000
      }
    );

    console.log(response.data);
  } catch (err) {
    console.log("Error:", err.code || err.message);
    console.log(err.response?.data);
  }
}

auth();