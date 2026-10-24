export function renderGalleryView() {
  const stories = [
    {
      title: 'Dawn Roasting & Espresso Extraction',
      time: '06:00 AM • Milano Atelier',
      desc: 'Selecting small-batch beans roasted specifically to match the gentle acidity of Lombardian mascarpone.',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCmkgmYji4lyQn9v66Ojyo051glZacd4v5-cU5sPPVCIJFWVDdGy3VP_Gk5D5vXYe0j0ERxu95cxTwmjVKNy3YnFqwawcueGyPIjj4KclW2lctdfpB81E2VP2rM1sJnwpdxnlnB7wMej2tIPScUN2uGDkrSUdaYPfooN_ZNuf16We_YSPWJvTmzDea1zb1zgqB2DNuU67XjWyY5M2_2ZIOCFn1Xl32ddMP2OX218W6db8599i9q7Igg_w'
    },
    {
      title: 'Aerated Mascarpone Emulsion',
      time: '07:30 AM • Dairy Cold Kitchen',
      desc: 'Whipping fresh cream and whole milk curd without synthetic stabilizers to create our signature cloud density.',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7L74Nj_UZeopFQU9rAtx3Tz3tYVO9MLPJIvmdPteI5nlZZ6KdAWJa3jud1zqiUjzDk1BxAXIZ6OoK9io9-OYNrMmjP5h4NGzzjWevj2QZzdEnU1N7MLdVt-N-4pTugRuxq3e0DNtPelfvs4OKjETdYWi4zP__WpHKGoaVZYyfBGXnc7ze-8aiUlK-BEYjUH5K4Yuk41_7GMb0B-k2jfXmgXefcouoAd2R-h264k3fEoAsq-X7EDtdWw'
    },
    {
      title: 'Bespoke Cocoa Sablé Baking',
      time: '09:00 AM • Pastry Ovens',
      desc: 'Slow-baked French butter and Valrhona cocoa biscuits that preserve distinct textural crunch when soaked.',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBv7-ATnMGFDd7gSB2NQrcH9O5wmEoYjrcWks3-p_WMNHChVgPboG7F7O2jwQ6BIyALU8tOtnwHOdhcEZVNHkiU5saLtk5Svvvwv2_lTduBI8Ucb2qWqAl4zJLhLA_HLRBbtNqUQbaHgbGtJHBEPgxtCfEOEUvCoVt5HKadYYWRLxdSSI9IiS8GXbkw6z-_wDFMQx4vDx7kUFYL1_VcxbrJW-3cor8dbQKpTIyM1UB-wyYna1qf4orJ1Q'
    },
    {
      title: 'Morning Cocoa Dusting Ritual',
      time: '10:15 AM • Plating Counter',
      desc: 'Hand-sifting 100% Dutch-processed extra-brute cocoa over each individual tin with brass sifters.',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3fACTVIFyMDFXukitqJkzZgbMkZZH8Gixj3frT64bGfx_veONaRvsntAqooi0bIoDu1ZMEGeA4nViUnp87rssHro8zkFgxjALR4lECKs3kfzulbCQiG4QHNI84XEYrEjRO5L1GYLPR7g0OtTwY5pBUZLVnSZaOYTM7Vm05SpIZM8K0hrqXWMOeCJU3295TZk8GMbNQYtLXQBUe2PMWj2h_esJaOTXXixzAnIn3MkCSeasOE4yg7hifg'
    },
    {
      title: 'Calligraphy Card Inscribing',
      time: '11:00 AM • Packaging Salon',
      desc: 'Inscribing handwritten Copperplate messages on Italian cotton stock with vintage fountain pens.',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD_LYV-W4tKhakNyKWMoRYsclMfKbACgS3OtFCIkpvr0uhF-QtBUKkRxXWBF-H1ot4kqE7lkadv8t_K0nJ6-pdXkUJ97_Hee45klS_S0xWDTmrWtAm5F8ZypzyuPOI1YgSvoqdr60LLGoxXvwzIgUe5fnuEVOLZ18s8mjchLU8s9ux2qySt5B2ooxIohJA3nyHkAcbcUKmh9PhG2Nk5rh6OGiOgLIBYcAFkBkRK1wLDJpupHAR8K2Gvjw'
    },
    {
      title: 'Gold Monogram Wax Seal',
      time: '11:45 AM • Final Dispatch Inspection',
      desc: 'Each tin is wrapped in Japanese cotton cloth, bound with grosgrain ribbon, and hand-sealed with hot metallic wax.',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDojeH782EbX4br1I_YvoEdIwxEhnVvFS5X9F63tw-hK-unzMYJCQKwiaCiCpEm7Q0HQqxwzt71YKZRtcnc6mSSLf1i5nXnR_1puW7JsUTJwfnOK9oOK9nkwlaZ0BxXZbE0L-zJ6MM77QABQUGGztPworVh2tETQbvNuJjQkNPK-edif7vHmHrbIMC7QVKKTkGJNEnWf4vEG01SeXcB1N0upuhPsIlv0BEL4f4eDC9mTL4fROkqQk5E_g'
    }
  ];

  return `
    <div class="flex flex-col w-full bg-[#fcf9f6] text-[#1b1c1a]">
      <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-16">
        
        <!-- Header Section -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 pb-6 border-b border-[#eae8e5]">
          <div class="flex flex-col gap-1 max-w-2xl">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">Patisserie Gallery</span>
            <h1 class="font-display-hero text-[32px] md:text-[48px] text-[#1b1c1a] tracking-tight leading-tight">Visual Journal from the Atelier</h1>
            <p class="font-body-lg text-[15px] md:text-[17px] text-[#4e4540] mt-1">An intimate glimpse into our morning rituals, single-origin sourcing, and tactile craftsmanship.</p>
          </div>
          <button data-nav="menu" class="px-6 py-3 bg-[#000000] text-white rounded font-label-interactive text-[13px] uppercase tracking-wider hover:bg-[#785748] transition-colors shadow-sm">
            Explore Tiramisu Menu
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          ${stories.map(item => `
            <div class="flex flex-col bg-[#f6f3f0] rounded-xl overflow-hidden shadow-xs border border-[#eae8e5] group hover:shadow-md transition-all">
              <div class="aspect-[4/3] w-full overflow-hidden bg-[#eae8e5]">
                <div class="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-700" style="background-image: url('${item.img}')"></div>
              </div>
              <div class="p-6 flex flex-col gap-2">
                <span class="font-label-uppercase text-[10px] text-[#785748] font-bold">${item.time}</span>
                <h3 class="font-display-hero text-[19px] text-[#1b1c1a]">${item.title}</h3>
                <p class="font-body-sm text-[13px] text-[#4e4540] leading-relaxed">${item.desc}</p>
              </div>
            </div>
          `).join('')}
        </div>

      </div>
    </div>
  `;
}
