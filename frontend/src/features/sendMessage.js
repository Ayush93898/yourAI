import api from "../util/axios.js";

export const sendMessage = async (payload) => {
    const {data} = await api.post("/api/agent/chat",payload)
    return data
}