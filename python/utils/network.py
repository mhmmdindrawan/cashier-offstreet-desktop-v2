import socket
import subprocess
from fastapi.responses import JSONResponse

def success_response(code: int, status: str, message: str, data: None = None):

    response = {
        "code": code,
        "status": status,
        "message": message,
    }

    if(data is not None):
        response["data"] = data
    
    return JSONResponse(response, status_code=200)


def error_response(code: int, message: str, status: str = "error", data: None = None):
    response = {
        "code": code,
        "status": status,
        "message": message,
    }

    if(data is not None):
        response["data"] = data

    print("data from response error", response)
    
    return JSONResponse(response, status_code=code) 

def default_response(code: int, status: str, message: str, data: None = None):
    return success_response(code, status, message, data)

def ip_check(ip_address: str, port: int) -> bool:
    try:
        with socket.create_connection((ip_address, port), timeout=2):
            return True

    except (OSError, socket.timeout) as e:
        print("Connection failed", e)
        return False

def kill_service(process_name: str):

    # Employing the taskkill command to terminate the process
    result = subprocess.run(f"taskkill /f /im {process_name}", shell=True)
    return result