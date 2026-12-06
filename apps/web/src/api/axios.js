import axios from "axios";

                                                                                                                      
const resolvedApiBaseUrl = import.meta.env.VITE_API_URL || "/api";

const API = axios.create({
  baseURL: resolvedApiBaseUrl,
  withCredentials: true,                                
  timeout: 15000,
});

                                                                                  

export default API;
