import api from "../util/axios.js";

export const getMessages = async (conversationId) => {
    try {
        const {data} = await api.post(`/api/chat/get-message/${conversationId}`)
        return data
    } catch (error) {
        console.log(error)
        return []
    }
}