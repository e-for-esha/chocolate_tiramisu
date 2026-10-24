// Static content pages linked from the footer.
export const INFO_PAGES = {
  delivery: {
    eyebrow: 'Courier & Cold Delivery',
    title: 'How your tiramisu reaches you',
    sections: [
      ['Delivery zones', 'We deliver within Dhaka: Gulshan / Banani and Dhanmondi / Lalmatia (৳480), Baridhara Diplomatic Zone (৳580) and Uttara Sector 1–13 (৳680). Delivery is free on orders of ৳3,500 or more.'],
      ['Scheduling', 'Choose any day from tomorrow up to 14 days ahead, in a Morning (10:00–13:00), Afternoon (14:00–17:00) or Evening (18:00–21:00) window. Each window takes a limited number of orders so every batch leaves the kitchen fresh.'],
      ['Cold chain', 'Orders travel in insulated packaging kept between 4°C and 6°C. Refrigerate on arrival and enjoy within 72 hours.'],
      ['Tracking', 'Follow your order from Confirmed to Delivered in your account, or on the Order Tracking page with your reservation number and email.']
    ]
  },
  allergens: {
    eyebrow: 'Dietary & Ingredients',
    title: 'Allergen guide',
    sections: [
      ['In every creation', 'Milk (mascarpone, cream), eggs and wheat (ladyfingers and cocoa sablé). Every tiramisu contains coffee, except where marked decaf.'],
      ['In some editions', 'Hazelnuts in the Piedmont and Hazelnut editions. Alcohol (Marsala wine) in the Marsala editions. Look for the Decaf, Gluten-friendly and Alcohol-free filters on the menu.'],
      ['Shared kitchen', 'All creations are made in one kitchen that handles nuts, gluten and dairy. We cannot guarantee any product is free from traces.'],
      ['Questions', 'Ask us about a specific creation before ordering through the Contact page, topic "Ingredients and allergens".']
    ]
  },
  gifting: {
    eyebrow: 'Corporate Gifting',
    title: 'Gifts for teams and clients',
    sections: [
      ['Tasting boxes at scale', 'Build a 4- or 6-piece tasting box and order it in quantity, each with its own ribbon, wax seal and calligraphy card.'],
      ['Personal notes', 'Add a handwritten gift note to any order at no extra cost.'],
      ['Larger orders', 'For 20 boxes or more, or delivery to several addresses, send us a note with the topic "Gifting and bespoke orders" and we will plan it with you.']
    ],
    cta: { label: 'Plan a gift order', nav: 'contact' }
  },
  masterclasses: {
    eyebrow: 'Private Masterclasses',
    title: 'Learn the craft with Esha',
    sections: [
      ['What happens', 'A small online session on layering mascarpone, soaking ladyfingers and finishing with cocoa sablé.'],
      ['Who it is for', 'Members of the Atelier and their guests. Sessions are announced by email to members.'],
      ['Request a place', 'Write to us from the Contact page and tell us your preferred dates.']
    ],
    cta: { label: 'Request a place', nav: 'contact' }
  },
  privacy: {
    eyebrow: 'Privacy Policy',
    title: 'How we handle your data',
    sections: [
      ['What we collect', 'Your name, email, phone number and delivery address, the orders you place, and messages you send us.'],
      ['Why', 'To prepare and deliver your orders, send order updates, and answer your enquiries. We do not sell your data.'],
      ['Payments', 'Payments in this demo are simulated. We never store bKash PINs or verification codes.'],
      ['Your choices', 'You can update your details in your account, or ask us to delete your account through the Contact page. Order records are kept for 7 years for accounting.']
    ]
  },
  terms: {
    eyebrow: 'Terms of Tasting',
    title: 'Ordering terms',
    sections: [
      ['Orders', 'An order is confirmed once payment succeeds (bKash) or when you choose Cash on Delivery.'],
      ['Changes and cancellation', 'You can cancel until production starts. Paid orders are refunded to the same method.'],
      ['Freshness', 'Keep refrigerated at 4°C and enjoy within 72 hours of delivery.'],
      ['Demo notice', 'This store is a university project: no real money is charged and no real deliveries are made.']
    ]
  }
};

export function renderInfoView(pageId) {
  const page = INFO_PAGES[pageId];
  return `
    <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-16">
      <article class="mx-auto flex max-w-3xl flex-col gap-8">
        <header class="flex flex-col gap-1 border-b border-[#eae8e5] pb-6">
          <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">${page.eyebrow}</span>
          <h1 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a] leading-tight">${page.title}</h1>
        </header>
        ${page.sections.map(([heading, body]) => `
          <section class="flex flex-col gap-2">
            <h2 class="font-display-hero text-[20px] text-[#1b1c1a]">${heading}</h2>
            <p class="font-body-md text-[15px] leading-relaxed text-[#4e4540]">${body}</p>
          </section>
        `).join('')}
        ${page.cta ? `
          <button data-nav="${page.cta.nav}" class="self-start rounded bg-[#000000] px-6 py-3 font-label-interactive text-[13px] uppercase tracking-wider text-white hover:bg-[#785748]">${page.cta.label}</button>
        ` : ''}
      </article>
    </div>
  `;
}
