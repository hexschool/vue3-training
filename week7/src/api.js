// 請依 .env.example 建立 .env，Vite 只會把 VITE_ 開頭的變數放進 import.meta.env

export const API_BASE = import.meta.env.VITE_API;
export const API_PATH = import.meta.env.VITE_API_PATH;

// 沒有 .env 時畫面沒有資料也沒有錯誤，所以缺任一個就在主控台提示
if (!API_BASE || !API_PATH) {
  console.warn(
    '讀不到 VITE_API 或 VITE_API_PATH，請確認 .env 已建立、變數名稱與 .env.example 相同',
  );
}
