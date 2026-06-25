import { useEffect, useState } from "react";

const sources = (name: string, size: number) => {
  const n = encodeURIComponent(name || "Steve");
  return [
    `https://mc-heads.net/avatar/${n}/${size}`,
    `https://minotar.net/helm/${n}/${size}.png`,
    `https://crafatar.com/avatars/8667ba71-b85a-4004-af54-457a9734eed7?size=${size}&overlay`, // Steve fallback
  ];
};

type Props = {
  name?: string;
  url?: string;
  size?: number;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
};

export function SkinAvatar({ name = "Steve", url, size = 64, alt, className, style }: Props) {
  const chain = url ? [url, ...sources(name, size)] : sources(name, size);
  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [url, name]);
  return (
    <img
      src={chain[idx]}
      alt={alt ?? name}
      className={className}
      style={{ imageRendering: "pixelated", ...style }}
      onError={() => setIdx((i) => (i < chain.length - 1 ? i + 1 : i))}
      loading="lazy"
    />
  );
}
