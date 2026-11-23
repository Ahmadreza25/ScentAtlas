import { notFound, ok } from "@backend/http/responses";
import { getNoteBySlug } from "@backend/repositories/notes";
import { getPerfumesByNote } from "@backend/repositories/perfumes";

/** جزئیات یک نت به‌همراه عطرهایی که آن را در هرم رایحه دارند */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) return notFound("نتی با این شناسه پیدا نشد");

  return ok({ note, perfumes: getPerfumesByNote(note.name) });
}
