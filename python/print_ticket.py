from  printer import Printer
from time import sleep
import sentry_sdk
from sentry_sdk import capture_exception
sentry_sdk.init(
    dsn="https://4fce389b2c1ad38c432f3c06fd953cdd@o4508911283077120.ingest.de.sentry.io/4508941176733777",
    # Add data like request headers and IP for users,
    # see https://docs.sentry.io/platforms/python/data-management/data-collected/ for more info
    send_default_pii=True,
)
printer = Printer()

printer.set_printer("POS80 Printer(2)")


transaction_codes = [
    "1118527598", "4931077881"]

for transaction_code in transaction_codes:
   printer.print_qrcode(transaction_code)
   sleep(1)