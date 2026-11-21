import Image from "next/image";
import Link from "next/link";
import type { Note } from "../data/notes";

/** کارت نت: عکس دایره‌ای (یا حرف اول در نبود عکس) + نام فارسی/انگلیسی + لینک جزئیات */
export function NoteCard({ note }: { note: Note }) {
  return (
    <Link
      href={note.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group bg-card block h-full rounded-2xl border p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      aria-label={`اطلاعات بیشتر درباره نت ${note.name}`}
    >
      <div className="bg-secondary/50 mx-auto flex size-32 items-center justify-center overflow-hidden rounded-full">
        {note.image ? (
          <Image
            src={note.image}
            alt={`نت ${note.name}`}
            width={128}
            height={128}
            className="size-full rounded-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="text-primary text-4xl font-black">{note.name.charAt(0)}</span>
        )}
      </div>
      <h3 className="mt-5 font-bold">{note.name}</h3>
      <p dir="ltr" className="text-muted-foreground mt-1 text-sm">
        {note.englishName}
      </p>
      <span className="text-primary mt-3 inline-block text-sm underline-offset-4 group-hover:underline">
        اطلاعات بیشتر
      </span>
    </Link>
  );
}
