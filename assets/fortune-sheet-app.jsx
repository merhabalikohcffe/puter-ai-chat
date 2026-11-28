import React, { useCallback, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Workbook } from "@fortune-sheet/react";
import {
  FortuneExcelHelper,
  importToolBarItem,
  exportToolBarItem,
} from "@corbe30/fortune-excel";
import "@fortune-sheet/react/dist/index.css";

const STORAGE_KEY = "puterchat.fortune-sheet.v1";

function initialSheets() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(value) && value.length) return value;
  } catch (_) {}
  return [{ name: "Sayfa1" }];
}

function SheetApp() {
  const [sheets, setSheets] = useState(initialSheets);
  const [renderKey, setRenderKey] = useState(0);
  const sheetRef = useRef(null);
  const customToolbarItems = useMemo(
    () => [importToolBarItem(), exportToolBarItem()],
    []
  );

  const persistSheets = useCallback((nextSheets) => {
    if (!Array.isArray(nextSheets) || !nextSheets.length) return;
    setSheets(nextSheets);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSheets));
      const label = document.getElementById("fortune-save-state");
      if (label) label.textContent = "Bu tarayıcıya kaydedildi";
    } catch (_) {
      const label = document.getElementById("fortune-save-state");
      if (label) label.textContent = "Tarayıcı alanı dolu; dışa aktarın";
    }
  }, []);

  return (
    <>
      <FortuneExcelHelper
        setKey={setRenderKey}
        setSheets={persistSheets}
        sheetRef={sheetRef}
        config={{
          import: { xlsx: true, csv: true },
          export: { xlsx: true, csv: true },
        }}
      />
      <Workbook
        key={renderKey}
        ref={sheetRef}
        data={sheets}
        allowEdit
        showToolbar
        showFormulaBar
        showSheetTabs
        onChange={persistSheets}
        customToolbarItems={customToolbarItems}
        style={{ width: "100%", height: "100%" }}
      />
    </>
  );
}

let mounted = false;
function mountSheet() {
  if (mounted) {
    window.dispatchEvent(new Event("resize"));
    return;
  }
  const host = document.getElementById("fortune-sheet-root");
  if (!host) return;
  mounted = true;
  document.getElementById("fortune-new-book")?.addEventListener("click", () => {
    if (!window.confirm("Yeni kitap oluşturulsun mu? Bu tarayıcıda kaydedilmiş tablo silinir.")) return;
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  });
  createRoot(host).render(<SheetApp />);
  requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
}

window.addEventListener("fortune-sheet-activate", mountSheet);
if (document.getElementById("view-sheet")?.classList.contains("on")) mountSheet();
