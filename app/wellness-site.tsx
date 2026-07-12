"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  faqs,
  formatPrice,
  hours,
  servicePromises,
  studio,
  therapists,
  timeSlots,
  treatments,
} from "../lib/site-data";

type BookingContact = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
};

type ContactErrors = Partial<Record<keyof BookingContact, string>>;
type ModalName = "booking" | "gift" | "policies" | null;

const emptyContact: BookingContact = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  notes: "",
};

const relaxationIds = new Set(["foot-massage", "swedish-massage", "hot-oil"]);
const focusedIds = new Set(["chinese-massage", "lymphatic-drainage", "facial"]);

function getAvailableDates() {
  const result: Date[] = [];
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  for (let i = 1; result.length < 6; i += 1) {
    const candidate = new Date(date);
    candidate.setDate(date.getDate() + i);
    if (candidate.getDay() !== 1) result.push(candidate);
  }
  return result;
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function readableDate(value: string) {
  if (!value) return "Not selected";
  return new Intl.DateTimeFormat("en-SG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

export function WellnessSite() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState<ModalName>(null);
  const [serviceFilter, setServiceFilter] = useState<"all" | "relaxation" | "focused">("all");
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState(treatments[0].id);
  const [selectedTherapistId, setSelectedTherapistId] = useState("no-preference");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [contact, setContact] = useState<BookingContact>(emptyContact);
  const [contactErrors, setContactErrors] = useState<ContactErrors>({});
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingReference, setBookingReference] = useState("");
  const [giftAmount, setGiftAmount] = useState(150);
  const [giftRecipient, setGiftRecipient] = useState("");
  const [giftEmail, setGiftEmail] = useState("");
  const [giftError, setGiftError] = useState("");
  const [giftSent, setGiftSent] = useState(false);

  const selectedTreatment =
    treatments.find((treatment) => treatment.id === selectedTreatmentId) ?? treatments[0];
  const selectedTherapist = therapists.find(
    (therapist) => therapist.id === selectedTherapistId,
  );
  const whatsappBookingHref = studio.phoneHref;
  const giftWhatsappHref = studio.phoneHref;

  const filteredTreatments = useMemo(() => {
    if (serviceFilter === "relaxation") {
      return treatments.filter((treatment) => relaxationIds.has(treatment.id));
    }
    if (serviceFilter === "focused") {
      return treatments.filter((treatment) => focusedIds.has(treatment.id));
    }
    return treatments;
  }, [serviceFilter]);

  useEffect(() => {
    if (!modal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modal]);

  function openBooking(treatmentId?: string) {
    if (treatmentId) setSelectedTreatmentId(treatmentId);
    if (availableDates.length === 0) setAvailableDates(getAvailableDates());
    setBookingStep(treatmentId ? 2 : 1);
    setBookingReference("");
    setModal("booking");
  }

  function resetBooking() {
    setBookingStep(1);
    setSelectedTreatmentId(treatments[0].id);
    setSelectedTherapistId("no-preference");
    setSelectedDate("");
    setSelectedTime("");
    setContact(emptyContact);
    setContactErrors({});
    setBookingReference("");
    setModal(null);
  }

  function validateContact() {
    const errors: ContactErrors = {};
    if (!contact.firstName.trim()) errors.firstName = "Please enter your first name.";
    if (!contact.email.trim()) errors.email = "Please enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(contact.email)) errors.email = "Enter a valid email address.";
    if (!contact.phone.trim()) errors.phone = "Please enter your mobile number.";
    else if (!/^[+\d][\d\s-]{7,}$/.test(contact.phone)) errors.phone = "Enter a valid mobile number.";
    setContactErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function moveBookingForward() {
    if (bookingStep === 3 && (!selectedDate || !selectedTime)) return;
    if (bookingStep === 4 && !validateContact()) return;
    setBookingStep((step) => Math.min(step + 1, 5));
  }

  async function confirmBooking() {
    setBookingLoading(true);
    await new Promise((resolve) => window.setTimeout(resolve, 850));
    const reference = `WSP-${selectedDate.replaceAll("-", "").slice(2)}-${contact.phone.replace(/\D/g, "").slice(-4)}`;
    setBookingReference(reference);
    try {
      window.localStorage.setItem(
        "new-nature-spa-latest-booking",
        JSON.stringify({
          reference,
          treatment: selectedTreatment.name,
          therapist: selectedTherapist?.name ?? "No preference",
          date: selectedDate,
          time: selectedTime,
          contact,
        }),
      );
    } catch {
      // Confirmation remains available when browser storage is restricted.
    }
    setBookingLoading(false);
    setBookingStep(6);
  }

  function submitGiftCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!giftRecipient.trim()) {
      setGiftError("Please add the recipient's name.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(giftEmail)) {
      setGiftError("Please enter a valid delivery email.");
      return;
    }
    setGiftError("");
    setGiftSent(true);
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="announcement">{studio.notice}</div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label={`${studio.name} home`}>
          <span className="brand-mark">N</span>
          <span>
            <strong>{studio.name}</strong>
            <small>{studio.descriptor}</small>
          </span>
        </a>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <a href="#treatments">Treatments</a>
          <a href="#about">Our studio</a>
          <a href="#therapists">Therapists</a>
          <button className="nav-link" type="button" onClick={() => setModal("gift")}>Gift cards</button>
          <a href="#contact">Visit us</a>
        </nav>
        <div className="header-actions">
          <button className="button button-small" type="button" onClick={() => openBooking()}>
            Book an appointment
          </button>
          <button
            className="menu-button"
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
        {mobileOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {[
              ["Treatments", "#treatments"],
              ["Our studio", "#about"],
              ["Therapists", "#therapists"],
              ["What to expect", "#experience"],
              ["Visit us", "#contact"],
            ].map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMobileOpen(false)}>{label}</a>
            ))}
            <button type="button" onClick={() => { setMobileOpen(false); setModal("gift"); }}>Gift cards</button>
            <button className="button" type="button" onClick={() => { setMobileOpen(false); openBooking(); }}>
              Book an appointment
            </button>
          </nav>
        )}
      </header>

      <main id="main-content">
        <section className="hero" id="top">
          <div className="hero-image" role="img" aria-label="New Nature Spa storefront at Blk 415 Pandan Gardens" />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow light">Pandan Gardens, Singapore</p>
            <h1>{studio.tagline}</h1>
            <p>{studio.description}</p>
            <div className="hero-actions">
              <button className="button button-light" type="button" onClick={() => openBooking()}>
                Book an appointment <span aria-hidden="true">→</span>
              </button>
              <a className="text-link light-link" href="#treatments">Explore treatments</a>
            </div>
          </div>
          <div className="hero-detail" aria-label="Studio highlights">
            <span>Open daily until 10:30 pm</span>
            <span>Treatments from S$28</span>
            <span>Traditional massage & wellness</span>
          </div>
        </section>

        <section className="intro band" id="about">
          <div className="section-heading intro-heading">
            <p className="eyebrow">A quieter kind of care</p>
            <h2>Bodywork that begins with listening.</h2>
          </div>
          <div className="intro-copy">
            <p>
              New Nature Spa is a neighbourhood wellness studio at Pandan Gardens, with a
              broad menu for guests who need an easy place to relax and recharge.
            </p>
            <p>
              Choose body massage, foot reflexology, or a focused treatment. Share your
              preferred pressure and focus areas so the session can be shaped around you.
            </p>
            <a className="text-link" href="#therapists">Meet your therapists <span aria-hidden="true">→</span></a>
          </div>
        </section>

        <section className="treatments-section band" id="treatments">
          <div className="section-heading row-heading">
            <div>
              <p className="eyebrow">Our treatments</p>
              <h2>Choose what your day needs.</h2>
            </div>
            <div className="segmented-control" aria-label="Filter treatments">
              {(["all", "relaxation", "focused"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={serviceFilter === filter}
                  onClick={() => setServiceFilter(filter)}
                >
                  {filter === "all" ? "All" : filter === "relaxation" ? "Unwind" : "Focused"}
                </button>
              ))}
            </div>
          </div>
          <div className="treatment-grid">
            {filteredTreatments.map((treatment, index) => (
              <article className="treatment-card" key={treatment.id}>
                <div className={`service-visual service-visual-${treatment.id}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="treatment-body">
                  <div className="treatment-meta">
                    <span>{treatment.duration} min</span>
                    <span>{formatPrice(treatment.price)}</span>
                  </div>
                  <h3>{treatment.name}</h3>
                  <p>{treatment.description}</p>
                  <dl>
                    <div><dt>Best for</dt><dd>{treatment.suitableFor}</dd></div>
                    <div><dt>Style</dt><dd>{treatment.tone}</dd></div>
                  </dl>
                  <button className="text-link service-book" type="button" onClick={() => openBooking(treatment.id)}>
                    Book this treatment <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="benefits band dark-band">
          <div className="section-heading compact-heading">
            <p className="eyebrow light">The New Nature experience</p>
            <h2>Simple booking. Time to unwind.</h2>
          </div>
          <div className="benefit-grid">
            {[
              ["01", "Easy to reach", "A convenient ground-floor location at Blk 415 Pandan Gardens."],
              ["02", "Care that adapts", "Tell your therapist the pressure and focus you prefer before the session begins."],
              ["03", "Long daily hours", "Appointments are available from morning to late evening, seven days a week."],
              ["04", "Direct booking", "Call the spa on its published number to confirm your preferred treatment and time."],
            ].map(([number, title, copy]) => (
              <article key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="therapist-section band" id="therapists">
          <div className="therapist-image-wrap">
            <Image src="/images/foot-reflexology.png" width={1456} height={1092} sizes="(max-width: 820px) 100vw, 44vw" alt="Professional foot massage treatment in a calm wellness setting" />
            <span className="image-caption">Foot massage · from S$45</span>
          </div>
          <div className="therapist-content">
            <p className="eyebrow">Your therapist</p>
            <h2>Care shaped around you.</h2>
            <p className="lead">
              Choose no preference for the widest availability, or call New Nature Spa
              directly if you would like to request a particular therapist.
            </p>
            <div className="therapist-list">
              {therapists.map((therapist) => (
                <article key={therapist.id}>
                  <span className="initial" aria-hidden="true">{therapist.initial}</span>
                  <div>
                    <h3>{therapist.name}</h3>
                    <p className="role">{therapist.role}</p>
                    <p>{therapist.bio}</p>
                    <span className="specialties">{therapist.specialties.join(" · ")}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="testimonials band" id="experience">
          <div className="section-heading row-heading">
            <div>
              <p className="eyebrow">What to expect</p>
              <h2>A neighbourhood spa that fits your day.</h2>
            </div>
            <div className="rating" aria-label="New Nature Spa is open seven days a week">
              <strong>7</strong><span>days a week</span><small>Morning to late evening</small>
            </div>
          </div>
          <div className="testimonial-grid">
            {servicePromises.map((promise) => (
              <article key={promise.title}>
                <h3>{promise.title}</h3>
                <p>{promise.copy}</p>
                <strong>{promise.detail}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="gallery band" aria-labelledby="gallery-title">
          <div className="section-heading compact-heading">
            <p className="eyebrow">Inside New Nature Spa</p>
            <h2 id="gallery-title">A different ritual for every need.</h2>
          </div>
          <div className="gallery-grid">
            <div className="gallery-item gallery-room" role="img" aria-label="New Nature Spa storefront at Pandan Gardens"><span>Pandan Gardens storefront</span></div>
            <div className="gallery-item gallery-linen" role="img" aria-label="Professional foot massage"><span>Foot massage</span></div>
            <div className="gallery-item gallery-team" role="img" aria-label="Traditional oils and wellness tools"><span>Traditional wellness</span></div>
            <div className="gallery-item gallery-detail" role="img" aria-label="Herbal oils and treatment towels"><span>Hot oil & focused care</span></div>
          </div>
        </section>

        <section className="gift-band band">
          <div>
            <p className="eyebrow light">A thoughtful gift</p>
            <h2>Give someone an hour that is entirely theirs.</h2>
          </div>
          <div>
            <p>Send a gift appointment enquiry and let the spa confirm the best treatment and timing directly with you.</p>
            <button className="button button-light" type="button" onClick={() => setModal("gift")}>
              Start a gift enquiry <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>

        <section className="faq-section band" id="faq">
          <div className="section-heading compact-heading">
            <p className="eyebrow">Before your visit</p>
            <h2>A few useful answers.</h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <details key={faq.question} open={index === 0}>
                <summary>{faq.question}<span aria-hidden="true">+</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="contact-section band" id="contact">
          <div className="map-panel" aria-label="Location illustration">
            <div className="map-lines" />
            <span className="map-pin">W</span>
            <p>Blk 415<br /><strong>Pandan Gardens</strong></p>
            <a href={studio.mapsHref} target="_blank" rel="noreferrer">Open directions ↗</a>
          </div>
          <div className="contact-content">
            <p className="eyebrow">Visit the studio</p>
            <h2>Find your pause in Pandan Gardens.</h2>
            <address>{studio.address}</address>
            <div className="contact-links">
              <a href={studio.phoneHref}>{studio.phoneDisplay}</a>
              <a href={studio.phoneHref}>Call to confirm</a>
            </div>
            <div className="hours-list">
              {hours.map(([day, time]) => <div key={day}><span>{day}</span><strong>{time}</strong></div>)}
            </div>
            <button className="button" type="button" onClick={() => openBooking()}>Book an appointment</button>
          </div>
        </section>

        <section className="final-cta">
          <p className="eyebrow light">Ready when you are</p>
          <h2>Your calmer hour starts here.</h2>
          <button className="button button-light" type="button" onClick={() => openBooking()}>
            Find an appointment <span aria-hidden="true">→</span>
          </button>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <a className="brand footer-logo" href="#top">
            <span className="brand-mark">N</span>
            <span><strong>{studio.name}</strong><small>{studio.descriptor}</small></span>
          </a>
          <p>Traditional massage, foot care, and focused wellness treatments in Pandan Gardens.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <a href="#treatments">Treatments</a>
          <a href="#therapists">Therapists</a>
          <button type="button" onClick={() => setModal("gift")}>Gift cards</button>
          <a href="#faq">FAQs</a>
        </div>
        <div>
          <h3>Connect</h3>
          <a href={studio.phoneHref}>{studio.phoneDisplay}</a>
          <a href={studio.phoneHref}>Call for booking</a>
          <a href={studio.listingHref} target="_blank" rel="noreferrer">Public listing ↗</a>
          <a href={studio.mapsHref} target="_blank" rel="noreferrer">Directions ↗</a>
        </div>
        <div>
          <h3>Studio</h3>
          <button type="button" onClick={() => setModal("policies")}>Cancellation policy</button>
          <button type="button" onClick={() => setModal("policies")}>Privacy</button>
          <button type="button" onClick={() => setModal("policies")}>Terms of service</button>
        </div>
        <div className="footer-bottom">
          <span>© 2026 {studio.name}</span>
          <span>Made with care in Singapore</span>
        </div>
      </footer>

      {modal === "booking" && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
          <section className="modal booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Online booking</p>
                <h2 id="booking-title">{bookingStep === 6 ? "Your request is ready." : "Request an appointment"}</h2>
              </div>
              <button className="close-button" type="button" aria-label="Close booking" onClick={() => setModal(null)}>×</button>
            </div>

            {bookingStep < 6 && (
              <ol className="booking-progress" aria-label={`Booking step ${bookingStep} of 5`}>
                {["Treatment", "Therapist", "Time", "Details", "Review"].map((label, index) => (
                  <li key={label} className={bookingStep === index + 1 ? "active" : bookingStep > index + 1 ? "complete" : ""}>
                    <span>{bookingStep > index + 1 ? "✓" : index + 1}</span><small>{label}</small>
                  </li>
                ))}
              </ol>
            )}

            <div className="modal-body">
              {bookingStep === 1 && (
                <div className="booking-panel">
                  <h3>What would you like to book?</h3>
                  <div className="booking-options treatment-options">
                    {treatments.map((treatment) => (
                      <label key={treatment.id} className={selectedTreatmentId === treatment.id ? "selected" : ""}>
                        <input type="radio" name="treatment" value={treatment.id} checked={selectedTreatmentId === treatment.id} onChange={() => setSelectedTreatmentId(treatment.id)} />
                        <span><strong>{treatment.shortName}</strong><small>{treatment.duration} min · {formatPrice(treatment.price)}</small></span>
                        <span className="radio-check" aria-hidden="true" />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {bookingStep === 2 && (
                <div className="booking-panel">
                  <h3>Who would you like to see?</h3>
                  <p className="helper">Choose the New Nature Spa team or no preference for the widest possible availability.</p>
                  <div className="booking-options therapist-options">
                    <label className={selectedTherapistId === "no-preference" ? "selected" : ""}>
                      <input type="radio" name="therapist" value="no-preference" checked={selectedTherapistId === "no-preference"} onChange={() => setSelectedTherapistId("no-preference")} />
                      <span className="initial">Any</span>
                      <span><strong>No preference</strong><small>Show me the widest availability</small></span>
                      <span className="radio-check" aria-hidden="true" />
                    </label>
                    {therapists.map((therapist) => (
                      <label key={therapist.id} className={selectedTherapistId === therapist.id ? "selected" : ""}>
                        <input type="radio" name="therapist" value={therapist.id} checked={selectedTherapistId === therapist.id} onChange={() => setSelectedTherapistId(therapist.id)} />
                        <span className="initial">{therapist.initial}</span>
                        <span><strong>{therapist.name}</strong><small>{therapist.specialties.slice(0, 2).join(" · ")}</small></span>
                        <span className="radio-check" aria-hidden="true" />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {bookingStep === 3 && (
                <div className="booking-panel">
                  <h3>Choose a day and time</h3>
                  <p className="helper">Times shown in Singapore time. Monday is reserved for studio care.</p>
                  <div className="date-grid">
                    {availableDates.length === 0 ? <span className="loading-line">Finding appointments…</span> : availableDates.map((date) => {
                      const key = dateKey(date);
                      return (
                        <button key={key} type="button" className={selectedDate === key ? "selected" : ""} onClick={() => { setSelectedDate(key); setSelectedTime(""); }}>
                          <small>{new Intl.DateTimeFormat("en-SG", { weekday: "short" }).format(date)}</small>
                          <strong>{date.getDate()}</strong>
                          <span>{new Intl.DateTimeFormat("en-SG", { month: "short" }).format(date)}</span>
                        </button>
                      );
                    })}
                  </div>
                  {selectedDate && (
                    <div className="time-grid" aria-label="Available times">
                      {timeSlots.map((time, index) => {
                        const unavailable = (new Date(`${selectedDate}T12:00:00`).getDate() + index) % 5 === 0;
                        return (
                          <button key={time} type="button" disabled={unavailable} className={selectedTime === time ? "selected" : ""} onClick={() => setSelectedTime(time)}>
                            {time}{unavailable && <small>Booked</small>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {selectedDate && !selectedTime && <p className="inline-note">Select an available time to continue.</p>}
                </div>
              )}

              {bookingStep === 4 && (
                <form className="booking-panel contact-form" onSubmit={(event) => { event.preventDefault(); moveBookingForward(); }} noValidate>
                  <h3>Tell us where to send the details</h3>
                  <p className="helper">We’ll only use these details for your appointment.</p>
                  <div className="field-row">
                    <Field label="First name" name="firstName" value={contact.firstName} error={contactErrors.firstName} required onChange={(value) => setContact({ ...contact, firstName: value })} />
                    <Field label="Last name" name="lastName" value={contact.lastName} onChange={(value) => setContact({ ...contact, lastName: value })} />
                  </div>
                  <Field label="Email address" name="email" type="email" value={contact.email} error={contactErrors.email} required onChange={(value) => setContact({ ...contact, email: value })} />
                  <Field label="Mobile number" name="phone" type="tel" value={contact.phone} error={contactErrors.phone} required placeholder="+65 8123 4567" onChange={(value) => setContact({ ...contact, phone: value })} />
                  <label className="field">
                    <span>Anything you’d like us to know? <small>Optional</small></span>
                    <textarea value={contact.notes} maxLength={400} onChange={(event) => setContact({ ...contact, notes: event.target.value })} placeholder="Pressure preferences, focus areas, sensitivities, or access needs" />
                    <small className="character-count">{contact.notes.length}/400</small>
                  </label>
                </form>
              )}

              {bookingStep === 5 && (
                <div className="booking-panel review-panel">
                  <h3>Review your appointment</h3>
                  <div className="review-treatment">
                    <span className="review-mark">L</span>
                    <div><strong>{selectedTreatment.name}</strong><span>{selectedTreatment.duration} minutes · {formatPrice(selectedTreatment.price)}</span></div>
                  </div>
                  <dl className="review-list">
                    <div><dt>Date & time</dt><dd>{readableDate(selectedDate)}<br />{selectedTime}</dd></div>
                    <div><dt>Therapist</dt><dd>{selectedTherapist?.name ?? "No preference"}</dd></div>
                    <div><dt>Guest</dt><dd>{contact.firstName} {contact.lastName}<br />{contact.email}<br />{contact.phone}</dd></div>
                    {contact.notes && <div><dt>Notes</dt><dd>{contact.notes}</dd></div>}
                  </dl>
                  <div className="payment-note"><strong>Confirm directly with the spa</strong><span>No payment is collected here. Call New Nature Spa to confirm availability and final details.</span></div>
                </div>
              )}

              {bookingStep === 6 && (
                <div className="confirmation-panel">
                  <span className="confirmation-check" aria-hidden="true">✓</span>
                  <p className="eyebrow">Ready to send</p>
                  <h3>Call to confirm your request, {contact.firstName}.</h3>
                  <p>Your treatment and preferred time are ready. Call New Nature Spa for final confirmation.</p>
                  <div className="confirmation-ticket">
                    <div><span>{selectedTreatment.name}</span><strong>{readableDate(selectedDate)}</strong><strong>{selectedTime}</strong></div>
                    <small>Reference {bookingReference}</small>
                  </div>
                  <a className="button" href={whatsappBookingHref}>Call +65 6262 1006</a>
                  <button className="text-link" type="button" onClick={resetBooking}>Return to New Nature Spa</button>
                </div>
              )}
            </div>

            {bookingStep < 6 && (
              <div className="modal-footer">
                <div className="booking-summary-mini"><strong>{selectedTreatment.shortName}</strong><span>{selectedTreatment.duration} min · {formatPrice(selectedTreatment.price)}</span></div>
                <div className="footer-buttons">
                  {bookingStep > 1 && <button className="button button-secondary" type="button" onClick={() => setBookingStep((step) => step - 1)}>Back</button>}
                  {bookingStep < 5 ? (
                    <button className="button" type="button" onClick={moveBookingForward} disabled={bookingStep === 3 && (!selectedDate || !selectedTime)}>Continue</button>
                  ) : (
                    <button className="button" type="button" disabled={bookingLoading} onClick={confirmBooking}>{bookingLoading ? "Preparing…" : "Prepare appointment request"}</button>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {modal === "gift" && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
          <section className="modal compact-modal" role="dialog" aria-modal="true" aria-labelledby="gift-title">
            <div className="modal-header">
              <div><p className="eyebrow">Digital gift card</p><h2 id="gift-title">Give the gift of time.</h2></div>
              <button className="close-button" type="button" aria-label="Close gift card form" onClick={() => setModal(null)}>×</button>
            </div>
            {giftSent ? (
              <div className="gift-success"><span className="confirmation-check">✓</span><h3>Your gift enquiry is ready.</h3><p>Call New Nature Spa to ask about a S${giftAmount} appointment gift for {giftRecipient}.</p><a className="button" href={giftWhatsappHref}>Call the spa</a><button className="text-link" type="button" onClick={() => { setGiftSent(false); setGiftRecipient(""); setGiftEmail(""); setModal(null); }}>Done</button></div>
            ) : (
              <form className="gift-form" onSubmit={submitGiftCard} noValidate>
                <p>Choose an amount and prepare an enquiry for the spa. No payment is collected and no gift card is issued on this website.</p>
                <fieldset><legend>Choose an amount</legend><div className="gift-amounts">{[100, 150, 200, 300].map((amount) => <button key={amount} type="button" className={giftAmount === amount ? "selected" : ""} onClick={() => setGiftAmount(amount)}>S${amount}</button>)}</div></fieldset>
                <Field label="Recipient name" name="recipient" value={giftRecipient} required onChange={setGiftRecipient} />
                <Field label="Delivery email" name="gift-email" type="email" value={giftEmail} required onChange={setGiftEmail} />
                {giftError && <p className="form-error" role="alert">{giftError}</p>}
                <button className="button full-button" type="submit">Prepare S${giftAmount} gift card</button>
              </form>
            )}
          </section>
        </div>
      )}

      {modal === "policies" && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
          <section className="modal compact-modal policy-modal" role="dialog" aria-modal="true" aria-labelledby="policy-title">
            <div className="modal-header"><div><p className="eyebrow">Studio information</p><h2 id="policy-title">Policies & privacy</h2></div><button className="close-button" type="button" aria-label="Close policies" onClick={() => setModal(null)}>×</button></div>
            <div className="policy-content">
              <h3>Appointments & cancellations</h3><p>Appointments may be moved or cancelled without charge up to 24 hours before the start time. Changes within 24 hours may incur 50% of the service price; missed appointments may be charged in full.</p>
              <h3>Arrival & comfort</h3><p>Please arrive 10 minutes early for your first visit. Treatment preferences, privacy, and consent are discussed before each session. You can ask to pause or adjust your treatment at any time.</p>
              <h3>Privacy</h3><p>Contact details and appointment notes are used only to manage your booking and provide the service you request. We do not sell personal information or use it for unrelated marketing without permission.</p>
              <h3>Wellness scope</h3><p>New Nature Spa services support general relaxation and wellbeing. They are not medical diagnosis or treatment. Please seek appropriate professional advice for health concerns.</p>
              <p className="policy-updated">Last updated 12 July 2026</p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  error,
  required,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
}) {
  const errorId = `${name}-error`;
  return (
    <label className={`field ${error ? "field-error" : ""}`}>
      <span>{label}{required && <em>Required</em>}</span>
      <input name={name} type={type} value={value} placeholder={placeholder} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => onChange(event.target.value)} />
      {error && <small id={errorId} role="alert">{error}</small>}
    </label>
  );
}
