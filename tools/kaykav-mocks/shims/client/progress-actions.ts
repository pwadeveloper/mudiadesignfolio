export async function setLessonCompletion(input: { lessonId: string; completed: boolean }) {
  await new Promise((r) => setTimeout(r, 350));
  return { ok: true, completed: input.completed, certificate: null };
}
