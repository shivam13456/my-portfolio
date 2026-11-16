import Image from "next/image";
import { person } from "@/lib/content";

export function Portrait() {
  return (
    <figure className="portrait">
      <div className="frame">
        {person.hasPortrait ? (
          <Image
            src="/portrait.jpg"
            alt="Shivam Tiwari"
            fill
            priority
            sizes="(max-width: 860px) 320px, 360px"
          />
        ) : (
          <div className="monogram" aria-hidden="true">
            ST
          </div>
        )}
      </div>
      <figcaption className="caption">
        <span>Portrait</span>
        <span>{person.name}</span>
      </figcaption>
    </figure>
  );
}
