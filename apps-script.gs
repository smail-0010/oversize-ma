/**
 * OVERSIZE.MA — استقبال الطلبات في Google Sheets
 * -------------------------------------------------
 * 1. أنشئ جدول Google Sheets جديداً.
 * 2. من القائمة: Extensions > Apps Script.
 * 3. الصق هذا الملف كاملاً في Code.gs.
 * 4. Deploy > New deployment > Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. انسخ رابط الـ Web app وضعه في CONFIG.ORDER_ENDPOINT داخل app.js.
 *
 * ملاحظة: بعد أي تعديل على هذا الملف، أنشئ نسخة نشر جديدة
 * (Deploy > Manage deployments > Edit > New version > Deploy).
 */

const SHEET_NAME = "Orders";

// اختياري: ضع بريدك لتصلك نسخة من كل طلب. اتركه فارغاً لتعطيل البريد.
const NOTIFY_EMAIL = "";

const HEADERS = [
  "التاريخ", "الاسم", "الهاتف", "المدينة", "العنوان",
  "العرض", "الكمية", "اللون 1", "المقاس 1", "اللون 2", "المقاس 2",
  "المجموع", "العملة", "UTM", "الصفحة"
];

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
    const data = raw ? JSON.parse(raw) : (e && e.parameter ? e.parameter : {});

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length)
        .setFontWeight("bold")
        .setBackground("#1a46e0")
        .setFontColor("#ffffff");
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.name || "",
      data.phone || "",
      data.city || "",
      data.address || "",
      data.offer || "",
      data.qty || 1,
      data.color1 || "",
      data.size1 || "",
      data.color2 || "",
      data.size2 || "",
      data.total || "",
      data.currency || "MAD",
      data.utm || "",
      data.page || ""
    ]);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: "طلب جديد — " + (data.name || "بدون اسم") + " — " + (data.total || "") + " درهم",
        body: [
          "طلب جديد من OVERSIZE.MA",
          "",
          "الاسم: " + (data.name || ""),
          "الهاتف: " + (data.phone || ""),
          "المدينة: " + (data.city || ""),
          "العنوان: " + (data.address || ""),
          "العرض: " + (data.offer || ""),
          "اللون 1: " + (data.color1 || "") + " — المقاس 1: " + (data.size1 || ""),
          "اللون 2: " + (data.color2 || "") + " — المقاس 2: " + (data.size2 || ""),
          "المجموع: " + (data.total || "") + " " + (data.currency || "MAD"),
          "",
          "UTM: " + (data.utm || ""),
          "الصفحة: " + (data.page || "")
        ].join("\n")
      });
    }

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json({ ok: true, service: "OVERSIZE.MA orders" });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
