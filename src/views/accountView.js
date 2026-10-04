import { state } from '../state.js';
import { renderCustomSelect } from '../components/customSelect.js';

export const CITY_OPTIONS = [
  { value: 'Milano (Via Monte Napoleone)', label: 'Milano', subtext: 'Via Monte Napoleone Atelier' },
  { value: 'Roma (Via dei Condotti)', label: 'Roma', subtext: 'Via dei Condotti Atelier' },
  { value: 'London (Mayfair Atelier)', label: 'London', subtext: 'Mayfair Boutique & Salon' }
];

export let selectedCity = 'Milano (Via Monte Napoleone)';

export function setSelectedCity(city) {
  selectedCity = city;
}

export let accountMode = 'signin'; // 'signin' | 'signup'

export function setAccountMode(mode) {
  accountMode = mode;
}

export function renderAccountView() {
  const isMember = !!state.user;

  return `
    <div class="flex flex-col w-full bg-[#fcf9f6] text-[#1b1c1a]">
      <div class="w-full px-4 md:px-8 lg:px-16 py-10 md:py-16">
        
        <!-- Header Section -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#eae8e5]">
          <div class="flex flex-col gap-1 max-w-2xl">
            <span class="font-label-uppercase text-[11px] tracking-widest uppercase text-[#785748] font-bold">Atelier Member Access</span>
            <h1 class="font-display-hero text-[32px] md:text-[48px] text-[#1b1c1a] tracking-tight leading-tight">Your Account &amp; Vault</h1>
            <p class="font-body-lg text-[15px] md:text-[17px] text-[#4e4540] mt-1">Manage your private tasting reservations, bespoke delivery preferences, and acquire limited daily batches from our Milanese kitchen.</p>
          </div>
          <div class="hidden lg:flex items-center gap-2 bg-[#f0edea] px-4 py-2.5 rounded-xl border border-[#eae8e5]">
            <span class="material-symbols-outlined text-[#785748] text-[20px]">verified</span>
            <span class="font-label-interactive text-[13px] text-[#4e4540]">Secure Vault Encryption Active</span>
          </div>
        </div>

        <!-- Main Asymmetric Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <!-- Left Column: Founder Promise & Editorial Visual (5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6">
            
            <div class="bg-[#f0edea] p-6 md:p-8 rounded-xl flex flex-col gap-4 relative overflow-hidden border border-[#eae8e5]">
              <div class="absolute -right-16 -bottom-16 w-48 h-48 rounded-full bg-[#ffddb8]/20 blur-2xl pointer-events-none"></div>
              <div class="flex items-center justify-between">
                <span class="font-label-uppercase text-[11px] tracking-widest text-[#4e4540] font-bold">Founder Promise</span>
                <span class="font-display-hero text-[17px] italic text-[#785748]">by Esha</span>
              </div>
              <p class="font-body-md text-[14px] text-[#1b1c1a] italic leading-relaxed">
                "Every tiramisu batch is spun at dawn using single-origin Venezuelan cacao, mascarpone sourced directly from Lombardy family dairies, and freshly pulled espresso shots. Your membership guarantees priority allocation before daily reserves close."
              </p>
              <div class="pt-2 flex items-center gap-3">
                <div class="w-12 h-12 rounded-full overflow-hidden border border-[#785748]/30">
                  <img class="w-full h-full object-cover" alt="Esha Kapoor" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC7cCO7tw2rNN8CuC_1JtxE-HGOPhpDUW5vM_qEtByDvNGDj02GOGJmndYdsJG1sKBVMTo_nRmOYclXaMB4n4xc4_0ls8bFMUKZigk9R7C5tfDF82HskaFl1Hg2hYsCG8y3S9J9EmAA4ebBy1915Y7LtFf_qozYYvDI8vJbCgDkWdxWrd5AbJcjUZsKAG0u_oaLW-gNd3Gvkhgd0ZGFp23jFUlOGXu7NwWRg9qHeLTdwLKquLmmf_v5sA"/>
                </div>
                <div>
                  <span class="font-label-interactive text-[14px] block text-[#1b1c1a] font-semibold">Esha Kapoor</span>
                  <span class="font-body-sm text-[12px] text-[#80756f] block">Master Patissier &amp; Founder</span>
                </div>
              </div>
            </div>

            <!-- Privileges Mini List -->
            <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl flex flex-col gap-4 border border-[#eae8e5]">
              <span class="font-label-uppercase text-[11px] tracking-widest text-[#1b1c1a] font-bold uppercase">Member Privileges</span>
              <div class="flex flex-col gap-3 font-body-sm text-[13px] text-[#4e4540]">
                <div class="flex items-start gap-2.5">
                  <span class="material-symbols-outlined text-[#785748] text-[18px] mt-0.5">check_circle</span>
                  <span>Early access to seasonal truffle &amp; Grand Marnier limited editions</span>
                </div>
                <div class="flex items-start gap-2.5">
                  <span class="material-symbols-outlined text-[#785748] text-[18px] mt-0.5">check_circle</span>
                  <span>Complimentary cold-chain insured express courier delivery</span>
                </div>
                <div class="flex items-start gap-2.5">
                  <span class="material-symbols-outlined text-[#785748] text-[18px] mt-0.5">check_circle</span>
                  <span>Invitation to private virtual masterclasses and tasting salons</span>
                </div>
              </div>
            </div>

          </div>

          <!-- Right Column: Authentication Card / Member Vault (7 cols) -->
          <div class="lg:col-span-7">
            ${isMember ? `
              <!-- Member Vault Active Screen -->
              <div class="bg-[#f6f3f0] p-6 md:p-8 rounded-xl shadow-sm border border-[#eae8e5] flex flex-col gap-6">
                <div class="flex items-center justify-between pb-4 border-b border-[#d1c4bd]/40">
                  <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-full bg-[#785748] text-white flex items-center justify-center font-display-hero text-lg">
                      ${state.user.name.charAt(0)}
                    </div>
                    <div>
                      <h2 class="font-display-hero text-[22px] text-[#1b1c1a]">${state.user.name}</h2>
                      <span class="font-body-sm text-[12px] text-[#80756f]">${state.user.email} • Atelier Connoisseur Patron</span>
                    </div>
                  </div>
                  <button id="logout-btn" class="px-3 py-1.5 border border-[#d1c4bd] hover:bg-[#eae8e5] rounded text-xs font-label-interactive">Sign Out</button>
                </div>

                <!-- Active Dispatch Tracking Widget -->
                <div class="bg-white p-5 rounded-xl border border-[#d1c4bd] flex flex-col gap-3">
                  <div class="flex items-center justify-between">
                    <span class="font-label-uppercase text-[11px] text-[#785748] font-bold">Active Transit Allocation</span>
                    <span class="px-2 py-0.5 rounded-full bg-[#d6c3b8]/40 text-[#241913] text-[11px] font-medium flex items-center gap-1">
                      <span class="w-2 h-2 rounded-full bg-[#785748] animate-ping"></span>
                      Transit at 4.2°C Calibrated
                    </span>
                  </div>
                  <h3 class="font-display-hero text-[18px]">Order #ESH-884920 • Milanese Reserve Batch</h3>
                  <div class="w-full bg-[#eae8e5] h-2 rounded-full overflow-hidden">
                    <div class="bg-[#785748] h-full rounded-full" style="width: 70%;"></div>
                  </div>
                  <div class="flex justify-between text-[12px] text-[#80756f]">
                    <span>Atelier Hand-Crafting Complete</span>
                    <span class="font-semibold text-[#1b1c1a]">Chilled Courier Out for Dispatch</span>
                    <span>Doorstep Arrival</span>
                  </div>
                </div>

                <!-- Saved Addresses & Atelier Preferences -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="bg-white p-4 rounded-lg border border-[#eae8e5]">
                    <span class="font-label-uppercase text-[10px] text-[#80756f] block mb-1">Primary Chilled Address</span>
                    <p class="font-body-sm text-[13px] text-[#1b1c1a] font-medium">Via Monte Napoleone 8, Milan</p>
                    <p class="font-body-sm text-[12px] text-[#80756f]">Preferred window: Morning (10 AM - 1 PM)</p>
                  </div>
                  <div class="bg-white p-4 rounded-lg border border-[#eae8e5]">
                    <span class="font-label-uppercase text-[10px] text-[#80756f] block mb-1">Patron Concierge</span>
                    <p class="font-body-sm text-[13px] text-[#1b1c1a] font-medium">Direct Line to Head Pâtissier</p>
                    <p class="font-body-sm text-[12px] text-[#785748]">concierge@esha-tiramisu.com</p>
                  </div>
                </div>
              </div>
            ` : `
              <!-- Auth Card -->
              <div class="bg-[#f6f3f0] p-6 md:p-10 rounded-xl shadow-sm border border-[#eae8e5] flex flex-col gap-6">
                
                <!-- Auth Tabs -->
                <div class="flex items-center bg-[#eae8e5] p-1 rounded-lg">
                  <button id="auth-tab-signin" class="flex-1 py-2 px-4 rounded-md font-label-interactive text-[13px] transition-all ${accountMode === 'signin' ? 'bg-[#ffffff] text-[#1b1c1a] shadow-xs font-semibold' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">Sign In</button>
                  <button id="auth-tab-signup" class="flex-1 py-2 px-4 rounded-md font-label-interactive text-[13px] transition-all ${accountMode === 'signup' ? 'bg-[#ffffff] text-[#1b1c1a] shadow-xs font-semibold' : 'text-[#4e4540] hover:text-[#1b1c1a]'}">Create Account</button>
                </div>

                <!-- Google Auth Button -->
                <button id="google-auth-btn" class="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white hover:bg-[#eae8e5] text-[#1b1c1a] font-label-interactive text-[13px] rounded-lg transition-colors shadow-xs border border-[#d1c4bd]" type="button">
                  <svg class="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"></path>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"></path>
                  </svg>
                  <span>Continue with Google Authentication</span>
                </button>

                <div class="flex items-center gap-4 text-[#80756f]">
                  <div class="flex-1 h-[1px] bg-[#d1c4bd]/40"></div>
                  <span class="font-body-sm text-[11px] uppercase tracking-widest text-[#80756f]">or via atelier credentials</span>
                  <div class="flex-1 h-[1px] bg-[#d1c4bd]/40"></div>
                </div>

                <!-- Form Area -->
                <form id="auth-form" class="flex flex-col gap-4">
                  ${accountMode === 'signup' ? `
                    <div class="flex flex-col gap-1.5">
                      <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="fullname">Full Name</label>
                      <input id="auth-fullname" class="bg-white border border-[#d1c4bd] px-4 py-2.5 rounded-lg font-body-md text-[14px] text-[#1b1c1a] outline-none focus:border-[#1b1c1a]" placeholder="e.g. Contessa Elena Vance" type="text" required/>
                    </div>
                  ` : ''}

                  <div class="flex flex-col gap-1.5">
                    <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="email">Email Address</label>
                    <input id="auth-email" class="bg-white border border-[#d1c4bd] px-4 py-2.5 rounded-lg font-body-md text-[14px] text-[#1b1c1a] outline-none focus:border-[#1b1c1a]" placeholder="patron@atelier-esha.com" type="email" required/>
                  </div>

                  <div class="flex flex-col gap-1.5">
                    <div class="flex items-center justify-between">
                      <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="password">Password</label>
                      <a href="#" class="font-body-sm text-[12px] text-[#785748] hover:text-[#1b1c1a] transition-colors" onclick="alert('Password reset instructions dispatched to your email.')">Forgot password?</a>
                    </div>
                    <input id="auth-password" class="bg-white border border-[#d1c4bd] px-4 py-2.5 rounded-lg font-body-md text-[14px] text-[#1b1c1a] outline-none focus:border-[#1b1c1a]" placeholder="••••••••••••" type="password" required/>
                  </div>

                  ${accountMode === 'signup' ? `
                    <div class="flex flex-col gap-1.5">
                      <label class="font-label-uppercase text-[11px] tracking-wider text-[#1b1c1a] font-semibold" for="city">Preferred Atelier City</label>
                      ${renderCustomSelect({
                        id: 'auth-city',
                        selectedValue: selectedCity,
                        options: CITY_OPTIONS
                      })}
                    </div>
                  ` : ''}

                  <div class="pt-2">
                    <button class="w-full py-4 bg-[#000000] hover:bg-[#785748] text-[#ffffff] font-label-interactive text-[13px] tracking-wider uppercase rounded-lg transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer" type="submit">
                      <span>${accountMode === 'signin' ? 'Sign in to Atelier' : 'Create Atelier Account'}</span>
                      <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </div>
                </form>

                <div class="pt-1 flex items-center justify-center gap-2 text-[#80756f] font-body-sm text-[12px] text-center">
                  <span class="material-symbols-outlined text-[16px]">lock</span>
                  <span>Protected by 256-bit SSL encryption &amp; strict patron confidentiality.</span>
                </div>
              </div>
            `}
          </div>

        </div>
      </div>
    </div>
  `;
}
