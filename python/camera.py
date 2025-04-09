from interfaces import ConnectionStatus 
import sentry_sdk
from sentry_sdk import capture_exception
sentry_sdk.init(
    dsn="https://4fce389b2c1ad38c432f3c06fd953cdd@o4508911283077120.ingest.de.sentry.io/4508941176733777",
    # Add data like request headers and IP for users,
    # see https://docs.sentry.io/platforms/python/data-management/data-collected/ for more info
    send_default_pii=True,
)
class Camera:
    def __init__(self) -> None:
        self.__rtsp_source = None
        self.camera = None
        self.ip_address: str

        self.status: ConnectionStatus = 'inactive'


    def set_config(self, ip_address: str) -> None:
        self.ip_address = ip_address
        username = "admin"
        password = "Admin123"
        
        self.__rtsp_source = f"rtsp://{username}:{password}@{ip_address}/cam/realmonitor?channel=1&subtype=0"

    # def start(self) -> bool:
    #     self.camera = cv2.VideoCapture(self.__rtsp_source)
    #     success, _ = self.camera.read()
    #     if not success:
    #         raise Exception("401 camera unauthorized")

    # def frames(self) -> bytes:
    #     try:
    #         self.camera = cv2.VideoCapture(self.__rtsp_source)
    #         while True:
    #             success, frame = self.camera.read()  # read the camera frame
    #             if not success:
    #                 break
    #             else:
    #                 ret, buffer = cv2.imencode('.jpeg', frame)
    #                 frame = buffer.tobytes()
    #                 yield (b'--frame\r\n'
    #                        b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
    #     except Exception as e:
    #         print("from frame", e)

    def __del__(self) -> None:
        if self.camera is not None:
            self.camera.release()