import { AutoSlider } from "@/components/auto-slider";
import { NoteCard } from "./note-card";
import type { Note } from "../data/notes";

/** اسلایدر «نت‌ها» — چهار کارت در دید با چرخش خودکار و بی‌نهایت */
export function NotesSlider({ notes }: { notes: Note[] }) {
  return (
    <AutoSlider
      ariaLabel="اسلایدر نت‌ها"
      itemBasis="basis-3/4 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
      items={notes.map((note) => ({
        key: note.slug,
        node: <NoteCard note={note} />,
      }))}
    />
  );
}
