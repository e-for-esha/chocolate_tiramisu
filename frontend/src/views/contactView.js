import { escapeHtml } from '../utils.js';

export const TOPICS = [
  'Reservation or delivery',
  'Ingredients and allergens',
  'Gifting and bespoke orders',
  'Press and partnerships',
  'Something else'
];

// What the visitor has typed, so a re-render doesn't wipe it
export const contactDraft = { name: '', email: '', topic: TOPICS[0], message: '' };
export let contactSending = false;
export let contactSent = false;

export function setContactStatus({ sending = contactSending, sent = contactSent } = {}) {
  contactSending = sending;
  contactSent = sent;
}

export function clearContactDraft() {
  Object.assign(contactDraft, { name: '', email: '', topic: TOPICS[0], message: '' });
}

export function renderContactView() {
  return `
    <div class="w-full px-4 py-10 md:px-8 md:py-14 lg:px-16">
      <div class="mx-auto max-w-7xl">
        <header class="mb-10 max-w-3xl border-b border-[#d1c4bd]/50 pb-8 md:mb-12">
          <span class="font-label-uppercase text-[11px] font-semibold uppercase tracking-widest text-[#785748]">The atelier concierge</span>
          <h1 class="mt-3 font-display-hero text-[34px] leading-tight text-[#1b1c1a] md:text-[48px]">A note to the atelier</h1>
          <p class="mt-3 max-w-2xl font-body-md text-[15px] leading-relaxed text-[#4e4540]">Questions about a reservation, an ingredient, or a bespoke celebration? Send us a note and we’ll help you find the right answer.</p>
        </header>

        <div class="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <aside class="flex flex-col gap-8" aria-label="Atelier contact information">
            <section class="flex flex-col gap-3 border-b border-[#d1c4bd]/50 pb-7">
              <h2 class="font-label-uppercase text-[11px] font-bold uppercase tracking-widest text-[#785748]">Write to us</h2>
              <a class="inline-flex min-h-11 w-fit items-center gap-2 font-display-hero text-[20px] text-[#1b1c1a] underline decoration-[#d1c4bd] underline-offset-4 transition-colors hover:text-[#785748] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#785748]" href="mailto:projectbyesha@gmail.com">
                projectbyesha@gmail.com
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">open_in_new</span>
              </a>
              <p class="font-body-sm text-[13px] leading-relaxed text-[#4e4540]">For order questions, include your reservation number so we can find the details quickly.</p>
            </section>

            <section class="flex flex-col gap-4">
              <h2 class="font-label-uppercase text-[11px] font-bold uppercase tracking-widest text-[#785748]">Atelier cities</h2>
              <ul class="grid grid-cols-3 gap-3" aria-label="Atelier cities">
                <li class="border-l-2 border-[#785748] pl-3">
                  <span class="block font-display-hero text-[17px] text-[#1b1c1a]">Milano</span>
                  <span class="font-body-sm text-[12px] text-[#80756f]">Italy</span>
                </li>
                <li class="border-l-2 border-[#d1c4bd] pl-3">
                  <span class="block font-display-hero text-[17px] text-[#1b1c1a]">Roma</span>
                  <span class="font-body-sm text-[12px] text-[#80756f]">Italy</span>
                </li>
                <li class="border-l-2 border-[#d1c4bd] pl-3">
                  <span class="block font-display-hero text-[17px] text-[#1b1c1a]">London</span>
                  <span class="font-body-sm text-[12px] text-[#80756f]">United Kingdom</span>
                </li>
              </ul>
            </section>

            <div class="mt-1 flex items-start gap-3 border-t border-[#d1c4bd]/50 pt-6 text-[#4e4540]">
              <span class="material-symbols-outlined mt-0.5 text-[20px] text-[#785748]" aria-hidden="true">ac_unit</span>
              <p class="font-body-sm text-[13px] leading-relaxed">Need help with a chilled delivery? Share your delivery city and reservation number in your message.</p>
            </div>
          </aside>

          <section aria-labelledby="contact-form-title">
            <div class="mb-6">
              <h2 id="contact-form-title" class="font-display-hero text-[24px] text-[#1b1c1a] md:text-[28px]">Send an enquiry</h2>
              <p class="mt-1 font-body-sm text-[13px] text-[#4e4540]">Complete the details below to prepare an email to our atelier.</p>
            </div>

            <form id="contact-form" class="flex flex-col gap-5" novalidate>
              <div class="grid gap-5 sm:grid-cols-2">
                <div class="flex flex-col gap-1.5">
                  <label for="contact-name" class="font-label-interactive text-[13px] font-medium text-[#1b1c1a]">Your name</label>
                  <input id="contact-name" name="name" class="min-h-12 rounded-md border border-[#d1c4bd] bg-white px-3.5 font-body-md text-[14px] text-[#1b1c1a] focus:border-[#785748] focus:outline-none focus:ring-2 focus:ring-[#785748]/20" type="text" autocomplete="name" required minlength="2" maxlength="80" value="${escapeHtml(contactDraft.name)}" />
                  <p id="contact-name-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                </div>
                <div class="flex flex-col gap-1.5">
                  <label for="contact-email" class="font-label-interactive text-[13px] font-medium text-[#1b1c1a]">Email address</label>
                  <input id="contact-email" name="email" class="min-h-12 rounded-md border border-[#d1c4bd] bg-white px-3.5 font-body-md text-[14px] text-[#1b1c1a] focus:border-[#785748] focus:outline-none focus:ring-2 focus:ring-[#785748]/20" type="email" autocomplete="email" required value="${escapeHtml(contactDraft.email)}" />
                  <p id="contact-email-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <label for="contact-topic" class="font-label-interactive text-[13px] font-medium text-[#1b1c1a]">What can we help with?</label>
                <select id="contact-topic" name="topic" class="min-h-12 rounded-md border border-[#d1c4bd] bg-white px-3.5 font-body-md text-[14px] text-[#1b1c1a] focus:border-[#785748] focus:outline-none focus:ring-2 focus:ring-[#785748]/20">
                  ${TOPICS.map(topic => `<option ${topic === contactDraft.topic ? 'selected' : ''}>${topic}</option>`).join('')}
                </select>
              </div>

              <div class="flex flex-col gap-1.5">
                <label for="contact-message" class="font-label-interactive text-[13px] font-medium text-[#1b1c1a]">Your message</label>
                <textarea id="contact-message" name="message" class="min-h-40 resize-y rounded-md border border-[#d1c4bd] bg-white px-3.5 py-3 font-body-md text-[14px] leading-relaxed text-[#1b1c1a] focus:border-[#785748] focus:outline-none focus:ring-2 focus:ring-[#785748]/20" required minlength="10" maxlength="2000">${escapeHtml(contactDraft.message)}</textarea>
                <p id="contact-message-error" class="field-error hidden font-body-sm text-[12px]" role="alert"></p>
              </div>

              <div class="flex flex-col items-start gap-4 border-t border-[#d1c4bd]/50 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button ${contactSending ? 'disabled' : ''} class="inline-flex min-h-12 disabled:opacity-60 items-center gap-2 rounded bg-[#241913] px-6 font-label-interactive text-[13px] font-semibold text-white transition-colors hover:bg-[#785748] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#785748]" type="submit">
                  ${contactSending ? 'Sending…' : 'Send message'}
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>
                <p class="max-w-xs font-body-sm text-[11px] leading-relaxed text-[#80756f]">We reply within one working day. A copy of your note is sent to your email.</p>
              </div>

              <div id="contact-form-result" class="${contactSent ? '' : 'hidden'} border-l-2 border-[#785748] bg-[#f6f3f0] p-4 font-body-sm text-[13px] text-[#1b1c1a]" role="status" aria-live="polite">${contactSent ? 'Thank you. Your note has reached the atelier and a confirmation is on its way to your inbox.' : ''}</div>
            </form>
          </section>
        </div>
      </div>
    </div>
  `;
}