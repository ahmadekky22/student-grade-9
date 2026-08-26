const API_URL =
  "https://student-results-palestine.sha1987.chatgpt.site/api/results";

const form = document.querySelector("#lookup-form");
const input = document.querySelector("#university-number");
const resultRegion = document.querySelector("#result-region");
const submitButton = form.querySelector(".submitButton");

function normalizeUniversityNumber(value) {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  return value
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/\D/g, "")
    .slice(0, 12);
}

function showError(title, message) {
  resultRegion.innerHTML = "";

  const wrapper = document.createElement("div");
  wrapper.className = "errorMessage";
  wrapper.setAttribute("role", "alert");

  const icon = document.createElement("span");
  icon.className = "messageIcon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "!";

  const copy = document.createElement("div");
  const heading = document.createElement("strong");
  const paragraph = document.createElement("p");
  heading.textContent = title;
  paragraph.textContent = message;
  copy.append(heading, paragraph);
  wrapper.append(icon, copy);
  resultRegion.append(wrapper);
}

function showResult(student) {
  resultRegion.innerHTML = "";
  const maxMark = Number(student.maxMark) > 0 ? Number(student.maxMark) : 100;
  const scorePercentage = Math.min(
    100,
    Math.max(0, (Number(student.mark) / maxMark) * 100),
  );
  const passed = Number(student.mark) / maxMark >= 0.5;

  const card = document.createElement("article");
  card.className = "resultCard";

  const header = document.createElement("div");
  header.className = "resultHeader";

  const identity = document.createElement("div");
  const kicker = document.createElement("span");
  const name = document.createElement("h2");
  const number = document.createElement("p");
  kicker.className = "resultKicker";
  kicker.textContent = "تم العثور على النتيجة";
  name.textContent = student.name;
  number.textContent = "الرقم الجامعي: " + student.universityNumber;
  identity.append(kicker, name, number);

  const status = document.createElement("span");
  status.className = "passBadge" + (!passed ? " failed" : "");
  status.textContent = passed ? "ناجح" : "راسب";
  header.append(identity, status);

  const body = document.createElement("div");
  body.className = "resultBody";

  const scoreRing = document.createElement("div");
  scoreRing.className = "scoreRing" + (passed ? " passed" : " failed");
  scoreRing.style.setProperty("--score", String(scorePercentage * 3.6) + "deg");
  scoreRing.setAttribute(
    "aria-label",
    "العلامة " + student.mark + " من " + maxMark,
  );

  const scoreCopy = document.createElement("div");
  const mark = document.createElement("strong");
  const markScale = document.createElement("span");
  mark.textContent = String(student.mark);
  markScale.textContent = "من " + maxMark;
  scoreCopy.append(mark, markScale);
  scoreRing.append(scoreCopy);

  body.append(scoreRing);
  card.append(header, body);
  resultRegion.append(card);
}

input.addEventListener("input", () => {
  input.value = normalizeUniversityNumber(input.value);
  resultRegion.innerHTML = "";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const universityNumber = normalizeUniversityNumber(input.value);

  if (!universityNumber) {
    showError("الرقم مطلوب", "أدخل الرقم الجامعي أولاً للبحث عن النتيجة.");
    input.focus();
    return;
  }

  resultRegion.innerHTML = "";
  submitButton.disabled = true;
  submitButton.innerHTML =
    '<span class="btnSpinner" aria-hidden="true"></span> جارٍ البحث...';

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ universityNumber }),
    });
    const data = await response.json();

    if (response.ok && data.student) {
      showResult(data.student);
      return;
    }

    if (response.status === 404) {
      showError(
        "الرقم غير موجود",
        "لم نجد نتيجة مرتبطة بهذا الرقم. تأكد من الرقم الجامعي وحاول مرة أخرى.",
      );
      return;
    }

    showError(
      "الخدمة غير متاحة",
      "تعذر الاتصال بقاعدة النتائج الآن. حاول مرة أخرى بعد قليل.",
    );
  } catch {
    showError(
      "تعذر الاتصال",
      "تحقق من اتصال الإنترنت ثم حاول مرة أخرى.",
    );
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML =
      'عرض النتيجة <span class="btnArrow" aria-hidden="true">←</span>';
  }
});
