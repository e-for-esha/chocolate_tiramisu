import { state } from '../state.js';

export function renderHomeView() {
  const isBdt = state.currency === 'BDT';

  return `
    <div class="flex flex-col w-full">
      
      <!-- Hero Section -->
      <section class="relative w-full min-h-[780px] md:min-h-[870px] flex items-center justify-center overflow-hidden bg-[#fcf9f6] text-[#1b1c1a]">
        <div class="absolute inset-0 z-0 opacity-40">
          <div class="w-full h-full bg-cover bg-center" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuBHsGQpUa1fgliZx8YRci4qrRd1R740Mfxz3_fM6pUH-pGMR90cTLekSiEgb-P3Phowno6qTYMyldBCpHMDoGrV3TJgQefNkB5KKZLRtqrhtnDYfTlDn3zptQ5bpTiE6OCVqUGPMF19DSELjl8VhkkxK1qcLINK4VhzSQTf9BbAyWdvABokOZfUF8jMo7VXIwRh1QVbl0cfphBwCHvrU_HppRFon0sw1iejXnEAjjqG4c0XsncybM9N9g')"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-[#fcf9f6] via-[#fcf9f6]/60 to-transparent"></div>
        </div>

        <div class="relative z-10 max-w-5xl mx-auto px-4 md:px-8 text-center py-20 md:py-24 flex flex-col items-center gap-6 md:gap-8">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#eae8e5]/90 backdrop-blur-md shadow-xs">
            <span class="w-2 h-2 rounded-full bg-[#785748] animate-pulse"></span>
            <span class="font-label-uppercase text-[11px] text-[#4e4540] tracking-widest uppercase">Atelier Edition No. 04</span>
          </div>

          <h1 class="font-display-hero text-[38px] sm:text-[52px] md:text-[64px] leading-tight md:leading-[1.12] tracking-tight max-w-4xl text-[#1b1c1a]">
            A Dessert Made to be Remembered
          </h1>

          <p class="font-body-lg text-[16px] md:text-[18px] text-[#4e4540] max-w-2xl leading-relaxed">
            Rich mascarpone &amp; slow-crafted layers infused with single-origin espresso, bespoke cocoa sablé, and artisanal dark chocolate crisps.
          </p>

          <div class="flex flex-col sm:flex-row items-center gap-4 pt-4 w-full sm:w-auto">
            <button data-nav="menu" class="w-full sm:w-auto px-8 py-4 bg-[#000000] text-[#ffffff] font-label-interactive text-[14px] rounded hover:bg-[#785748] transition-all shadow-lg hover:shadow-xl">
              Explore the Collection
            </button>
            <a href="#philosophy" class="w-full sm:w-auto px-8 py-4 bg-transparent text-[#1b1c1a] border border-[#d1c4bd] font-label-interactive text-[14px] rounded hover:bg-[#f0edea] transition-all">
              Read the Story
            </a>
          </div>
        </div>
      </section>

      <!-- Brand Philosophy Quote -->
      <section class="w-full py-16 md:py-20 bg-[#f6f3f0]" id="philosophy">
        <div class="max-w-4xl mx-auto px-4 md:px-8 text-center flex flex-col items-center gap-5">
          <span class="material-symbols-outlined text-[#785748] text-4xl">format_quote</span>
          <blockquote class="font-display-hero text-[22px] sm:text-[28px] md:text-[32px] italic text-[#1b1c1a] leading-snug">
            "True luxury in pastry is not about excess, but about the profound restraint required to let each pure ingredient speak in absolute silence."
          </blockquote>
          <div class="flex flex-col items-center gap-1 pt-2">
            <span class="font-label-uppercase text-[12px] text-[#1b1c1a] tracking-widest font-semibold">Esha</span>
            <span class="font-body-sm text-[13px] text-[#80756f]">Founder &amp; Master Pâtissier</span>
          </div>
        </div>
      </section>

      <!-- The Three Pillars of Craft -->
      <section class="w-full py-16 md:py-24 bg-[#fcf9f6]">
        <div class="max-w-7xl mx-auto px-4 md:px-8 lg:px-16">
          <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span class="font-label-uppercase text-[11px] text-[#785748] tracking-widest block mb-1 uppercase font-semibold">Artisanal Integrity</span>
              <h2 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a]">The Three Pillars of Craft</h2>
            </div>
            <p class="font-body-md text-[15px] text-[#4e4540] max-w-md">Every layer is harmonized to achieve an ethereal balance of texture, temperature, and deep aromatic complexity.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <!-- Pillar 1 -->
            <div class="flex flex-col gap-5 bg-[#f6f3f0] p-6 md:p-8 rounded-xl transition-all duration-300 hover:shadow-md">
              <div class="aspect-[4/3] w-full overflow-hidden rounded">
                <div class="w-full h-full bg-cover bg-center hover:scale-105 transition-transform duration-500" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuCmkgmYji4lyQn9v66Ojyo051glZacd4v5-cU5sPPVCIJFWVDdGy3VP_Gk5D5vXYe0j0ERxu95cxTwmjVKNy3YnFqwawcueGyPIjj4KclW2lctdfpB81E2VP2rM1sJnwpdxnlnB7wMej2tIPScUN2uGDkrSUdaYPfooN_ZNuf16We_YSPWJvTmzDea1zb1zgqB2DNuU67XjWyY5M2_2ZIOCFn1Xl32ddMP2OX218W6db8599i9q7Igg_w')"></div>
              </div>
              <div class="flex flex-col gap-1.5">
                <span class="font-label-uppercase text-[11px] text-[#785748] font-bold">01 / Infusion</span>
                <h3 class="font-display-hero text-[22px] text-[#1b1c1a]">Single-Origin Espresso</h3>
                <p class="font-body-md text-[14px] text-[#4e4540] leading-relaxed">Roast-matched beans yielding intense chocolate and bergamot notes, perfectly balanced to saturate the delicate sablé.</p>
              </div>
            </div>

            <!-- Pillar 2 -->
            <div class="flex flex-col gap-5 bg-[#f6f3f0] p-6 md:p-8 rounded-xl md:-mt-6 transition-all duration-300 hover:shadow-md border border-[#785748]/15">
              <div class="aspect-[4/3] w-full overflow-hidden rounded">
                <div class="w-full h-full bg-cover bg-center hover:scale-105 transition-transform duration-500" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuB7L74Nj_UZeopFQU9rAtx3Tz3tYVO9MLPJIvmdPteI5nlZZ6KdAWJa3jud1zqiUjzDk1BxAXIZ6OoK9io9-OYNrMmjP5h4NGzzjWevj2QZzdEnU1N7MLdVt-N-4pTugRuxq3e0DNtPelfvs4OKjETdYWi4zP__WpHKGoaVZYyfBGXnc7ze-8aiUlK-BEYjUH5K4Yuk41_7GMb0B-k2jfXmgXefcouoAd2R-h264k3fEoAsq-X7EDtdWw')"></div>
              </div>
              <div class="flex flex-col gap-1.5">
                <span class="font-label-uppercase text-[11px] text-[#785748] font-bold">02 / Texture</span>
                <h3 class="font-display-hero text-[22px] text-[#1b1c1a]">Velvet Mascarpone</h3>
                <p class="font-body-md text-[14px] text-[#4e4540] leading-relaxed">Sourced fresh from Lombardy dairy farms, whipped to a cloud-like density that melts instantaneously on the palate.</p>
              </div>
            </div>

            <!-- Pillar 3 -->
            <div class="flex flex-col gap-5 bg-[#f6f3f0] p-6 md:p-8 rounded-xl transition-all duration-300 hover:shadow-md">
              <div class="aspect-[4/3] w-full overflow-hidden rounded">
                <div class="w-full h-full bg-cover bg-center hover:scale-105 transition-transform duration-500" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuBv7-ATnMGFDd7gSB2NQrcH9O5wmEoYjrcWks3-p_WMNHChVgPboG7F7O2jwQ6BIyALU8tOtnwHOdhcEZVNHkiU5saLtk5Svvvwv2_lTduBI8Ucb2qWqAl4zJLhLA_HLRBbtNqUQbaHgbGtJHBEPgxtCfEOEUvCoVt5HKadYYWRLxdSSI9IiS8GXbkw6z-_wDFMQx4vDx7kUFYL1_VcxbrJW-3cor8dbQKpTIyM1UB-wyYna1qf4orJ1Q')"></div>
              </div>
              <div class="flex flex-col gap-1.5">
                <span class="font-label-uppercase text-[11px] text-[#785748] font-bold">03 / Finish</span>
                <h3 class="font-display-hero text-[22px] text-[#1b1c1a]">Craft Cocoa Sablé</h3>
                <p class="font-body-md text-[14px] text-[#4e4540] leading-relaxed">Hand-baked cocoa sablé biscuits providing an exquisite structural crunch against the yielding creaminess of the layers.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Seasonal Flavor Architecture -->
      <section class="w-full py-16 md:py-24 bg-[#eae8e5]/40" id="collection">
        <div class="max-w-7xl mx-auto px-4 md:px-8 lg:px-16">
          <div class="text-center max-w-2xl mx-auto mb-12 flex flex-col items-center gap-2">
            <span class="font-label-uppercase text-[11px] text-[#785748] tracking-widest uppercase font-semibold">Limited Batches</span>
            <h2 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a]">Seasonal Flavor Architecture</h2>
            <p class="font-body-md text-[15px] text-[#4e4540]">Handcrafted in limited daily quantities. Reserved for connoisseurs of authentic Italian patisserie.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <!-- Product Card 1 -->
            <div class="bg-[#fcf9f6] p-6 md:p-8 rounded-xl flex flex-col gap-5 shadow-sm border border-[#eae8e5]">
              <div class="aspect-[4/5] w-full overflow-hidden rounded relative">
                <div class="w-full h-full bg-cover bg-center hover:scale-105 transition-transform duration-700" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuCtZCHffvG4pNj-vrzuSM21KM0yj7TuVJ0AtwMKwkRbQoVI0Du3aDm5tARbqlC_S0d7saRZJnO1qWRaUJWj8BBbhsLkc6pDIlZcGNW-NKU2uWeT7JCtQEJIdTgwTfsHjXANk_6wNpLO-X2PZuf8nnqKgAocDaJIE43SUDZ-mAP4K5JRywKETpqu1n5rD-sAPlnUuBNN3VsaYaosFtxwFcOqpwKWUF14ftJnQN0IogFjAsf4E7resxBrdQ')"></div>
                <span class="absolute top-4 left-4 bg-[#fcf9f6]/95 backdrop-blur-md px-3 py-1 rounded text-[10px] font-label-uppercase text-[#1b1c1a] font-bold uppercase tracking-wider">Signature Edition</span>
              </div>
              <div class="flex justify-between items-start gap-4">
                <div>
                  <h3 class="font-display-hero text-[22px] text-[#1b1c1a]">The Signature Dark Tiramisu</h3>
                  <p class="font-body-sm text-[13px] text-[#4e4540] mt-1">Single-origin espresso, 72% Venezuelan dark chocolate, Madagascan vanilla mascarpone.</p>
                </div>
                <span class="font-caption-price text-[18px] text-[#1b1c1a] font-bold whitespace-nowrap">
                  ${isBdt ? '৳2,250' : '$58'}
                </span>
              </div>
              <button data-add-id="classic-milanese" class="w-full py-3.5 bg-[#000000] text-[#ffffff] font-label-interactive text-[13px] tracking-wider uppercase rounded hover:bg-[#785748] transition-colors">
                Reserve Creation
              </button>
            </div>

            <!-- Product Card 2 -->
            <div class="bg-[#fcf9f6] p-6 md:p-8 rounded-xl flex flex-col gap-5 shadow-sm border border-[#eae8e5]">
              <div class="aspect-[4/5] w-full overflow-hidden rounded relative">
                <div class="w-full h-full bg-cover bg-center hover:scale-105 transition-transform duration-700" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuDOL3hYCSWK0xtGaDVqg1hECkoXbz7qD9eDYZ8wBcbRPYrvh40iqp7xkCqbMrXM399L012RI3gK090bk9hBf1Wh4iaHFSRAMbBXnOtQR2k287FJ6DYOXeNjM9TgI2qqN6PslRwIJkuAtzBdWYBiwaAsaNjH4SC13oaZshJOlfbJflqnh42R0jgd2n36_zAQ6la4wuaN9M4ovv6TLfGRrqj_smeVDKqy60c0KJcvIbvMR5CVsUT5_bCRTA')"></div>
                <span class="absolute top-4 left-4 bg-[#fcf9f6]/95 backdrop-blur-md px-3 py-1 rounded text-[10px] font-label-uppercase text-[#1b1c1a] font-bold uppercase tracking-wider">Winter Seasonal</span>
              </div>
              <div class="flex justify-between items-start gap-4">
                <div>
                  <h3 class="font-display-hero text-[22px] text-[#1b1c1a]">Hazelnut Praline &amp; Espresso</h3>
                  <p class="font-body-sm text-[13px] text-[#4e4540] mt-1">Piedmont IGP hazelnut paste, dark chocolate sablé crunch, smoked espresso reduction.</p>
                </div>
                <span class="font-caption-price text-[18px] text-[#1b1c1a] font-bold whitespace-nowrap">
                  ${isBdt ? '৳2,450' : '$64'}
                </span>
              </div>
              <button data-add-id="piedmont-hazelnut" class="w-full py-3.5 bg-[#000000] text-[#ffffff] font-label-interactive text-[13px] tracking-wider uppercase rounded hover:bg-[#785748] transition-colors">
                Reserve Creation
              </button>
            </div>
          </div>

          <div class="flex justify-center mt-12">
            <button data-nav="menu" class="inline-flex items-center gap-2 font-label-interactive text-[14px] text-[#1b1c1a] hover:text-[#785748] transition-colors font-semibold">
              <span>Discover Current Atelier Selection</span>
              <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Preserved at Precision Temperatures -->
      <section class="w-full py-16 md:py-24 bg-[#fcf9f6]">
        <div class="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div class="md:col-span-6 flex flex-col gap-6">
            <span class="font-label-uppercase text-[11px] text-[#785748] tracking-widest uppercase font-semibold">Cold Chain Integrity</span>
            <h2 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a]">Preserved at Precision Temperatures</h2>
            <p class="font-body-lg text-[16px] md:text-[18px] text-[#4e4540] leading-relaxed">
              To preserve the delicate emulsion of fresh mascarpone and volatile espresso aromatics, every order is packed in custom thermal vessels calibrated to maintain optimal cool-chain conditions from our Milanese kitchen to your doorstep.
            </p>
            <div class="grid grid-cols-2 gap-6 pt-2">
              <div class="flex flex-col gap-1 border-l-2 border-[#785748] pl-4">
                <span class="font-display-hero text-[24px] text-[#1b1c1a]">4°C - 6°C</span>
                <span class="font-body-sm text-[13px] text-[#80756f]">Strict Transit Climate</span>
              </div>
              <div class="flex flex-col gap-1 border-l-2 border-[#785748] pl-4">
                <span class="font-display-hero text-[24px] text-[#1b1c1a]">Compostable</span>
                <span class="font-body-sm text-[13px] text-[#80756f]">Thermal Packaging</span>
              </div>
            </div>
          </div>
          <div class="md:col-span-6">
            <div class="aspect-[4/3] w-full overflow-hidden rounded-xl shadow-md border border-[#eae8e5]">
              <div class="w-full h-full bg-cover bg-center" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuDxQevJYoiX9ikJI857CUNrJezPXQYxGOC-XBK6SvfhpKi9AKtyX52yXTG3cEf_aXgtFv-KS8VJGMIi7fxPcMqMhPgCgSd0nupBDopunDVogZ65rmceimFjZQuKX1oaXpkIlweeBn__TiLWNHnPK5XLEdnwN9Tx994f9oNxNCC8v-Uz_5_P__wsn8F2wwxfIB9jZU4_tx6by6XCqV38xrwlumds9v9prpZ89uUW7A_7SNrBtJilPAn-Dw')"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- Visual Journal ('Moments from the Atelier') -->
      <section class="w-full py-16 md:py-24 bg-[#f6f3f0]">
        <div class="max-w-7xl mx-auto px-4 md:px-8 lg:px-16">
          <div class="text-center max-w-2xl mx-auto mb-12 flex flex-col items-center gap-2">
            <span class="font-label-uppercase text-[11px] text-[#785748] tracking-widest uppercase font-semibold">Visual Journal</span>
            <h2 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a]">Moments from the Atelier</h2>
            <p class="font-body-md text-[15px] text-[#4e4540]">A glimpse into our daily craft, morning roasting routines, and artisanal plating.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div class="aspect-[3/4] overflow-hidden rounded-xl group relative cursor-pointer" data-nav="gallery">
              <div class="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuD3fACTVIFyMDFXukitqJkzZgbMkZZH8Gixj3frT64bGfx_veONaRvsntAqooi0bIoDu1ZMEGeA4nViUnp87rssHro8zkFgxjALR4lECKs3kfzulbCQiG4QHNI84XEYrEjRO5L1GYLPR7g0OtTwY5pBUZLVnSZaOYTM7Vm05SpIZM8K0hrqXWMOeCJU3295TZk8GMbNQYtLXQBUe2PMWj2h_esJaOTXXixzAnIn3MkCSeasOE4yg7hifg')"></div>
              <div class="absolute inset-0 bg-[#000000]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <span class="text-white text-xs font-medium">Morning Cocoa Sifting</span>
              </div>
            </div>

            <div class="aspect-[3/4] overflow-hidden rounded-xl group relative cursor-pointer" data-nav="gallery">
              <div class="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuCmMqJMLO2df-y7WOIAWoeCXPj_TOzqcEM2S0YkFtiPkdjZWnpov3e0GAsBjwUC56R_4ZF5_6I-M4B6QaoVBzKDuYxxkVdRjZ4ewe_bgYIjPEBQVbAPIPU6YB29rScZrPYIKG6OoSBv_GQ5LIEusH5Xf6vQmwKdYjKNJDPJt_XVMWe3Ps1yEfJXmG_BulV9V6OG5exY36XSHP4QYRaN-QzmRsBwRwQeGv8TjEaWB_I2N09fl0_MiLzV5w')"></div>
              <div class="absolute inset-0 bg-[#000000]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <span class="text-white text-xs font-medium">Single-Origin Roast Match</span>
              </div>
            </div>

            <div class="aspect-[3/4] overflow-hidden rounded-xl group relative cursor-pointer" data-nav="gallery">
              <div class="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuD_LYV-W4tKhakNyKWMoRYsclMfKbACgS3OtFCIkpvr0uhF-QtBUKkRxXWBF-H1ot4kqE7lkadv8t_K0nJ6-pdXkUJ97_Hee45klS_S0xWDTmrWtAm5F8ZypzyuPOI1YgSvoqdr60LLGoxXvwzIgUe5fnuEVOLZ18s8mjchLU8s9ux2qySt5B2ooxIohJA3nyHkAcbcUKmh9PhG2Nk5rh6OGiOgLIBYcAFkBkRK1wLDJpupHAR8K2Gvjw')"></div>
              <div class="absolute inset-0 bg-[#000000]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <span class="text-white text-xs font-medium">Nonna's Parchment Recipe</span>
              </div>
            </div>

            <div class="aspect-[3/4] overflow-hidden rounded-xl group relative cursor-pointer" data-nav="gallery">
              <div class="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuDojeH782EbX4br1I_YvoEdIwxEhnVvFS5X9F63tw-hK-unzMYJCQKwiaCiCpEm7Q0HQqxwzt71YKZRtcnc6mSSLf1i5nXnR_1puW7JsUTJwfnOK9oOK9nkwlaZ0BxXZbE0L-zJ6MM77QABQUGGztPworVh2tETQbvNuJjQkNPK-edif7vHmHrbIMC7QVKKTkGJNEnWf4vEG01SeXcB1N0upuhPsIlv0BEL4f4eDC9mTL4fROkqQk5E_g')"></div>
              <div class="absolute inset-0 bg-[#000000]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <span class="text-white text-xs font-medium">Wax Seal &amp; Grosgrain Ribbon</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Echoes from Private Tables -->
      <section class="w-full py-16 md:py-24 bg-[#fcf9f6]">
        <div class="max-w-5xl mx-auto px-4 md:px-8">
          <div class="text-center mb-12">
            <span class="font-label-uppercase text-[11px] text-[#785748] tracking-widest block mb-1 uppercase font-semibold">Testimonials</span>
            <h2 class="font-display-hero text-[30px] md:text-[44px] text-[#1b1c1a]">Echoes from Private Tables</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div class="bg-[#f6f3f0] p-8 rounded-xl flex flex-col justify-between gap-6 shadow-sm border border-[#eae8e5]">
              <p class="font-body-lg text-[16px] italic text-[#1b1c1a] leading-relaxed">
                "The texture defies logic—it is impossibly light yet leaves an intensely rich lingering note of espresso and dark chocolate. Esha has elevated tiramisu into fine art."
              </p>
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-[#eae8e5] flex items-center justify-center font-label-interactive text-[#1b1c1a] font-bold">MC</div>
                <div>
                  <span class="font-label-interactive text-[14px] text-[#1b1c1a] block font-semibold">Countess Maria C.</span>
                  <span class="font-body-sm text-[12px] text-[#80756f]">Milan &amp; Lake Como</span>
                </div>
              </div>
            </div>

            <div class="bg-[#f6f3f0] p-8 rounded-xl flex flex-col justify-between gap-6 shadow-sm border border-[#eae8e5]">
              <p class="font-body-lg text-[16px] italic text-[#1b1c1a] leading-relaxed">
                "We ordered the bespoke tasting boxes for an intimate dinner party. Our guests are still talking about the cocoa sablé crunch weeks later. Simply unforgettable."
              </p>
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-[#eae8e5] flex items-center justify-center font-label-interactive text-[#1b1c1a] font-bold">JD</div>
                <div>
                  <span class="font-label-interactive text-[14px] text-[#1b1c1a] block font-semibold">Julian D.</span>
                  <span class="font-body-sm text-[12px] text-[#80756f]">Mayfair, London</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  `;
}
