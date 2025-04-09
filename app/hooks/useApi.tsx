import axios, { AxiosInstance } from "axios";
import { useCallback, useState } from "react";
import { ConfigProps } from "../ts/interfaces/config.interface";
import { useLocalStorageState } from "ahooks";

interface ApiOptions {
  host?: string;
  timoutRequest?: number;
  contentType?: string;
}

/**
 * @description
 * Custom hook untuk mnggunakan axios yang sudah di konfigurasi dengan base url
 * 
 * @param options 
 * 
 * @returns 
 */
const useApi = (options: ApiOptions = {}) => {
  const [config] = useLocalStorageState<ConfigProps>("config", {
    defaultValue: {},
    listenStorageChange: true,
  });

  const [baseUrl, setBaseUrl] = useState(
    `http://${config?.server_ip_address}/api`
  );
  const [timeoutRequest, setTimeoutRequest] = useState(
    options.timoutRequest ?? 10000
  );
  const [contentType, setContentType] = useState(
    options.contentType ?? "multipart/form-data"
  );

  const getApiInstance = useCallback((): AxiosInstance => {
    return axios.create({
      baseURL: baseUrl,
      timeout: timeoutRequest,
      headers: {
        Accept: "application/json",
        "Content-Type": contentType,
        // "Authorization": "Anonymous"
      },
    });
  }, [baseUrl, timeoutRequest, contentType]);

  const apiInstance = getApiInstance();

  return {
    apiInstance,
    baseUrl,
    setBaseUrl,
    setTimeoutRequest,
    setContentType,
    getApiInstance,
  };
};

export default useApi;
