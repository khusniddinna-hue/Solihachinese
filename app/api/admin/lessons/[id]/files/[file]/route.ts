import { db } from "@/lib/db";
import { lessonFiles } from "@/lib/lessons";
import { adminRoute, intParam } from "@/lib/route";
import { deleteFiles } from "@/lib/storage";

export const DELETE = adminRoute(async ({ params }) => {
  const id = intParam(params.id);
  const [old] = await db()<{ key: string }[]>`delete from lesson_files where id = ${intParam(params.file)} and lesson_id = ${id} returning key`;
  if (old) await deleteFiles([old.key]);
  return lessonFiles(id);
});
