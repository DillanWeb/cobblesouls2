import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Player } from "@/lib/store";
import { SkinAvatar } from "@/components/SkinAvatar";

export function PlayerPicker({
  value,
  onChange,
  players,
  placeholder = "— Vazio —",
}: {
  value: string | null;
  onChange: (id: string | null) => void;
  players: Player[];
  placeholder?: string;
}) {
  return (
    <Select
      value={value ?? "__empty__"}
      onValueChange={(v) => onChange(v === "__empty__" ? null : v)}
    >
      <SelectTrigger className="h-10 bg-input border-border/60">
        <SelectValue placeholder={placeholder}>
          <PickerLabel id={value} players={players} placeholder={placeholder} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-72">
        <SelectItem value="__empty__">
          <span className="text-muted-foreground text-xs">— Vazio —</span>
        </SelectItem>
        {players.map((p) => (
          <SelectItem key={p.id} value={p.id}>
            <span className="inline-flex items-center gap-2">
              <img
                src={store.avatar(p)}
                alt=""
                className="h-5 w-5 rounded-sm"
                style={{ imageRendering: "pixelated" }}
              />
              <span className="text-xs">{p.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PickerLabel({
  id,
  players,
  placeholder,
}: {
  id: string | null;
  players: Player[];
  placeholder: string;
}) {
  const p = id ? players.find((x) => x.id === id) : null;
  if (!p) return <span className="text-muted-foreground text-xs">{placeholder}</span>;
  return (
    <span className="inline-flex items-center gap-2">
      <img
        src={store.avatar(p)}
        alt=""
        className="h-5 w-5 rounded-sm"
        style={{ imageRendering: "pixelated" }}
      />
      <span className="text-xs">{p.name}</span>
    </span>
  );
}
