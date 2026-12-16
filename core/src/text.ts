/**
 * 增幅、角色強化和名詞解釋的說明文字處理，規則見 spec/rules.md。
 * - `{n}`（n 是數字）換成 param[n]，沒有的編號原樣保留
 * - 非數字的佔位字（例如 {TA}）原樣保留
 * - 移除所有 <...> 標籤，保留標籤包住的文字
 */
export function renderText(desc: string, param: string[]): string {
  const filled = desc.replace(/\{(\d+)\}/g, (whole, n: string) => {
    const i = Number(n);
    return i < param.length ? String(param[i]) : whole;
  });
  return filled.replace(/<\/?[A-Za-z][^<>]*>/g, "");
}
