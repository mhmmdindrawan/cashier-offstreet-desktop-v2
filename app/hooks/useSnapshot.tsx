import axios from "axios";
import { useEffect } from "react";

const useSnapshot = ({
  setSnapshot,
}: {
  setSnapshot: (url: string) => void;
}) => {
  useEffect(() => {
    const getSnapshot = async () => {
      axios
        .get("http://127.0.0.1:5003/snapshot", {
          responseType: "blob",
        })
        .then((res) => {
          const url = URL.createObjectURL(res.data);
          setSnapshot(url);
        })
        .catch((err) => {
          console.log(err);
        });
    };

    const intervalId = setInterval(() => {
      getSnapshot();
    }, 1000); // 2000 milliseconds = 2 seconds
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, [setSnapshot]);
};

export default useSnapshot