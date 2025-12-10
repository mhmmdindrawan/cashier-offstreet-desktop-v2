"use client";
import { useEffect } from "react";
import { invoke } from "@tauri-apps/api/tauri";
import { listen } from "@tauri-apps/api/event";

const DevtoolsContextMenu: React.FC = () => {
  useEffect(() => {
    let unlistenBack: (() => void) | undefined;
    let unlistenRefresh: (() => void) | undefined;
    let unlistenSaveAs: (() => void) | undefined;
    let unlistenPrint: (() => void) | undefined;
    let unlistenInspect: (() => void) | undefined;

    const handler = async (e: MouseEvent) => {
      e.preventDefault();
      try {
        unlistenBack = await listen("ctx_back", () => {
          if (window.history.length > 1) window.history.back();
        });
        unlistenRefresh = await listen("ctx_refresh", () => {
          window.location.reload();
        });
        unlistenSaveAs = await listen("ctx_save_as", async () => {
          try {
            const { save } = await import("@tauri-apps/api/dialog");
            const { writeTextFile } = await import("@tauri-apps/api/fs");
            const path = await save({
              defaultPath: "cashier.html",
              filters: [{ name: "HTML", extensions: ["html"] }],
            });
            if (path) {
              const html = document.documentElement.outerHTML;
              await writeTextFile(path, html);
            }
          } catch (err) {
            console.error(err);
          }
        });
        unlistenPrint = await listen("ctx_print", () => {
          window.print();
        });
        unlistenInspect = await listen("ctx_inspect", () => {
          invoke("open_devtools").catch(() => {});
        });

        await invoke("plugin:context_menu|show_context_menu", {
          items: [
            { label: "Back", disabled: window.history.length <= 1, event: "ctx_back" },
            { label: "Refresh", event: "ctx_refresh", shortcut: "Ctrl+R" },
            { label: "Save as", event: "ctx_save_as" },
            { label: "Print", event: "ctx_print", shortcut: "Ctrl+P" },
            { label: "Inspect", event: "ctx_inspect" },
          ],
        });
      } catch (err) {
        console.error("Context menu plugin error", err);
      }
    };

    window.addEventListener("contextmenu", handler);
    return () => {
      window.removeEventListener("contextmenu", handler);
      unlistenBack && unlistenBack();
      unlistenRefresh && unlistenRefresh();
      unlistenSaveAs && unlistenSaveAs();
      unlistenPrint && unlistenPrint();
      unlistenInspect && unlistenInspect();
    };
  }, []);
  return null;
};

export default DevtoolsContextMenu;
