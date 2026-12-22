export async function exportPdf(html: string): Promise<void> {
  const report = window.open("", "_blank", "width=900,height=800");
  if (!report)
    throw new Error("Permite las ventanas emergentes para abrir el informe.");
  report.document.open();
  report.document.write(html);
  report.document.close();
  report.focus();
  report.addEventListener(
    "load",
    () => report.setTimeout(() => report.print(), 200),
    { once: true },
  );
}
export async function exportJson(
  filename: string,
  value: unknown,
): Promise<void> {
  const blob = new Blob([JSON.stringify(value, null, 2)], {
    type: "application/json",
  });
  const uri = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = uri;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(uri), 1000);
}
