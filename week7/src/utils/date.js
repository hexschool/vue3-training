// 課程 API 的 due_date 是秒數，input type="date" 的值是 YYYY-MM-DD；兩個函式都用本地時間換算

export const toDateString = (seconds) => {
  const date = new Date(seconds * 1000);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

// 有時間、沒有時區的字串會當成本地時間；存成那一天的 23:59:59，到期日當天整天都有效
export const toDueDate = (dateString) =>
  Math.floor(new Date(`${dateString}T23:59:59`).getTime() / 1000);
