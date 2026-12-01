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
    email: "info@tctraining.co",
  },
  ksa: {
    legalNameAr: "شركة تنوير للحلول الإدارية والتدريب",
    legalNameEn: "Tanweer for Administrative Solutions & Training",
    crLabelAr: "",
    crLabelEn: "",
    cr: "",
    licenseLabelAr: "",
    licenseLabelEn: "",
    license: "",
    cityAr: "المدينة المنورة",
    cityEn: "Madinah",
    addressAr: "المملكة العربية السعودية، المدينة المنورة، حي المطار، حبيب ابن فويك، الرمز البريدي 42341، رقم الوحدة 3",
    addressEn: "Unit 3, Habib Ibn Fuwaik, Al-Matar District, Madinah 42341, Saudi Arabia",
    phone: "+966506371254",
    whatsapp: "966506371254",
    email: "info@tctraining.co",
  },
  egypt: {
    legalNameAr: "شركة تنوير للحلول الإدارية والتدريب",
    legalNameEn: "Tanweer for Administrative Solutions & Training",
    crLabelAr: "",
    crLabelEn: "",
    cr: "",
    licenseLabelAr: "",
    licenseLabelEn: "",
    license: "",
    cityAr: "القاهرة",
    cityEn: "Cairo",
    addressAr: "1 ميدان روكسي، الدور السادس، مكتب رقم A1، غرفة المحافظة 1، 4460220 القاهرة، الرمز البريدي 11311، مصر",
    addressEn: "1 Roxy Square, 6th floor, Office A1, Governorate Room 1, Cairo 4460220, Postal code 11311, Egypt",
    phone: "+966506371554 · +20122289142",
    whatsapp: "966506371554",
    email: "info@tctraining.co",
  },
} as const;

export type CountryId = "ksa" | "egypt";
export type Lang = "ar" | "en";
