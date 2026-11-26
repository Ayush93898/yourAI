import api from "../util/axios.js";

const currentUser = async () => {
  try {
    const { data } = await api.get("/api/me");
    return data.user;
  } catch (error) {
    console.error(
      "Failed to fetch current user:",
      error.response?.data || error.message,
    );
    return null;
  }
};

export default currentUser;
