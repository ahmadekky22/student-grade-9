import { findStudentResult } from "../../../db/student-results";

const responseHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: responseHeaders,
  });
}

function normalizeUniversityNumber(value: unknown) {
  if (typeof value !== "string") return "";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  return value
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/\D/g, "")
    .slice(0, 12);
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: responseHeaders });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { universityNumber?: unknown };
    const universityNumber = normalizeUniversityNumber(
      payload.universityNumber,
    );

    if (universityNumber.length < 4) {
      return jsonResponse({ error: "invalid_university_number" }, 400);
    }

    const student = await findStudentResult(universityNumber);

    if (!student) {
      return jsonResponse({ error: "result_not_found" }, 404);
    }

    return jsonResponse({ student });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const databaseUnavailable =
      message.includes("database is unavailable") ||
      message.includes("no such table");

    return jsonResponse(
      {
        error: databaseUnavailable
          ? "results_database_unavailable"
          : "unexpected_error",
      },
      databaseUnavailable ? 503 : 500,
    );
  }
}
