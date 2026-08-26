"use client";

import { FormEvent, useState } from "react";

type StudentRecord = {
  universityNumber: string;
  name: string;
  mark: number;
  maxMark: number;
};

function normalizeUniversityNumber(value: string) {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  return value
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/\D/g, "")
    .slice(0, 12);
}

export default function Home() {
  const [universityNumber, setUniversityNumber] = useState("");
  const [result, setResult] = useState<StudentRecord | null>(null);
  const [message, setMessage] = useState("");
  const [searchedNumber, setSearchedNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const maxMark = result?.maxMark && result.maxMark > 0 ? result.maxMark : 100;
  const scorePercentage = result
    ? Math.min(100, Math.max(0, (result.mark / maxMark) * 100))
    : 0;
  const passed = result ? result.mark / maxMark >= 0.5 : false;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedNumber = normalizeUniversityNumber(universityNumber);

    if (!normalizedNumber) {
      setResult(null);
      setSearchedNumber("");
      setMessage("أدخل الرقم الجامعي أولاً للبحث عن النتيجة.");
      return;
    }

    setSearchedNumber(normalizedNumber);
    setResult(null);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ universityNumber: normalizedNumber }),
      });
      const data = (await response.json()) as {
        student?: StudentRecord;
        error?: string;
      };

      if (response.ok && data.student) {
        setResult(data.student);
        return;
      }

      if (response.status === 404) {
        setMessage(
          "لم نجد نتيجة مرتبطة بهذا الرقم. تأكد من الرقم الجامعي وحاول مرة أخرى.",
        );
        return;
      }

      setMessage("تعذر الاتصال بقاعدة النتائج الآن. حاول مرة أخرى بعد قليل.");
    } catch {
      setMessage("تعذر الاتصال بقاعدة النتائج الآن. تحقق من الإنترنت وحاول مجددًا.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="siteShell">
      <header className="topbar">
        <div className="topbarInner">
          <a className="brand" href="#main-content" aria-label="جامعة الأزهر - غزة، بوابة نتائج الطلبة">
            <span className="brandLogo">
              <img
                src="/al-azhar-university-logo.jpg"
                alt="شعار جامعة الأزهر - غزة"
              />
            </span>
            <span className="brandCopy">
              <strong>جامعة الأزهر - غزة</strong>
              <small>AL-AZHAR UNIVERSITY - GAZA</small>
            </span>
          </a>

          <span className="portalTag">
            <span className="statusDot" aria-hidden="true" />
            بوابة نتائج الطلبة
          </span>
        </div>
      </header>

      <div className="flagLine" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <section className="workspace" id="main-content">
        <section className="lookupPanel" aria-labelledby="lookup-title">
          <div className="panelHeading">
            <img
              className="panelLogo"
              src="/al-azhar-university-logo.jpg"
              alt=""
              aria-hidden="true"
            />
            <div>
              <span className="eyebrow">الخدمات الإلكترونية</span>
              <h1 id="lookup-title">بوابة نتائج الطلبة</h1>
              <p>أدخل رقمك الجامعي للاطلاع على نتيجتك الأكاديمية.</p>
            </div>
          </div>

          <form className="lookupForm" onSubmit={handleSubmit} noValidate>
            <label htmlFor="university-number">الرقم الجامعي</label>
            <div className="inputWrap">
              <input
                id="university-number"
                name="university-number"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="أدخل الرقم الجامعي"
                value={universityNumber}
                onChange={(event) => {
                  setUniversityNumber(normalizeUniversityNumber(event.target.value));
                  if (message) setMessage("");
                }}
                aria-describedby="number-help"
              />
              <span className="inputBadge" aria-hidden="true">#</span>
            </div>
            <div className="formMeta">
              <small id="number-help">يمكنك كتابة الرقم بالأرقام العربية أو الإنجليزية.</small>
            </div>
            <button className="submitButton" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="btnSpinner" aria-hidden="true" />
                  جارٍ البحث...
                </>
              ) : (
                <>
                  عرض النتيجة
                  <span className="btnArrow" aria-hidden="true">←</span>
                </>
              )}
            </button>
            <p className="databaseNote">
              <span aria-hidden="true">✓</span>
              يتم البحث مباشرة في قاعدة النتائج الرسمية.
            </p>
          </form>

          <div className="resultRegion" aria-live="polite" aria-atomic="true">
            {message && (
              <div className="errorMessage" role="alert">
                <span className="messageIcon" aria-hidden="true">!</span>
                <div>
                  <strong>{searchedNumber ? "الرقم غير موجود" : "الرقم مطلوب"}</strong>
                  <p>{message}</p>
                </div>
              </div>
            )}

            {result && (
              <article className="resultCard">
                <div className="resultHeader">
                  <div>
                    <span className="resultKicker">تم العثور على النتيجة</span>
                    <h2>{result.name}</h2>
                    <p>الرقم الجامعي: <bdi>{result.universityNumber}</bdi></p>
                  </div>
                  <span className={"passBadge " + (!passed ? "failed" : "")}>
                    {passed ? "ناجح" : "راسب"}
                  </span>
                </div>

                <div className="resultBody">
                  <div
                    className={"scoreRing " + (passed ? "passed" : "failed")}
                    style={{ "--score": String(scorePercentage * 3.6) + "deg" } as React.CSSProperties}
                    aria-label={"العلامة " + result.mark + " من " + maxMark}
                  >
                    <div>
                      <strong>{result.mark}</strong>
                      <span>من {maxMark}</span>
                    </div>
                  </div>
                </div>
              </article>
            )}
          </div>
        </section>
      </section>

      <footer className="footer">
        <p>© 2026 جامعة الأزهر - غزة</p>
        <p>دائرة القبول والتسجيل</p>
      </footer>
    </main>
  );
}
