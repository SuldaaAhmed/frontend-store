import Link from "next/link";
import { formatQuantity } from "@/lib/formatters";

type Line = {
  id: string;
  productId: string;
  product?: { name: string; unit?: string };
  quantity: number;
  bonusQuantity?: number;
  bonusReason?: string | null;
  note?: string | null;
};

export function StockProductLines({ lines }: { lines: Line[] }) {
  const total = lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b text-muted-foreground">
          <th className="py-2">Product</th>
          <th className="text-right">Qty</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {lines.map(line => (
          <tr key={line.id}>
            <td className="py-3 pr-3 wrap-anywhere">
              <Link className="font-medium hover:text-primary" href={`/products/${line.productId}`}>
                {line.product?.name ?? line.productId}
              </Link>
              {line.note && <p className="text-xs text-muted-foreground">{line.note}</p>}
            </td>
            <td className="text-right whitespace-nowrap tabular-nums">
              {formatQuantity(line.quantity, line.product?.unit)}
              {!!line.bonusQuantity && <p className="text-xs text-muted-foreground">{line.quantity - line.bonusQuantity} sale + {line.bonusQuantity} bonus{line.bonusReason ? ` ? ${line.bonusReason}` : ""}</p>}
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot className="border-t font-semibold">
        <tr><th className="pt-3">Total</th><td className="pt-3 text-right tabular-nums">{formatQuantity(total)}</td></tr>
      </tfoot>
    </table>
  );
}
