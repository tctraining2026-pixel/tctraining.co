/**
 * بيانات قانونية وتواصل — مؤقتة وقابلة للاستبدال دفعة واحدة.
 * استبدل القيم أدناه من الأوراق الرسمية دون تعديل صفحات الموقع.
 */
export const legal = {
  shared: {
    brandAr: "شركة تنوير للحلول الإدارية والتدريب",
    brandEn: "Tanweer for Administrative Solutions & Training",
    shortAr: "تنوير",
    shortEn: "Tanweer",
    sloganAr: "رؤية تطويرية لمستقبل أفضل",
    sloganEn: "A developmental vision for a better future",
    instituteAr: "معهد حلول الريادة والفنون للتدريب",
    instituteEn: "Leadership and Arts Solutions Training Institute",
    email: "info@tanweer.example",
  },
  ksa: {
    legalNameAr: "شركة تنوير للحلول الإدارية والتدريب",
    legalNameEn: "Tanweer for Administrative Solutions & Training",
    crLabelAr: "السجل التجاري",
    crLabelEn: "Commercial Registration",
    cr: "70XXXXXXXX",
    licenseLabelAr: "ترخيص التدريب",
    licenseLabelEn: "Training license",
    license: "TVTC-XXXXX",
    cityAr: "الرياض",
    cityEn: "Riyadh",
    addressAr: "حي [يُستبدل]، طريق [يُستبدل]، الرياض، المملكة العربية السعودية",
    addressEn: "[District], [Street], Riyadh, Kingdom of Saudi Arabia",
    phone: "+966 5X XXX XXXX",
    whatsapp: "9665XXXXXXXX",
    email: "ksa@tanweer.example",
  },
  egypt: {
    legalNameAr: "شركة تنوير للحلول الإدارية والتدريب",
    legalNameEn: "Tanweer for Administrative Solutions & Training",
    crLabelAr: "السجل التجاري",
    crLabelEn: "Commercial Registration",
    cr: "0XXXXXXXX",
    licenseLabelAr: "ترخيص التدريب",
    licenseLabelEn: "Training license",
    license: "EG-TRAIN-XXXX",
    cityAr: "القاهرة",
    cityEn: "Cairo",
    addressAr: "[المنطقة]، [الشارع]، القاهرة، جمهورية مصر العربية",
    addressEn: "[District], [Street], Cairo, Arab Republic of Egypt",
    phone: "+20 1X XXX XXXX",
    whatsapp: "201XXXXXXXX",
    email: "egypt@tanweer.example",
  },
} as const;

export type CountryId = "ksa" | "egypt";
export type Lang = "ar" | "en";
