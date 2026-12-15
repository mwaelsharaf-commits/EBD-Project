// Row-major indices in the local 4 x 4 photo sheet.
const categories = new Map([
  ["beauty",4], ["hair",1], ["nails",2], ["spa & massage",3],
  ["restaurant",5], ["café",6], ["cafe",6], ["fitness",7],
  ["yoga & pilates",8], ["photography",9], ["tutoring & classes",10],
  ["health & clinic",11], ["car services",12], ["other",15]
]);

const services = [
  [/\b(padel|paddle tennis)\b|بادل/i,0],
  [/\b(football|soccer|futsal)\b|كرة قدم/i,13],
  [/\b(swim(ming)?|pool)\b|سباحة/i,14],
  [/\b(yoga|pilates)\b|يوجا|بيلاتس/i,8],
  [/\b(photos?|photoshoot|photography|portrait)\b|تصوير/i,9],
  [/\b(manicure|pedicure|nails?|nail art)\b|أظافر/i,2],
  [/\b(hair\w*|blow[ -]?dry|barber|balayage)\b|شعر/i,1],
  [/\b(massage|spa|sauna)\b|مساج/i,3],
  [/\b(make[ -]?up|facial|beauty)\b|مكياج/i,4],
  [/\b(café|cafe|coffee|latte|espresso)(?=\s|$)|قهوة/i,6],
  [/\b(gym|fitness|workout|crossfit|personal training)\b|جيم/i,7],
  [/\b(lunch|dinner|restaurant|pasta|brunch)\b|مطعم/i,5],
  [/\b(car wash|car detailing|oil change)\b|غسيل سيارات/i,12],
  [/\b(clinic|dental|dentist|checkup|physiotherapy)\b|عيادة/i,11],
  [/\b(tutor|tutoring|math|english lesson)\b/i,10]
];

export function photoIndex(slot) {
  const match = services.find(([pattern]) => pattern.test(slot.serviceName || ""));
  return match?.[1] ?? categories.get((slot.category || "").trim().toLowerCase()) ?? 15;
}
