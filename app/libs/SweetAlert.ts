import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { ReactSweetAlertOptions } from "sweetalert2-react-content";
import colors from "tailwindcss/colors";

interface ConfirmProps extends ReactSweetAlertOptions {
  onOk?: () => void;
  onCancel?: () => void;
}

interface BasicProps extends ReactSweetAlertOptions {
  onOk?: () => void;
}

export const TimerAlert = ({
  icon = "error",
  timer = 3500,
  ...props
}: ReactSweetAlertOptions) => {
  const MySwal = withReactContent(Swal);
  MySwal.fire({
    icon: icon,
    timer: timer,
    timerProgressBar: true,
    didOpen: () => {
      Swal.showLoading();
    },
    ...props,
  });
};

export const swalAlert = (props: ReactSweetAlertOptions) => {
  const MySwal = withReactContent(Swal);
  MySwal.fire(props);
};

export const confirmAlert = ({
  onOk,
  onCancel,
  icon = "warning",
  cancelButtonColor = "#2A50D9",
  confirmButtonColor = "#F90E68",
  confirmButtonText = "Ya, Konfirmasi",
  cancelButtonText = "Batal",
  ...props
}: ConfirmProps) => {
  const MySwal = withReactContent(Swal);

  MySwal.fire({
    icon: icon,
    showCancelButton: true,
    reverseButtons: true,
    focusCancel: true,
    confirmButtonText: confirmButtonText,
    cancelButtonText: cancelButtonText,
    cancelButtonColor: cancelButtonColor,
    confirmButtonColor: confirmButtonColor,
    ...props,
  }).then((result) => {
    if (result.isConfirmed) {
      onOk && onOk();
    } else {
      onCancel && onCancel();
    }
  });
};

export const succesAlert = ({
  onOk,
  icon = "success",
  iconColor = "#2A50D9",
  confirmButtonColor = "#2A50D9",
  confirmButtonText = "Oke",
  background = "#ADADCF",
  color = "#1B1A55",
  ...props
}: BasicProps) => {
  const MySwal = withReactContent(Swal);

  MySwal.fire({
    icon: icon,
    confirmButtonText: confirmButtonText,
    confirmButtonColor: confirmButtonColor,
    iconColor: iconColor,
    color: color,
    background: background,
    ...props,
  }).then((result) => {
    if (result.isConfirmed) {
      onOk && onOk();
    }
  });
};

export const dangerAlert = ({
  onOk,
  icon = "error",
  confirmButtonColor = "#F90E68",
  confirmButtonText = "Oke",
  iconColor ="#F90E68",
  background = "#ADADCF",
  color = "#1B1A55",
  ...props
}: BasicProps) => {
  const MySwal = withReactContent(Swal);

  MySwal.fire({
    icon: icon,
    confirmButtonText: confirmButtonText,
    confirmButtonColor: confirmButtonColor,
    iconColor: iconColor,
    background: background,
    color: color,
    ...props,
  }).then((result) => {
    if (result.isConfirmed) {
      onOk && onOk();
    }
  });
};

export const dangerToast = ({...props}: BasicProps) => {
  dangerAlert({
    timer: 2000,
    showConfirmButton: false,
    timerProgressBar: true,
    position: "top",
    toast: true,
    ...props
  })
}
