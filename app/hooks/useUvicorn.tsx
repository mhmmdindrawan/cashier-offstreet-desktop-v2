import axios, { AxiosInstance } from "axios"
import { useCallback, useState } from "react"

interface UvicornInterface {
    baseURL?: string,
    timoutRequest?: number,
    contentType?: string
}

/**
 * @external https://github.com/rezaafaisal
 * @description
 * Custom hook untuk mnggunakan axios yang sudah di konfigurasi dengan base url untuk berkomunikasi dengan backend uvicorn(python)
 * @param options 
 * @returns 
 */
const useUvicorn = (options: UvicornInterface = {}) => {
   const [baseUrl, setBaseUrl] = useState(options.baseURL ?? "http://127.0.0.1:5003")
   const [timeoutRequest, setTimeoutRequest] = useState(options.timoutRequest ?? 3000)
   const [contentType, setContentType] = useState(options.contentType ?? "multipart/form-data")

   const getUvicornInstance = useCallback((): AxiosInstance => {
       return axios.create({
           baseURL: baseUrl,
           timeout: timeoutRequest,
           headers: {
               Accept: "application/json",
               "Content-Type": contentType,
               "Authorization": "Anonymous"
           }
       })
   }, [baseUrl, timeoutRequest, contentType])


   const uvicornInstance = getUvicornInstance()

   return {uvicornInstance, baseUrl, setBaseUrl, setTimeoutRequest, setContentType, getUvicornInstance}
}

export default useUvicorn