import axios from "axios";
const baseURL=import.meta.env.VITE_API_URL||"http://localhost:5000/api";
const api=axios.create({baseURL});
const apiOrigin=new URL(baseURL,window.location.origin).origin;
let refreshRequest;

export const assetUrl=path=>new URL(path,apiOrigin).toString();

api.interceptors.request.use(config=>{
  const token=localStorage.getItem("geostudy_token");
  if(token)config.headers.Authorization=`Bearer ${token}`;
  return config;
});

api.interceptors.response.use(response=>response,async error=>{
  const request=error.config;
  const refreshToken=localStorage.getItem("geostudy_refresh_token");
  if(error.response?.status!==401||!request||request._retried||!refreshToken||
    request.url?.includes("/auth/login")||request.url?.includes("/auth/refresh")||
    request.url?.includes("/auth/logout"))return Promise.reject(error);

  request._retried=true;
  try{
    if(!refreshRequest){
      refreshRequest=axios.post(`${baseURL}/auth/refresh`,{refresh_token:refreshToken})
        .then(response=>{
          localStorage.setItem("geostudy_token",response.data.token);
          return response.data.token;
        })
        .finally(()=>{refreshRequest=null});
    }
    const token=await refreshRequest;
    request.headers.Authorization=`Bearer ${token}`;
    return api(request);
  }catch(refreshError){
    if(refreshError.response?.status===401){
      ["geostudy_token","geostudy_refresh_token","geostudy_role","geostudy_name","geostudy_email"]
        .forEach(key=>localStorage.removeItem(key));
    }
    return Promise.reject(refreshError);
  }
});

export default api;
