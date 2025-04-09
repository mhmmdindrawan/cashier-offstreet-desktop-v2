import requests
from interfaces import ConnectionStatus


class Server:
   def __init__(self) -> None:
      self.ip_address: str
      self.base_url: str
      self.api_url: str
      self.status: ConnectionStatus = "inactive"


      self.api_url = "http://192.168.1.133/api"

   def set_url(self, ip_address:str):
      self.base_url = f"http://{ip_address}"
      self.api_url = f"{self.base_url}/api"


   def get(self, url:str):
      try:
         response = requests.get(f"{self.api_url}/{url}")
         return response
      except:
         raise

   def post(self, url: str, data: None):
      try:
         response = requests.post(f"{self.api_url}/{url}", data)
         return response
      except:
         raise

   
   def login(self, username: str, password: str):
      try:
         response = self.post("login/dashboardadmin", {
            "username": username,
            "password": password
         })
         return response.json()
      except:
         raise

      

