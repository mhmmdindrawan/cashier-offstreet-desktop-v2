from typing import List, TypedDict
import subprocess
from utils.inidcator import Indicator

from fastapi import FastAPI, Form
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from aino import Aino, DebitTransactionException
from server import Server
from printer import Printer
from barrier import Barrier

from utils.network import error_response, success_response, default_response, ip_check
from fastapi import FastAPI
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

app = FastAPI()

aino = Aino()
server = Server()
pos_printer = Printer()
barrier = Barrier()

indicator = Indicator()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def hello_world():
    return


@app.post("/initialization")
def initialization(
    cam_ip_address: str = Form(None),
    aino_port: str = Form(None),
    pos_id: str = Form(None),
    printer_name: str = Form(None),
    barrier_gate_port: str = Form(None),
    header_1: str = Form(None),
    header_2: str = Form(None),
    header_3: str = Form(None),
    footer_1: str = Form(None),
    footer_2: str = Form(None),
    footer_3: str = Form(None),
):


    class ErrorType(TypedDict):
        code: str
        status: str
        message: str

    errors: List[ErrorType] = []

    # * camera part
    if cam_ip_address:
        #! ip check
        if not ip_check(cam_ip_address, 554):
            indicator.cam = "disabled"
            errors.append({"code": 404, "status": "camera not found",
                          "message": "camera ip address not found"})

        else:
            indicator.cam = "enabled"
    else:
        indicator.cam = "none"

    # * barrier part
    if(barrier_gate_port):
        try:
            barrier.set_config(port=barrier_gate_port)
            barrier.start_serial()
            indicator.barrier = "enabled"
        except Exception as e:
            indicator.barrier = "disabled"
            errors.append(
                {"code": 403, "status": "barrier error", "message": str(e)})

    # * aino part
    if aino_port and pos_id:
        try:
            aino.set_config(port=aino_port, pos_id=pos_id)
            aino.start_serial()
            indicator.payment = "enabled"

        except Exception as e:
            indicator.payment = "disabled"
            errors.append(
                {"code": 402, "status": "aino error", "message": str(e)})

    else:
        indicator.payment = "none"

    # * printer part
    if printer_name:
        try:
            pos_printer.set_printer(printer_name)
            pos_printer.set_template(
                header_1=header_1,
                header_2=header_2,
                header_3=header_3,
                footer_1=footer_1,
                footer_2=footer_2,
                footer_3=footer_3,
            )

            indicator.printer = "enabled"

        except Exception as e:
            indicator.printer = "disabled"
            errors.append(
                {"code": 405, "status": "printer error", "message": str(e)})

    else:
        indicator.printer = "none"

    form_data = {
        "cam_ip_address": cam_ip_address,
        "aino_port": aino_port,
        "pos_id": pos_id,
        "printer_name": printer_name,
        "barrier_gate_port": barrier_gate_port,

        "header_1": header_1,
        "header_2": header_2,
        "header_3": header_3,
        "footer_1": footer_1,
        "footer_2": footer_2,
        "footer_3": footer_3,

        "status": indicator.get()
    }

    if errors != []:
        error = errors[0]
        return default_response(code=error["code"], status=error["status"], message=error["message"], data=form_data)

    return success_response(code=200, status="success", message="Berhasil terkoneksi", data=form_data)


@app.get("/balance-check")
def balance_check():
    try:
        status, data = aino.balance_check()
        return success_response(200, status, "Balance check has successfully", data)

    except Exception as e:
        return error_response(code=400, status="Error", message=str(e))


@app.get("/csn-check")
def csn_check():
    try:
        status, data = aino.csn_check()
        return success_response(200, status, "CSN check has successfully", data)

    except CsnCheckException as e:
        status = str(e.status)
        data = {
            "response_as_hex": e.response_as_hex
        }
        print("from app csn check", e)

        return error_response(code=400, status=status, message="Failed csn check")

    except Exception as e:
        return error_response(code=400, status="Error", message=str(e))


@app.post("/debit-transaction")
def debit_transaction(amount: int = Form()):
    try:
        status, data = aino.debit_transaction(amount)
        return success_response(200, status, "Debit transaction has successfully", data)
    except DebitTransactionException as e:
        status = str(e.status)
        data = {
            "amount": e.amount,
            "response_as_hex": e.response_as_hex
        }
        print(e)

        return error_response(code=400, status=status, message="Failed debit transaction", data=data)

    except Exception as e:
        return error_response(code=400, status="Error", message=str(e))

@app.post("/parse-hex")
def parse_hex(hex_string: str = Form()):
    try:
        data = aino.parse_transaction_data(hex_string)
        return success_response(200, "success", "Parse hex has successfully", data)
    except Exception as e:
        return error_response(code=400, status="Error", message=str(e))

@app.post("/print-receipt")
def print_receipt(
    type: str = Form(),
    transaction_id: str = Form(),
    police_number: str = Form(),
    check_in: str = Form(),
    check_out: str = Form(),
    rate: int = Form(),
    staff: str = Form(),
    duration: str = Form(None),
    bank: str = Form(None),
    tid: str = Form(None),
    mid: str = Form(None),
    card_number: str = Form(None),
    beginning_balance: int = Form(None),
    ending_balance: int = Form(None),
    is_reprint: bool = Form(None),
):
    try:

        if type == "unik":
            pos_printer.setup_page(
                transaction_id=transaction_id,
                check_in=check_in,
                check_out=check_out,
                rate=rate,
                bank=bank,
                tid=tid,
                mid=mid,
                beginning_balance=beginning_balance,
                ending_balance=ending_balance,
                card_number=card_number,
                duration=duration,
                police_number=police_number,
                staff=staff,
                is_reprint=is_reprint
            )
        
        elif type == "cash":
            pos_printer.setup_cash_page(
                transaction_code=transaction_id,
                check_in=check_in,
                check_out=check_out,
                rate=rate,
                duration=duration,
                staff=staff,
                police_number=police_number,
                is_reprint=is_reprint
            )
        
        elif type == "qris":
            pos_printer.setup_cash_page(
                transaction_code=transaction_id,
                check_in=check_in,
                check_out=check_out,
                rate=rate,
                duration=duration,
                staff=staff,
                police_number=police_number,
                is_reprint=is_reprint
            )

        pos_printer.start_printing()
        return success_response(200, "success", "print receipt successfully")

    except Exception as e:
        return error_response(code=400, status="Error", message=str(e))


@app.post("/print-qrcode")
def print_qrcode(qr_code: str = Form()):
    try:
        pos_printer.print_qrcode(qr_code)
        return success_response(200, "success", "print qrcode successfully")

    except Exception as e:
        return error_response(code=400, status="Error", message=str(e))

@app.post("/open-gate")
def open_gate():
    opened_gate = barrier.send_command("trig1")
    if opened_gate:
        return success_response(200, "success", "open gate successfully")

    return error_response(code=400, status="Error", message="Failed to open gate")


@app.get("/kill")
def kill_server():
    process_name = "CashierService.exe"
    result = subprocess.run(f"taskkill /f /im {process_name}", shell=True)
    if result.returncode == 0:
        print(f"Instance deletion successful: {process_name}")
    else:
        print("Error occurred while deleting the instance.")


# @app.get("/snapshot")
# async def get_snapshot(channel: int = 1, subtype: int = 0):
#     url = f"http://{cam.ip_address}/onvifsnapshot/media_service/snapshot?channel={channel}&subtype={subtype}"
#     auth = DigestAuth("admin", "Admin123")

#     try:
#         async with httpx.AsyncClient() as client:
#             response = await client.get(url, auth=auth)
#             response.raise_for_status()

#             # Create a BytesIO stream from the binary response content
#             image_stream = io.BytesIO(response.content)

#             # Return the image as a StreamingResponse
#             return StreamingResponse(image_stream, media_type="image/jpeg")

#     except httpx.HTTPStatusError as e:
#         raise HTTPException(status_code=e.response.status_code,
#                             detail=f"Error fetching snapshot: {e.response.text}")


if __name__ == '__main__':
    uvicorn.run(app, port=5003)
