/**
 * First-load brand wipe: a 10×6 grid of ink tiles that peels away diagonally
 * (pure CSS, ~0.6s). Skipped under prefers-reduced-motion and harmless without JS.
 */
export function PageWipe() {
  const cols = 10;
  const rows = 6;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push(
        <span key={`${r}-${c}`} style={{ ["--d" as string]: `${(c + r) * 10}ms` }} />,
      );
    }
  }
  return (
    <div className="page-wipe" aria-hidden="true">
      {cells}
    </div>
  );
}
