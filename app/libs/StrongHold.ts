// import { Stronghold, Client } from "tauri-plugin-stronghold-api";

// export function generateAppId() {
//   return "xxxx-xxxx-xxxx-xxxx".replace(/x/g, function () {
//     return Math.floor(Math.random() * 16)
//       .toString(16)
//       .toUpperCase();
//   });
// }

// interface InitStrongHoldProps {
//   onSuccess?: (client: Client, stronghold: Stronghold) => void;
//   onError?: (client: Client, stronghold: Stronghold) => void;
// }

// export const initStronghold = async ({
//   onSuccess,
//   onError,
// }: InitStrongHoldProps = {}) => {
//   const { appDataDir } = await import("@tauri-apps/api/path");

//   const vaultPath = `${await appDataDir()}/vault.hold`;
//   const vaultKey = "app-key";
//   const stronghold = await Stronghold.load(vaultPath, vaultKey);

//   let client: Client;
//   const clientName = "internal";

//   try {
//     client = await stronghold.loadClient(clientName);
//     console.log("client", client);
//     onSuccess && onSuccess(client, stronghold);
//   } catch {
//     client = await stronghold.createClient(clientName);
//     console.log("client", client);
//     onError && onError(client, stronghold);
//   }

//   return {
//     stronghold,
//     client,
//   };
// };

// export const getAppId = async (onSuccess: (value: string) => void) => {
//   const appId = generateAppId();
//   const { client } = await initStronghold({
//     onError: async (client, stronghold) => {
//       const store = client.getStore();
//       const data = Array.from(new TextEncoder().encode(appId));
//       await store.insert("app-id", data);
//       await stronghold.save();
//     },
//   });

//   const store = client.getStore();
//   const data = await store.get("app-id");
//   const value = new TextDecoder().decode(new Uint8Array(data || []));

//   if (value) {
//     onSuccess(value);
//   }
// };

// export const readVault = async (key: string) => {
//   const { client } = await initStronghold();
//   const store = client.getStore();
//   const data = await store.get(key);
//   const value = new TextDecoder().decode(new Uint8Array(data || []));
//   return value;
// };

// export const saveVault = async (key: string, value: string) => {
//   const { stronghold, client } = await initStronghold();
//   const store = client.getStore();
//   const data = Array.from(new TextEncoder().encode(value));
//   await store.insert(key, data);
//   await stronghold.save();
// };
