import api from "../util/axios.js";


export const logOut = async () => {
    try {
        const {data} = await api.post("/api/auth/logout")
        console.log(data)
    } catch (error) {
        console.log(error)
    }
}