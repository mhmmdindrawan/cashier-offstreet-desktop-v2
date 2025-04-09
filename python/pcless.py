import socket
import asyncio
from interfaces import ConnectionStatus
from typing import Literal
import requests
import sentry_sdk
from sentry_sdk import capture_exception
from sentry_sdk.integrations.logging import LoggingIntegration
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(
    dsn="https://4fce389b2c1ad38c432f3c06fd953cdd@o4508911283077120.ingest.de.sentry.io/4508941176733777",
    integrations=[
        LoggingIntegration(level="INFO", event_level="ERROR"),
    ],
    traces_sample_rate=0.1,  # Sampling 10% of transactions
    profiles_sample_rate=0.1,  # Sampling 10% for profiling (opsional)
    send_default_pii=True  # Mengirim informasi pengguna seperti IP
)
# partials
from sockets import SocketIOApp

class Pcless:
    def __init__(self) -> None:
        self._ip_address: str
        self._port:int = 5000
        self.client_socket = None
        self.sio: SocketIOApp

        self.toggle: bool = False
        self.loop_toogle = True

        self.type: Literal["member", "nonmember"] = "member"

        self.status: ConnectionStatus = "inactive"

    def set_ip_address(self, ip_address: str) -> None:
        self._ip_address = ip_address

    def set_socket(self, sio: SocketIOApp) -> None:
        self.sio = sio
    
    def open_connection(self) -> None:
        status = self.check_connection()
        print("status :", status)
        if status in ["ready", "already"]:
            if status == "ready":
                self.client_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                self.client_socket.connect((self._ip_address, self._port))

            try:
                self.listening()
            except Exception as e:
                raise 
            finally:
                if hasattr(self, 'client_socket'):
                    self.client_socket.close()

    def close_connection(self) -> None:
        try:
            self.client_socket.close()
        except Exception:
            raise Exception("invalid ip address or port")

    async def check_csn(self):
            response_csn_check = requests.get("http://127.0.0.1:5002/csn-check").json()
            if response_csn_check["code"] == 200:
                csn_number = response_csn_check["data"]["csn_number"]
                await self.sio.sio.emit("csn_check", {"data": csn_number})
                print("csn number from aino", csn_number)

    def listening(self) -> None:
        '''
            Fungsi untuk menangkap input dari PCLess dan mengirimkan ke client interface (front end)
        '''
        while True:
            data = self.client_socket.recv(1024)
            if data:
                decoded_data = data.decode('latin-1')
                cleaned_data = decoded_data.strip('\xa6\xa9')

                match cleaned_data:
                    case "IN1ON":
                        asyncio.run(self.sio.sio.emit("in1on", {"data": "emit pcless"}))
                    
                    case "IN2ON":
                        asyncio.run(self.sio.sio.emit("in2on", {"data": "in 2 on"}))
                        self.toggle = True

                        self.send_command("mt00064")
                        asyncio.run(self.sio.sio.emit("csn_check", {"data": "emit csn check"}))
                            

                    case "IN3ON":
                        asyncio.run(self.sio.sio.emit("in3on", {"data": "in 3 on"}))

                    case "IN4ON":
                        self.toggle = False
                        self.loop_toogle = False


                        asyncio.run(self.sio.sio.emit("in4on", {"data": "in 4 on"}))

                    case "IN1OFF":
                        asyncio.run(self.sio.sio.emit("in1off", {"data": "in 1 off"}))
                    
                    case "IN2OFF":
                        self.toggle = False
                        asyncio.run(self.sio.sio.emit("in2off", {"data": "in 2 off"}))

                    case "IN3OFF":
                        asyncio.run(self.sio.sio.emit("in3off", {"data": "in 3 off"}))

                    case "IN4OFF":
                        asyncio.run(self.sio.sio.emit("in4off", {"data": "in 4 off"}))

                    case _:
                        if cleaned_data[:2] == "PT":
                            transaction_code = cleaned_data[2:]
                            asyncio.run(self.sio.sio.emit("ticket", {"data": transaction_code}))
                            print("ticket", transaction_code)

                        elif cleaned_data[:1] == "W" and self.toggle:
                            csn_member_number = cleaned_data[1:]
                            asyncio.run(self.sio.sio.emit("csn_member", {"data": csn_member_number}))
                            print("csn number form reader", csn_member_number)

                            self.type = "member"

                        
                print(f'\nReceived from pcless: {cleaned_data}')
            else:
                break
    try:
        listening()
    except Exception as e:
        # Alternatively the argument can be omitted
        capture_exception(e)

    def send_command(self, command: str) -> None:
        '''
            Mengirimkan perintah ke PCLess
        '''
        encoded_command = f"¦{command}©".upper()
        self.client_socket.sendall(encoded_command.encode())


    def check_connection(self) -> Literal["ready", "already", "failed"]:
        try:
            with socket.create_connection((self._ip_address, self._port), timeout=3):
                return "ready"

        except (OSError, socket.timeout) as e:
            print("error exceptio:", e)
            if str(e) == "timed out":
                return "failed"
            return "already"
        