import { env } from "cloudflare:workers";

type StudentResultRow = {
  university_number: string;
  full_name: string;
  mark: number;
  max_mark: number;
};

export type PublicStudentResult = {
  universityNumber: string;
  name: string;
  mark: number;
  maxMark: number;
};

export async function findStudentResult(
  universityNumber: string,
): Promise<PublicStudentResult | null> {
  if (!env.DB) {
    throw new Error("The results database is unavailable.");
  }

  const row = await env.DB.prepare(
    "SELECT university_number, full_name, mark, max_mark " +
      "FROM student_results " +
      "WHERE university_number = ? AND active = 1 " +
      "LIMIT 1",
  )
    .bind(universityNumber)
    .first<StudentResultRow>();

  if (!row) return null;

  return {
    universityNumber: row.university_number,
    name: row.full_name,
    mark: row.mark,
    maxMark: row.max_mark,
  };
}
