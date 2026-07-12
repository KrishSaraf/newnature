export type Treatment = { id: string; name: string; shortName: string; description: string; duration: number; price: number; suitableFor: string; tone: string };
export type Therapist = { id: string; name: string; role: string; specialties: string[]; bio: string; initial: string };

export const studio = {
  name: "NEW NATURE SPA",
  descriptor: "Traditional massage & wellness",
  tagline: "NEW NATURE SPA",
  description: "Traditional bodywork, foot massage, and focused wellness treatments in the heart of Pandan Gardens.",
  phoneDisplay: "+65 6262 1006",
  phoneHref: "tel:+6562621006",
  whatsappHref: "tel:+6562621006",
  address: "Blk 415 Pandan Gardens, #01-113, Singapore 600415",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=New+Nature+Spa+415+Pandan+Gardens+Singapore+600415",
  listingHref: "https://www.google.com/maps/search/?api=1&query=New+Nature+Spa+415+Pandan+Gardens+Singapore+600415",
  currency: "SGD",
  notice: "Open daily in Pandan Gardens · 10:00 am - 10:30 pm",
};

export const hours = [
  ["Monday - Thursday", "10:00 am - 10:30 pm"],
  ["Friday", "10:00 am - 10:30 pm"],
  ["Saturday", "10:00 am - 10:30 pm"],
  ["Sunday", "10:00 am - 10:30 pm"],
] as const;

export const treatments: Treatment[] = [
  { id: "chinese-massage", name: "Chinese Massage", shortName: "Chinese Massage", description: "Traditional full-body massage with pressure tailored around your comfort and preferred focus areas.", duration: 60, price: 50, suitableFor: "Everyday tension, full-body care, first visits", tone: "Adjustable traditional pressure" },
  { id: "foot-massage", name: "Foot Massage", shortName: "Foot Massage", description: "Focused massage for tired feet and lower legs after long workdays, travel, or time spent standing.", duration: 60, price: 45, suitableFor: "Tired feet, lower-leg tension, a focused reset", tone: "Adjustable pressure" },
  { id: "swedish-massage", name: "Swedish Massage", shortName: "Swedish Massage", description: "Long, flowing strokes and measured kneading create a gentler full-body relaxation experience.", duration: 60, price: 58, suitableFor: "Relaxation, first-time guests, lighter pressure", tone: "Light to medium pressure" },
  { id: "lymphatic-drainage", name: "Lymphatic Drainage", shortName: "Lymphatic Drainage", description: "A gentle, rhythmic wellness treatment delivered with a calm and considered pace.", duration: 60, price: 68, suitableFor: "Guests who prefer gentle, rhythmic bodywork", tone: "Light, measured pressure" },
  { id: "hot-oil", name: "Hot Oil Massage", shortName: "Hot Oil Massage", description: "Warm oil and flowing massage strokes create a comforting, unhurried full-body treatment.", duration: 60, price: 66, suitableFor: "Deep relaxation, warm oil care, evening visits", tone: "Medium, flowing pressure" },
  { id: "facial", name: "Facial Treatment", shortName: "Facial Treatment", description: "A focused facial-care session designed as a simple, relaxing addition to your wellness routine.", duration: 60, price: 58, suitableFor: "Focused facial care and quiet personal time", tone: "Gentle treatment" },
];

export const therapists: Therapist[] = [
  { id: "team", name: "New Nature Spa Team", role: "Massage & wellness therapists", specialties: ["Chinese massage", "Foot massage", "Traditional treatments"], bio: "Choose no preference for the widest availability, or call the spa directly if you would like to request a particular therapist.", initial: "N" },
];

export const servicePromises = [
  { title: "A neighbourhood spa", copy: "A convenient ground-floor wellness stop at Blk 415 Pandan Gardens, open every day.", detail: "#01-113 Pandan Gardens" },
  { title: "A broad treatment menu", copy: "Choose full-body massage, foot care, warm oil treatments, facial care, and traditional focused services.", detail: "Treatments from S$28" },
  { title: "Long daily hours", copy: "Morning-to-evening opening hours make appointments easier to fit around work and weekends.", detail: "10:00 am - 10:30 pm" },
];

export const faqs = [
  { question: "How do I confirm an appointment?", answer: "Complete the appointment request on this site, then call New Nature Spa at +65 6262 1006 to confirm availability." },
  { question: "Can I choose the pressure level?", answer: "Yes. Share your preferred pressure and focus areas before the session, and ask for an adjustment at any time." },
  { question: "What traditional focused treatments are available?", answer: "The storefront menu lists options including ear candling, gua sha, moxibustion, and cupping. Call the spa for suitability and current availability." },
  { question: "Where is the spa located?", answer: "New Nature Spa is at Blk 415 Pandan Gardens, #01-113, Singapore 600415." },
  { question: "What is the cancellation policy?", answer: "Please call the spa as early as possible if your plans change. Final rescheduling and cancellation terms are confirmed directly by the business." },
];

export const timeSlots = ["10:00 am", "11:30 am", "1:00 pm", "2:30 pm", "4:00 pm", "5:30 pm", "7:00 pm", "8:30 pm", "9:30 pm"];
export const formatPrice = (value: number) => `S$${value}`;
