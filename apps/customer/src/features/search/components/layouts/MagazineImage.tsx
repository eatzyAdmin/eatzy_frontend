import { ImageWithFallback } from "@repo/ui";
import { Utensils } from "@repo/ui/icons";

type MagazineImageProps = {
  src?: string;
  alt: string;
  className?: string;
  sizes?: string;
};

export default function MagazineImage({ src, alt, className, sizes = "(max-width: 767px) 100vw, 50vw" }: MagazineImageProps) {
  if (!src?.trim()) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-stone-50 to-amber-50">
        <Utensils aria-hidden="true" className="h-1/4 max-h-14 w-1/4 max-w-14 text-stone-300" strokeWidth={1.4} />
      </div>
    );
  }

  return <ImageWithFallback src={src} alt={alt} fill sizes={sizes} className={className} />;
}
