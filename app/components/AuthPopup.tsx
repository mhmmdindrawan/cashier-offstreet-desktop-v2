import { Globe, Lock } from "lucide-react";
import { ChangeEvent, createRef, FormEvent, useEffect, useState } from "react";

import axios from "axios";
import Input from "./Input";
import Button from "./Button";
import { Modal } from "./Modal";
import { ConfigProps } from "../ts/interfaces/config.interface";
import { useLocalStorageState } from "ahooks";
import { dangerAlert } from "../libs/SweetAlert";

interface AuthPopupInterface {
  open: boolean;
  onOk: () => void;
  onCancel: () => void;
  onError?: () => void;
}

const AuthPopup = ({ open, onOk, onCancel, onError }: AuthPopupInterface) => {
  const [config, setConfig] = useLocalStorageState<ConfigProps>("config", {
    defaultValue: {},
    listenStorageChange: true,
  });
  const passwordInputRef = createRef<HTMLInputElement>();
  const [credential, setCredential] = useState<{
    server_ip_address?: string;
    username?: string;
    password?: string;
  }>({
    server_ip_address: config?.server_ip_address,
    username: "admin",
  });

  const credentialHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredential({
      ...credential,
      [name]: value,
    });
  };

  const configCredentialHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig({
      ...config,
      [name]: value,
    });

    setCredential({
      ...credential,
      [name]: value,
    });
  };

  const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await axios
      .post(
        `http://${credential.server_ip_address}/api/cashless/logincashless`,
        {
          username: credential.username,
          password: credential.password,
        }
      )
      .then(({ data }) => {
        console.log(data);
        onOk();

        setCredential({
          ...credential,
          password: "",
        });

        console.log(credential);
      })
      .catch(({ response }) => {
        onError && onError();
        console.log(response);
        dangerAlert({
          title: "Gagal",
          text: "Username atau password salah",
        });
      });
  };

  useEffect(() => {
    setCredential({
      ...credential,
      server_ip_address: config?.server_ip_address,
    });
  }, [config?.server_ip_address]);

  useEffect(() => {
    console.log("hihih");
    console.log(passwordInputRef);
    if (open && passwordInputRef.current) {
      console.log("haha");
      setTimeout(() => {
        passwordInputRef.current && passwordInputRef.current.focus();
      }, 200);
    }
  }, [open]);

  return (
    <Modal
      showCancelButton={false}
      showOkButton={false}
      title="Login"
      open={open}
      onCancel={onCancel}
    >
      <form onSubmit={submitHandler}>
        <Input
          name="server_ip_address"
          label="IP Server"
          placeholder="127.0.0.1"
          onChange={configCredentialHandler}
          defaultValue={config?.server_ip_address}
          icon={Globe}
          wrapperClassname="mb-5"
        />
        <Input.Password
          name="password"
          icon={Lock}
          ref={passwordInputRef}
          label="Password"
          onChange={credentialHandler}
          value={credential.password}
          wrapperClassname="mb-5"
        />
        <Button variant="primary" className="w-full">
          Login
        </Button>
      </form>
    </Modal>
  );
};

export { AuthPopup };
