
import win32print
from interfaces import ConnectionStatus
from utils.number_util import format_rupiah
import sentry_sdk
from sentry_sdk import capture_exception
sentry_sdk.init(
    dsn="https://4fce389b2c1ad38c432f3c06fd953cdd@o4508911283077120.ingest.de.sentry.io/4508941176733777",
    # Add data like request headers and IP for users,
    # see https://docs.sentry.io/platforms/python/data-management/data-collected/ for more info
    send_default_pii=True,
)
GS = chr(29)
ESC = chr(27)
CUT_PAPER = GS + "V" + chr(1)

def center_text(text):
    return ESC + "a" + chr(1) + text + "\n"

def left_text(text):
    return ESC + "a" + chr(0) + text + "\n"

def move_print_head(lines):
    return ESC + "d" + chr(lines)


class Printer:
    def __init__(self):
        self.__PRINTER_NAME: str
        self.content_page: str

        self.headers: list[str] = [None] * 3
        self.footers: list[str] = [None] * 3

        self.status: ConnectionStatus = "inactive"

    def set_printer(self, printer_name: str):
        self.__PRINTER_NAME = printer_name
        win32print.OpenPrinter(self.__PRINTER_NAME)

    def set_template(self,
                     header_1: str = None,
                     header_2: str = None,
                     header_3: str = None,
                     footer_1: str = None,
                     footer_2: str = None,
                     footer_3: str = None):

        self.headers = [header_1, header_2, header_3]
        self.footers = [footer_1, footer_2, footer_3]

    def setup_cash_page(self,
                        police_number: str,
                        transaction_code: str,
                        check_in: str,
                        check_out: str,
                        rate: str,
                        duration: str,
                        staff: str,
                        is_reprint: bool = False):
        headers = ""
        for h in self.headers:
            if h:
                headers += center_text(h)

        footers = ""
        for h in self.footers:
            if h:
                footers += center_text(h)

        content = (
            headers +
            center_text("-"*32) +
            center_text(staff.upper()) +
            center_text(f"Kode Transaksi : {transaction_code}") +
            center_text(f"IN:{check_in}") +
            center_text(f"OUT:{check_out}") +
            center_text("-"*32) +
            left_text(f"No. Plat    : {police_number.upper()}") +
            left_text(f"Durasi      : {duration}") +
            left_text(f"Tarif       : {format_rupiah(rate)}") +
            center_text("-"*32) +
            footers+
            move_print_head(2) +
            CUT_PAPER
        )

        if is_reprint:
            content = center_text("RE-PRINT STRUK") + content

        self.content_page = content

    def setup_page(self,
                   transaction_id: str,
                   check_in: str,
                   check_out: str,
                   rate: int,
                   bank: str,
                   tid: str,
                   mid: str,
                   card_number: str,
                   beginning_balance: int,
                   ending_balance: int,
                   police_number: str,
                   duration: str,
                   staff: str, 
                   is_reprint: bool = False):

        # The content to print
        headers = ""
        for h in self.headers:
            if h:
                headers += center_text(h)

        footers = ""
        for h in self.footers:
            if h:
                footers += center_text(h)

        content = (
            headers +
            center_text("-"*48) +
            center_text(staff.upper()) +
            center_text(f"Kode Transaksi : {transaction_id}") +
            center_text(f"IN:{check_in} - OUT:{check_out}") +
            left_text(f"No. Plat          : {police_number.upper()}") +
            left_text(f"Durasi            : {duration}") +
            left_text(f"Tarif             : {format_rupiah(rate)}") +
            center_text("-"*48) +
            center_text("INFORMASI KARTU UANG ELEKTRONIK") +
            left_text(f"Bank              : {bank}") +
            left_text(f"No. Kartu         : {card_number}") +
            left_text(f"Saldo Awal        : {format_rupiah(beginning_balance)}") +
            left_text(f"Saldo Akhir       : {format_rupiah(ending_balance)}") +
            left_text(f"TID               : {tid}") +
            left_text(f"MID               : {mid}") +
            center_text("-"*48) +
            footers +
            move_print_head(5) +
            CUT_PAPER
        )

        if is_reprint:
            content = center_text("RE-PRINT STRUK") + content

        self.content_page = content

    def generate_qrcode(self, data: str) -> str:
        store_len = len(data) + 3
        store_pL = store_len % 256
        store_pH = store_len // 256

        # Store QR code data
        qr_code_command = (
            ESC + "a" + chr(1) +  # Center alignment
            # Model 2
            GS + "(k" + chr(4) + chr(0) + chr(49) + chr(65) + chr(50) + chr(0) +
            GS + "(k" + chr(3) + chr(0) + chr(49) + chr(67) + chr(9) +  # Size 7
            # Error correction level L
            GS + "(k" + chr(3) + chr(0) + chr(49) + chr(69) + chr(48) +
            # Store data
            GS + "(k" + chr(store_len % 256) + chr(store_len // 256) + chr(49) + chr(80) + chr(48) + data +
            GS + "(k" + chr(3) + chr(0) + chr(49) + \
            chr(81) + chr(48)  # Print QR code
        )
        return qr_code_command

    def print_qrcode(self, data: str):
        qr_code_image = self.generate_qrcode(data)
        content = (ESC + "a" + chr(1) + data + "\n" +
                   qr_code_image + "\n" +
                   move_print_head(5) +
                   CUT_PAPER)
        
        self.content_page = content
        self.start_printing()

    def start_printing(self):
        printer = win32print.OpenPrinter(self.__PRINTER_NAME)
        win32print.StartDocPrinter(printer, 1, ("Test Print", None, "RAW"))
        win32print.StartPagePrinter(printer)

        # Print the content
        win32print.WritePrinter(printer, self.content_page.encode('latin-1'))

        win32print.EndPagePrinter(printer)
        win32print.EndDocPrinter(printer)
        win32print.ClosePrinter(printer)
