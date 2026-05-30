const axios = require("axios");

async function register() {
  try {
    const response = await axios.post(
      "http://4.224.186.213/evaluation-service/register",
      {
        email: "harshikadhiri@gmail.com",
        name: "Harshitha Kadhiri",
        mobileNo: "7842491830",
        githubUsername: "https://github.com/harshikadhiri",
        rollNo: "234G1A0552",
        accessCode: "SdkjJG"
      }
    );

    console.log(response.data);

  } catch (err) {
    console.log(err.response?.data || err.message);
  }
}

register();