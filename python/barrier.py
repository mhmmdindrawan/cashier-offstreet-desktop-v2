import serial
import sentry_sdk
from sentry_sdk import capture_exception
sentry_sdk.init(
    dsn="https://4fce389b2c1ad38c432f3c06fd953cdd@o4508911283077120.ingest.de.sentry.io/4508941176733777",
    # Add data like request headers and IP for users,
    # see https://docs.sentry.io/platforms/python/data-management/data-collected/ for more info
    send_default_pii=True,
)
class Barrier:
   def __init__(self):
      self.port: str = None
      self.ser = None
      
   def set_config(self, port: str):
      self.port = port

   def check_connection(self) -> bool:
      if self.ser.is_open:
         print(f"Serial port {self.port} opened successfully.")
      else:
         print(f"Failed to open serial port {self.port}.")
         raise Exception(f"Failed to open serial port {self.port}.")

   def start_serial(self) -> None:
      def begin() -> None:
         self.ser = serial.Serial(
                           port=self.port,
                           baudrate=9600,    # Speed: 9600 bits per second
                           bytesize=serial.EIGHTBITS,  # Data: 8 bits
                           parity=serial.PARITY_NONE,  # Parity: No
                           stopbits=serial.STOPBITS_ONE,
                           timeout=0.2)
         
      if self.ser:
         if not self.ser.is_open:
               print("not open")
               begin()
         else:
               print("already open")
               self.ser.close()
               begin()
      
      else:
         print("open")
         begin()
   
   def check_connection(self) -> bool:
      return self.ser.is_open
   
   def close_connection(self) -> None:
      self.ser.close()

   def send_command(self, command: str) -> bool:
      try:
         prepared_command = f"*{command}#".upper().encode()
         self.ser.write(prepared_command)
         return True
      except:
         return False



