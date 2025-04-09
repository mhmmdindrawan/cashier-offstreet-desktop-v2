import socketio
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
class SocketIOApp:
   def __init__(self, access_token="Anonymous"):
      self.__access_token = access_token
      self.sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
      self.sio_app = socketio.ASGIApp(self.sio)
      self.register_events()

   def register_events(self):
      self.sio.on('connect', self.connect)
      self.sio.on('disconnect', self.disconnect)
      self.sio.on('message', self.message)

   async def connect(self, sid, environ, auth):
      # authorization_header = environ.get('HTTP_AUTHORIZATION')
      print(f'Client {sid} connected with auth {auth}')

      # if authorization_header:
      #    if authorization_header == self.__access_token:
      #          print(f'Client {sid} connected with auth {authorization_header}')
      #    else:
      #          print(f'Unauthorized client {sid} connected')
      #          await self.sio.disconnect(sid)
      # else:
      #    print(f'Unauthorized client {sid} connected')
      #    await self.sio.disconnect(sid)

   async def disconnect(self, sid):
      print(f'Client {sid} disconnected')

   async def message(self, sid, data):
        print(f'Received message from {sid}: {data}')
        await self.sio.emit("message", {"data": data})  

