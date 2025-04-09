import locale

def format_rupiah(amount: float) -> str:
    # Set locale to Indonesian
    locale.setlocale(locale.LC_ALL, 'id_ID.UTF-8')

    # Format the number to Rupiah
    return locale.currency(amount, grouping=True)