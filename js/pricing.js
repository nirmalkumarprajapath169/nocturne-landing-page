/**
 * PRICING ENGINE
 * ---------------------------------------------------------------
 * Multi-dimensional configuration matrix: tier x billing cycle x region.
 * Nothing here is a hardcoded "final price" — every number on screen
 * is derived at read-time from base rate, the annual multiplier, and
 * the regional tariff variable.
 *
 * Re-render guardrail: the card DOM (icons, feature lists, headings)
 * is built exactly ONCE on init. Every later currency/billing change
 * only touches the .price-card__amount text node for each card —
 * nothing above it in the tree is ever re-rendered or reflowed.
 * ---------------------------------------------------------------
 */
(function () {
  'use strict';

  var PRICING_MATRIX = {
    tiers: [
      {
        id: 'starter',
        name: 'Starter',
        baseMonthly: 19,
        features: ['3 pipelines', 'Hourly scheduling', 'Community support'],
        featured: false
      },
      {
        id: 'growth',
        name: 'Growth',
        baseMonthly: 49,
        features: ['25 pipelines', 'Adaptive overnight scheduling', 'Self-healing retries', 'Priority support'],
        featured: true
      },
      {
        id: 'scale',
        name: 'Scale',
        baseMonthly: 129,
        features: ['Unlimited pipelines', 'Isolated job sandboxes', 'Forecast-aware autoscaling', 'Dedicated support'],
        featured: false
      }
    ],
    // Flat annual discount multiplier (20% off): paying annually multiplies
    // the effective monthly rate by this factor.
    annualMultiplier: 0.8,
    // Regional currency + tariff matrix. "rate" converts a USD base unit
    // into the local currency; "tariff" is an additional regional variable
    // (e.g. local payment/processing overhead) applied on top.
    regions: {
      USD: { symbol: '$', rate: 1, tariff: 1.0 },
      INR: { symbol: '₹', rate: 83, tariff: 1.05 },
      EUR: { symbol: '€', rate: 0.92, tariff: 1.02 }
    }
  };

  var state = {
    cycle: 'monthly', // 'monthly' | 'annual'
    currency: 'USD'
  };

  var grid = document.getElementById('pricing-grid');
  if (!grid) return;

  function computePrice(tier, cycle, currencyCode) {
    var region = PRICING_MATRIX.regions[currencyCode];
    var cycleMultiplier = cycle === 'annual' ? PRICING_MATRIX.annualMultiplier : 1;
    var raw = tier.baseMonthly * cycleMultiplier * region.rate * region.tariff;
    // Round sensibly: whole units for INR, 2dp otherwise, but keep it
    // clean for display.
    var rounded = currencyCode === 'INR' ? Math.round(raw) : Math.round(raw * 100) / 100;
    return { amount: rounded, symbol: region.symbol };
  }

  function formatAmount(amount, symbol) {
    var hasDecimals = amount % 1 !== 0;
    var formatted = hasDecimals ? amount.toFixed(2) : String(amount);
    return symbol + formatted;
  }

  // ---- Build the static card shells ONCE ----
  function buildCards() {
    var frag = document.createDocumentFragment();

    PRICING_MATRIX.tiers.forEach(function (tier) {
      var card = document.createElement('article');
      card.className = 'price-card' + (tier.featured ? ' is-featured' : '');
      card.setAttribute('data-tier', tier.id);

      var tierLabel = document.createElement('p');
      tierLabel.className = 'price-card__tier';
      tierLabel.textContent = tier.name;

      var amount = document.createElement('p');
      amount.className = 'price-card__amount';
      amount.id = 'amount-' + tier.id;
      amount.setAttribute('aria-live', 'polite');

      var cycleLabel = document.createElement('p');
      cycleLabel.className = 'price-card__cycle';
      cycleLabel.id = 'cycle-' + tier.id;

      var list = document.createElement('ul');
      list.className = 'price-card__features';
      tier.features.forEach(function (f) {
        var li = document.createElement('li');
        li.textContent = f;
        list.appendChild(li);
      });

      var cta = document.createElement('a');
      cta.href = '#top';
      cta.className = 'btn ' + (tier.featured ? 'btn--primary' : 'btn--ghost');
      cta.textContent = 'Choose ' + tier.name;

      card.appendChild(tierLabel);
      card.appendChild(amount);
      card.appendChild(cycleLabel);
      card.appendChild(list);
      card.appendChild(cta);
      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  // ---- Isolated update: touches ONLY the amount + cycle text nodes ----
  function updatePrices() {
    PRICING_MATRIX.tiers.forEach(function (tier) {
      var priced = computePrice(tier, state.cycle, state.currency);
      var amountEl = document.getElementById('amount-' + tier.id);
      var cycleEl = document.getElementById('cycle-' + tier.id);
      if (amountEl) amountEl.textContent = formatAmount(priced.amount, priced.symbol);
      if (cycleEl) {
        cycleEl.textContent = state.cycle === 'annual'
          ? 'per month, billed annually'
          : 'per month';
      }
    });
  }

  function initControls() {
    var billingButtons = document.querySelectorAll('.billing-toggle__btn');
    billingButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.classList.contains('is-active')) return;
        billingButtons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        state.cycle = btn.getAttribute('data-cycle');
        updatePrices();
      });
    });

    var currencySelect = document.getElementById('currency-select');
    if (currencySelect) {
      currencySelect.addEventListener('change', function () {
        state.currency = currencySelect.value;
        updatePrices();
      });
    }
  }

  buildCards();
  updatePrices();
  initControls();
})();
