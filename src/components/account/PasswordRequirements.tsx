import { Check, Circle } from "lucide-react";
import { PASSWORD_MIN_LENGTH, passwordChecklist } from "@/lib/account/schemas";

export function PasswordRequirements({ password }: { password: string }) {
  const checks = passwordChecklist(password);
  const items = [
    { ok: checks.minLength, label: `Pelo menos ${PASSWORD_MIN_LENGTH} caracteres` },
    { ok: checks.hasLetter, label: "Ao menos uma letra" },
    { ok: checks.hasNumber, label: "Ao menos um número" },
  ];

  return (
    <ul className="space-y-1 text-xs text-muted-foreground" aria-label="Requisitos da senha">
      {items.map((item) => (
        <li key={item.label} className={`flex items-center gap-1.5 ${item.ok ? "text-win" : ""}`}>
          {item.ok ? <Check size={13} aria-hidden /> : <Circle size={11} aria-hidden />}
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}