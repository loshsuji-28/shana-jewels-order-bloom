import { useState } from "react";
import { Gem } from "lucide-react";

import { cn } from "@/lib/utils";

/** Shows the product photo, or a quiet jewel placeholder when it is missing. */
export function ProductImage({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = src !== null && src !== "" && !failed;
  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden bg-linear-to-br from-cream via-muted to-accent",
        className,
      )}
    >
      <Gem className="size-1/4 max-h-14 max-w-14 text-gold" strokeWidth={0.9} aria-hidden />
      {showImage && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}
