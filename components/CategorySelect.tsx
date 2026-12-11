import type { Category } from "@/lib/data";

export function CategorySelect({ cats, value, name = "category_id" }: { cats: Category[]; value?: number; name?: string }) {
  const groups: [string, Category["kind"]][] = [
    ["Revenus", "revenu"],
    ["Dépenses", "depense"],
    ["Hors budget", "transfert"],
  ];
  return (
    <select name={name} defaultValue={value}>
      {groups.map(([label, kind]) => (
        <optgroup key={kind} label={label}>
          {cats
            .filter((c) => c.kind === kind)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}
