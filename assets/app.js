/**
 * LUKB Economic & Central Bank Dashboard Controller
 * Pure Vanilla JS - Standalone, robust normalization for user JSON formats
 */

// Global state
const DashboardState = {
  activeTab: 'macro',
  macroFilterCountry: 'all',
  selectedBanks: new Set(['SNB', 'EZB', 'Fed', 'BoE', 'BoJ']),
  cbView: 'table'
};

// All 10 tracked central banks configuration
const CENTRAL_BANKS_CONFIG = [
  { id: 'SNB', name: 'SNB (Schweiz)', bankKey: 'SNB', code: 'CH', defaultSelected: true },
  { id: 'EZB', name: 'EZB (Euroraum)', bankKey: 'EZB', code: 'EU', defaultSelected: true },
  { id: 'Fed', name: 'Fed (USA)', bankKey: 'Fed', code: 'US', defaultSelected: true },
  { id: 'BoE', name: 'BoE (UK)', bankKey: 'BoE', code: 'GB', defaultSelected: true },
  { id: 'BoJ', name: 'BoJ (Japan)', bankKey: 'BoJ', code: 'JP', defaultSelected: true },
  { id: 'BoC', name: 'BoC (Kanada)', bankKey: 'BoC', code: 'CA', defaultSelected: false },
  { id: 'RBA', name: 'RBA (Australien)', bankKey: 'RBA', code: 'AU', defaultSelected: false },
  { id: 'Norges Bank', name: 'Norges Bank (Norwegen)', bankKey: 'Norges Bank', code: 'NO', defaultSelected: false },
  { id: 'Riksbank', name: 'Riksbank (Schweden)', bankKey: 'Riksbank', code: 'SE', defaultSelected: false },
  { id: 'RBNZ', name: 'RBNZ (Neuseeland)', bankKey: 'RBNZ', code: 'NZ', defaultSelected: false }
];

// Country & Flag Code Mapping
const COUNTRY_MAP = {
  'schweiz': { code: 'ch', name: 'Schweiz' },
  'ch': { code: 'ch', name: 'Schweiz' },
  'deutschland': { code: 'de', name: 'Deutschland' },
  'de': { code: 'de', name: 'Deutschland' },
  'eurozone': { code: 'eu', name: 'Eurozone' },
  'euroraum': { code: 'eu', name: 'Euroraum' },
  'eu': { code: 'eu', name: 'Eurozone' },
  'usa': { code: 'us', name: 'USA' },
  'us': { code: 'us', name: 'USA' },
  'uk': { code: 'gb', name: 'UK' },
  'grossbritannien': { code: 'gb', name: 'UK' },
  'gb': { code: 'gb', name: 'UK' },
  'japan': { code: 'jp', name: 'Japan' },
  'jp': { code: 'jp', name: 'Japan' },
  'china': { code: 'cn', name: 'China' },
  'cn': { code: 'cn', name: 'China' },
  'indien': { code: 'in', name: 'Indien' },
  'in': { code: 'in', name: 'Indien' },
  'brasilien': { code: 'br', name: 'Brasilien' },
  'br': { code: 'br', name: 'Brasilien' },
  'russland': { code: 'ru', name: 'Russland' },
  'ru': { code: 'ru', name: 'Russland' },
  'kanada': { code: 'ca', name: 'Kanada' },
  'ca': { code: 'ca', name: 'Kanada' },
  'australien': { code: 'au', name: 'Australien' },
  'au': { code: 'au', name: 'Australien' },
  'norwegen': { code: 'no', name: 'Norwegen' },
  'no': { code: 'no', name: 'Norwegen' },
  'schweden': { code: 'se', name: 'Schweden' },
  'se': { code: 'se', name: 'Schweden' },
  'neuseeland': { code: 'nz', name: 'Neuseeland' },
  'nz': { code: 'nz', name: 'Neuseeland' },
  'welt': { code: 'world', name: 'Welt' },
  'world': { code: 'world', name: 'Welt' }
};

function getCountryMeta(countryStr) {
  if (!countryStr) return { code: 'world', name: '' };
  const key = countryStr.toLowerCase().trim();
  return COUNTRY_MAP[key] || { code: 'world', name: countryStr };
}

// Helper: Country Flags (Local SVG vector images)
function getCountryBadge(countryCode, countryName) {
  const code = (countryCode || 'world').toLowerCase();
  const flagPath = `assets/flags/${code}.svg`;
  return `
    <span class="flag-tag">
      <img src="${flagPath}" alt="${countryCode}" class="flag-img" loading="lazy" />
      <span>${countryName || ''}</span>
    </span>
  `;
}

// Helper: Format Date nicely in German
function formatDateDE(dateStr) {
  if (!dateStr) return '';
  if (dateStr.includes('.')) return dateStr; // Already formatted e.g. "Mo, 07. Sep"
  const [y, m, d] = dateStr.split('-');
  if (!d) return dateStr;
  const date = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
  const days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const dayName = days[date.getDay()];
  return `${dayName}, ${d}.${m}.${y}`;
}

// Helper: Format Month & Year in German
function formatMonthYearDE(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  const y = parts[0];
  const m = parts[1] || '01';
  const months = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];
  const monthName = months[parseInt(m, 10) - 1] || m;
  return `${monthName} ${y}`;
}

// Helper: Calculate ISO 8601 Calendar Week
function getISOWeek(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(Date.UTC(y, m - 1, d));
  const dayNr = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = target.getTime();
  target.setUTCMonth(0, 1);
  if (target.getUTCDay() !== 4) {
    target.setUTCMonth(0, 1 + ((4 - target.getUTCDay()) + 7) % 7);
  }
  return 1 + Math.ceil((firstThursday - target.getTime()) / 604800000);
}

// Helper: Calculate Relative Countdown Badge
function getRelativeTimeBadge(dateStr, todayStr) {
  if (!dateStr || !todayStr) return '';
  const [y1, m1, d1] = dateStr.split('-').map(Number);
  const [y2, m2, d2] = todayStr.split('-').map(Number);
  const target = new Date(y1, m1 - 1, d1);
  const today = new Date(y2, m2 - 1, d2);
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return `<span class="time-badge past">Vergangen</span>`;
  }
  if (diffDays === 0) {
    return `<span class="time-badge urgent">Heute</span>`;
  }
  if (diffDays === 1) {
    return `<span class="time-badge urgent">Morgen</span>`;
  }
  if (diffDays <= 7) {
    return `<span class="time-badge urgent">In ${diffDays} Tagen</span>`;
  }
  if (diffDays <= 14) {
    return `<span class="time-badge soon">In ~2 Wochen</span>`;
  }
  if (diffDays <= 45) {
    const weeks = Math.round(diffDays / 7);
    return `<span class="time-badge medium">In ${weeks} Wochen</span>`;
  }
  const months = Math.round(diffDays / 30.43);
  return `<span class="time-badge normal">In ${months} Monaten</span>`;
}

// -------------------------------------------------------------
// 1. RENDER MAKROKALENDER (Dynamic Country Filter & Day Grouping)
// -------------------------------------------------------------
let cachedMacroRawData = [];

function normalizeMacroData(raw) {
  if (!raw || !Array.isArray(raw)) return [];
  let currentDatum = '';
  return raw.map(item => {
    const rawDate = item.Datum !== undefined ? item.Datum : (item.datum || '');
    if (rawDate && rawDate.trim() !== '') {
      currentDatum = rawDate.trim();
    }
    const rawTime = item.Zeit !== undefined ? item.Zeit : (item.uhrzeit || '');
    const rawLand = item.Land !== undefined ? item.Land : (item.land || '');
    const meta = getCountryMeta(rawLand || item.land_code);

    return {
      datumDisplay: currentDatum,
      datumRaw: rawDate,
      uhrzeit: rawTime,
      land: rawLand,
      land_code: meta.code.toUpperCase(),
      indikator: item.Indikator || item.indikator || '',
      periode: item.Periode || item.periode || '',
      vorher: item.Vorher !== undefined ? String(item.Vorher) : (item.vorher || ''),
      erwartung: item.Erwartung !== undefined ? String(item.Erwartung) : (item.erwartung || '')
    };
  });
}

function populateMacroCountryDropdown(data) {
  const select = document.getElementById('filter-macro-country');
  if (!select) return;

  // Extract unique countries
  const countriesMap = new Map();
  data.forEach(item => {
    if (item.land && item.land.trim() !== '') {
      const code = item.land_code || 'WORLD';
      if (!countriesMap.has(code)) {
        countriesMap.set(code, item.land.trim());
      }
    }
  });

  const currentVal = DashboardState.macroFilterCountry;

  // Sort country entries: CH first, then alphabetically
  const entries = Array.from(countriesMap.entries()).sort((a, b) => {
    if (a[0] === 'CH') return -1;
    if (b[0] === 'CH') return 1;
    return a[1].localeCompare(b[1], 'de');
  });

  let optionsHtml = '<option value="all">Alle Länder / Regionen</option>';
  entries.forEach(([code, name]) => {
    const isSelected = code === currentVal ? 'selected' : '';
    optionsHtml += `<option value="${code}" ${isSelected}>${name}</option>`;
  });

  select.innerHTML = optionsHtml;

  // Setup change event listener only once
  if (!select.dataset.listenerAttached) {
    select.dataset.listenerAttached = 'true';
    select.addEventListener('change', (e) => {
      DashboardState.macroFilterCountry = e.target.value;
      renderMacroCalendar(cachedMacroRawData, false);
    });
  }

  // Restore current selection
  if (currentVal !== 'all' && !countriesMap.has(currentVal)) {
    DashboardState.macroFilterCountry = 'all';
    select.value = 'all';
  } else {
    select.value = DashboardState.macroFilterCountry;
  }
}

function updateDashboardMarketLayout(shouldStack) {
  const rightCol = document.getElementById('right-column-stack');
  const marketSection = document.getElementById('section-market-forecasts');
  const grid2Col = document.querySelector('.lukb-grid-2col');
  if (!rightCol || !marketSection || !grid2Col) return;

  if (shouldStack) {
    if (marketSection.parentElement !== rightCol) {
      rightCol.appendChild(marketSection);
    }
    rightCol.classList.add('has-stacked-market');
    marketSection.classList.add('is-stacked-in-right-col');
  } else {
    if (marketSection.parentElement === rightCol) {
      grid2Col.insertAdjacentElement('afterend', marketSection);
    }
    rightCol.classList.remove('has-stacked-market');
    marketSection.classList.remove('is-stacked-in-right-col');
  }
}

function renderMacroCalendar(rawData, updateDropdown = true) {
  cachedMacroRawData = rawData || [];
  const container = document.getElementById('macro-table-container');
  if (!container) return;

  const data = normalizeMacroData(cachedMacroRawData);

  if (updateDropdown) {
    populateMacroCountryDropdown(data);
  }

  const filter = DashboardState.macroFilterCountry;

  let filtered = filter === 'all'
    ? data
    : data.filter(item => item.land_code === filter || item.land.toLowerCase() === filter.toLowerCase());

  updateDashboardMarketLayout(filtered.length > 26);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 32px; color: var(--text-muted);">
        Keine Konjunkturdaten für die gewählte Länderauswahl gefunden.
      </div>`;
    return;
  }

  let lastGroupDate = null;
  let lastGroupTime = null;

  const rowsHtml = filtered.map(item => {
    const isNewDay = item.datumDisplay !== lastGroupDate;
    if (isNewDay) {
      lastGroupDate = item.datumDisplay;
      lastGroupTime = null;
    }

    const isNewTime = item.uhrzeit && item.uhrzeit !== lastGroupTime;
    if (isNewTime) {
      lastGroupTime = item.uhrzeit;
    }

    const dateDisplay = isNewDay
      ? `<span class="day-badge">${item.datumDisplay}</span>`
      : `<span class="date-blank"></span>`;

    const timeDisplay = isNewTime
      ? `<span style="font-weight: 600; font-family: var(--font-family-main); font-variant-numeric: tabular-nums; color: var(--text-dark);">${item.uhrzeit}</span>`
      : (item.uhrzeit ? `<span style="color: var(--text-muted); font-family: var(--font-family-main); font-variant-numeric: tabular-nums;">${item.uhrzeit}</span>` : `<span class="time-blank"></span>`);

    const trClass = isNewDay ? 'new-day-row' : '';

    return `
      <tr class="${trClass}">
        <td style="white-space: nowrap; width: 110px;">${dateDisplay}</td>
        <td class="num" style="width: 55px; text-align: right;">${timeDisplay}</td>
        <td style="width: 120px;">${getCountryBadge(item.land_code, item.land)}</td>
        <td style="font-weight: 600; color: var(--lukb-blue-900);">
          ${item.indikator}
        </td>
        <td style="color: var(--text-muted); width: 75px;">${item.periode}</td>
        <td class="num" style="color: var(--text-muted); width: 60px;">${item.vorher}</td>
        <td class="num" style="font-weight: 700; color: var(--lukb-berry-600); width: 70px;">${item.erwartung}</td>
      </tr>
    `;
  }).join('');

  container.innerHTML = `
    <table class="lukb-table">
      <thead>
        <tr>
          <th style="width: 110px;">Datum</th>
          <th class="num" style="width: 55px; text-align: right;">Zeit</th>
          <th style="width: 120px;">Land</th>
          <th>Indikator</th>
          <th style="width: 75px;">Periode</th>
          <th class="num" style="width: 60px;">Vorher</th>
          <th class="num" style="width: 70px;">Erwart.</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
  `;
}

// -------------------------------------------------------------
// 2. RENDER ZENTRALBANKEN (Normalizer for user cbs schema)
// -------------------------------------------------------------
let cachedCbEvents = [];

function normalizeCbData(raw) {
  if (!raw) return [];
  let list = [];

  if (Array.isArray(raw)) {
    if (raw.length > 0 && raw[0].zentralbanken) {
      list = raw[0].zentralbanken;
    } else if (raw.length > 0 && raw[0].zinsentscheide) {
      list = raw;
    } else if (raw.length > 0 && raw[0].datum) {
      return raw;
    }
  } else if (raw.zentralbanken) {
    list = raw.zentralbanken;
  }

  const events = [];
  list.forEach(item => {
    const rawAbk = item.abkuerzung || item.short || item.bank || '';
    const rawName = item.name || '';

    // Match configuration
    const matchedCfg = CENTRAL_BANKS_CONFIG.find(cfg =>
      cfg.id.toLowerCase() === rawAbk.toLowerCase() ||
      cfg.bankKey.toLowerCase() === rawAbk.toLowerCase() ||
      (rawAbk.includes('Fed') && cfg.id === 'Fed') ||
      (rawAbk === 'US Fed' && cfg.id === 'Fed') ||
      rawName.toLowerCase().includes(cfg.bankKey.toLowerCase()) ||
      rawName.toLowerCase().includes(cfg.id.toLowerCase())
    );

    const bankId = matchedCfg ? matchedCfg.id : rawAbk;
    const countryCode = matchedCfg ? matchedCfg.code : 'world';
    const dates = item.zinsentscheide || (item.datum ? [item.datum] : []);

    dates.forEach(dStr => {
      events.push({
        bank: bankId,
        short: bankId,
        name: rawName || (matchedCfg ? matchedCfg.name : bankId),
        land_code: countryCode,
        datum: dStr,
        uhrzeit: item.uhrzeit || '',
        typ: item.typ || 'Zinsentscheid',
        leitzins_aktuell: item.leitzins_aktuell || '',
        erwartung: item.erwartung || ''
      });
    });
  });

  return events;
}

function renderCentralBanks(rawData) {
  cachedCbEvents = normalizeCbData(rawData);
  const checkboxGrid = document.getElementById('cb-checkbox-grid');

  // Render Checkboxes (if not already rendered)
  if (checkboxGrid && checkboxGrid.children.length === 0) {
    checkboxGrid.innerHTML = CENTRAL_BANKS_CONFIG.map(cfg => {
      const isChecked = DashboardState.selectedBanks.has(cfg.id);
      return `
        <label class="cb-checkbox-label ${isChecked ? 'is-checked' : ''}" data-bank-id="${cfg.id}">
          <input type="checkbox" value="${cfg.id}" ${isChecked ? 'checked' : ''} />
          <span>${cfg.name}</span>
        </label>
      `;
    }).join('');

    // Attach checkbox event listeners
    checkboxGrid.querySelectorAll('input[type="checkbox"]').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const bankId = e.target.value;
        const label = e.target.closest('.cb-checkbox-label');
        if (e.target.checked) {
          DashboardState.selectedBanks.add(bankId);
          label.classList.add('is-checked');
        } else {
          DashboardState.selectedBanks.delete(bankId);
          label.classList.remove('is-checked');
        }
        updateCentralBankViews();
      });
    });
  }

  updateCentralBankViews();
}

function updateCentralBankViews() {
  const todayStr = new Date().toISOString().slice(0, 10);
  renderCentralBankTimeline(cachedCbEvents, todayStr);
}

// 2A. TABELLEN-ANSICHT
function renderCentralBankTable(events, todayStr) {
  const tableContainer = document.getElementById('cb-table-container');
  if (!tableContainer) return;

  const filtered = events.filter(d => DashboardState.selectedBanks.has(d.bank));
  const futureData = filtered.filter(d => d.datum >= todayStr);

  futureData.sort((a, b) => {
    if (a.datum !== b.datum) return a.datum.localeCompare(b.datum);
    return a.bank.localeCompare(b.bank);
  });

  if (futureData.length === 0) {
    tableContainer.innerHTML = `
      <div style="text-align: center; padding: 32px; color: var(--text-muted);">
        Keine anstehenden Zinstermine für die aktuell ausgewählten Zentralbanken vorhanden.
      </div>`;
    return;
  }

  const monthCounts = {};
  futureData.forEach(item => {
    const mKey = item.datum.slice(0, 7);
    monthCounts[mKey] = (monthCounts[mKey] || 0) + 1;
  });

  let lastMonthKey = null;
  let rowsHtml = '';

  futureData.forEach(item => {
    const currentMonthKey = item.datum.slice(0, 7);
    if (currentMonthKey !== lastMonthKey) {
      lastMonthKey = currentMonthKey;
      const count = monthCounts[currentMonthKey];
      const countText = count === 1 ? '1 Termin' : `${count} Termine`;
      rowsHtml += `
        <tr class="month-group-row">
          <td colspan="5">
            <div class="month-group-title">
              <span>🗓️ ${formatMonthYearDE(item.datum)}</span>
              <span class="month-badge-count">${countText}</span>
            </div>
          </td>
        </tr>
      `;
    }

    rowsHtml += `
      <tr>
        <td style="font-weight: 700; color: var(--lukb-blue-900); width: 140px;">
          ${getCountryBadge(item.land_code, item.bank)}
        </td>
        <td style="color: var(--text-dark); font-size: 13px;">${item.name}</td>
        <td style="font-weight: 600; white-space: nowrap; width: 150px;">${formatDateDE(item.datum)}</td>
        <td class="center" style="width: 80px;"><span class="kw-badge">KW ${getISOWeek(item.datum)}</span></td>
        <td style="width: 140px; text-align: right;">${getRelativeTimeBadge(item.datum, todayStr)}</td>
      </tr>
    `;
  });

  tableContainer.innerHTML = `
    <table class="lukb-table">
      <thead>
        <tr>
          <th style="width: 140px;">Zentralbank</th>
          <th>Institution</th>
          <th style="width: 150px;">Datum</th>
          <th class="center" style="width: 80px;">Woche</th>
          <th style="width: 140px; text-align: right;">Fälligkeit</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
  `;
}

// 2B. KALENDER-ANSICHT
function renderCentralBankCalendar(events, todayStr) {
  const container = document.getElementById('cb-calendar-container');
  if (!container) return;

  const currentMonthKey = todayStr.slice(0, 7);
  const filtered = events.filter(d => DashboardState.selectedBanks.has(d.bank));

  const allQuarters = [
    { name: 'Q1 2026', months: ['2026-01', '2026-02', '2026-03'] },
    { name: 'Q2 2026', months: ['2026-04', '2026-05', '2026-06'] },
    { name: 'Q3 2026', months: ['2026-07', '2026-08', '2026-09'] },
    { name: 'Q4 2026', months: ['2026-10', '2026-11', '2026-12'] },
    { name: 'Q1 2027', months: ['2027-01', '2027-02', '2027-03'] },
    { name: 'Q2 2027', months: ['2027-04', '2027-05', '2027-06'] },
    { name: 'Q3 2027', months: ['2027-07', '2027-08', '2027-09'] },
    { name: 'Q4 2027', months: ['2027-10', '2027-11', '2027-12'] }
  ];

  const activeQuarters = allQuarters.filter(q => {
    const lastMonth = q.months[q.months.length - 1];
    return lastMonth >= currentMonthKey;
  });

  if (activeQuarters.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 32px; color: var(--text-muted);">
        Keine aktuellen oder anstehenden Quartale verfügbar.
      </div>`;
    return;
  }

  const quartersHtml = activeQuarters.map(q => {
    const monthCardsHtml = q.months.map(mKey => {
      const isPastMonth = mKey < currentMonthKey;
      const isCurrentMonth = mKey === currentMonthKey;

      let cardClass = 'cb-month-card';
      if (isCurrentMonth) cardClass += ' is-current-month';
      else if (isPastMonth) cardClass += ' is-past-month';

      const monthEvents = filtered.filter(d => d.datum.startsWith(mKey));
      monthEvents.sort((a, b) => a.datum.localeCompare(b.datum));

      let eventsListHtml = '';
      if (monthEvents.length === 0) {
        eventsListHtml = `<div class="cb-no-events">Keine Zinsentscheide</div>`;
      } else {
        eventsListHtml = monthEvents.map(ev => {
          const isPastMeeting = isPastMonth || (isCurrentMonth && ev.datum < todayStr);
          const evClass = isPastMeeting ? 'cb-calendar-event is-past-meeting' : 'cb-calendar-event';
          return `
            <div class="${evClass}">
              <div class="cb-cal-top">
                <span class="cb-cal-bank">${getCountryBadge(ev.land_code, ev.bank)}</span>
                <span class="cb-cal-date">${formatDateDE(ev.datum)}</span>
              </div>
              <div class="cb-cal-sub" style="margin-top: 3px; font-size: 11px; color: var(--text-muted);">
                <span>${ev.name}</span>
              </div>
            </div>
          `;
        }).join('');
      }

      const countBadge = monthEvents.length > 0 
        ? `<span class="month-badge-count">${monthEvents.length === 1 ? '1 Termin' : monthEvents.length + ' Termine'}</span>` 
        : '';

      return `
        <div class="${cardClass}">
          <div class="cb-month-card-header">
            <span class="cb-month-card-title">${formatMonthYearDE(mKey + '-01')}</span>
            ${countBadge}
          </div>
          <div class="cb-month-card-body">
            ${eventsListHtml}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="cb-quarter-row">
        <div class="cb-calendar-grid">
          ${monthCardsHtml}
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = quartersHtml;
}

// 2C. ZEITSTRAHL-ANSICHT (Timeline variant: proportional month widths, past 30 days highlighted)
function renderCentralBankTimeline(events, todayStr) {
  const container = document.getElementById('cb-timeline-container');
  if (!container) return;

  const filtered = events.filter(d => DashboardState.selectedBanks.has(d.bank));

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 32px; color: var(--text-muted);">
        Keine Zentralbanken ausgewählt. Bitte oben gewünschte Notenbanken aktivieren.
      </div>`;
    return;
  }

  // 1. Calculate Timeline Range:
  // Today - 30 days
  const today = new Date(todayStr + 'T00:00:00');
  const past30 = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  // Start from the 1st of the month of (today - 30 days)
  const startYear = past30.getFullYear();
  const startMonth = past30.getMonth(); // 0-11
  const startDate = new Date(startYear, startMonth, 1);

  // End at 2027-12-31
  const endYear = 2027;
  const endMonth = 11;
  const endDate = new Date(endYear, 11, 31);

  // Build list of months with exact day counts
  const months = [];
  let curY = startYear;
  let curM = startMonth;
  while (curY < endYear || (curY === endYear && curM <= endMonth)) {
    const daysInM = new Date(curY, curM + 1, 0).getDate();
    const monthKey = `${curY}-${String(curM + 1).padStart(2, '0')}`;
    const monthName = formatMonthYearDE(`${monthKey}-01`);
    const shortName = `${monthName.slice(0, 3)} '${String(curY).slice(2)}`;
    months.push({
      year: curY,
      month: curM,
      days: daysInM,
      key: monthKey,
      label: shortName,
      fullLabel: monthName
    });
    curM++;
    if (curM > 11) {
      curM = 0;
      curY++;
    }
  }

  const totalDays = months.reduce((acc, m) => acc + m.days, 0);
  const pxPerDay = 3.2; // Proportional width factor (30 days ~ 96px, 31 days ~ 99px, 28 days ~ 90px)
  const totalWidthPx = Math.round(totalDays * pxPerDay);

  // Calculate Today X position
  const daysFromStartToToday = (today - startDate) / (1000 * 60 * 60 * 24);
  const todayX = Math.round(daysFromStartToToday * pxPerDay);

  const currentMonthKey = todayStr.slice(0, 7);

  // Month header columns
  const headerMonthsHtml = months.map(m => {
    const w = Math.round(m.days * pxPerDay);
    const isPast = m.key < currentMonthKey;
    const isCurrent = m.key === currentMonthKey;
    let cls = 'cb-timeline-month-col';
    if (isCurrent) cls += ' is-current';
    else if (isPast) cls += ' is-past';

    return `<div class="${cls}" style="width: ${w}px; min-width: ${w}px;" title="${m.fullLabel}">${m.label}</div>`;
  }).join('');

  // Background month columns for lanes
  const laneBgMonthsHtml = months.map(m => {
    const w = Math.round(m.days * pxPerDay);
    const isPast = m.key < currentMonthKey;
    let cls = 'cb-timeline-lane-month-bg';
    if (isPast) cls += ' is-past';
    return `<div class="${cls}" style="width: ${w}px; min-width: ${w}px;"></div>`;
  }).join('');

  // Selected central banks in order
  const activeBankConfigs = CENTRAL_BANKS_CONFIG.filter(cfg => DashboardState.selectedBanks.has(cfg.id));

  // Determine next upcoming meeting date for special visual accent (all banks on that date)
  const futureSorted = filtered.filter(d => d.datum >= todayStr).sort((a, b) => a.datum.localeCompare(b.datum));
  const nextMeetingDate = futureSorted.length > 0 ? futureSorted[0].datum : '';

  // Rows for each central bank
  const rowsHtml = activeBankConfigs.map(cfg => {
    const bankEvents = filtered.filter(d => d.bank === cfg.id);

    const nodesHtml = bankEvents.map(ev => {
      const evDate = new Date(ev.datum + 'T00:00:00');
      if (evDate < startDate || evDate > endDate) return '';

      const daysDiff = (evDate - startDate) / (1000 * 60 * 60 * 24);
      const leftPx = Math.round(daysDiff * pxPerDay);
      const isPast = ev.datum < todayStr;
      const isNext = ev.datum === nextMeetingDate;

      let nodeCls = 'cb-timeline-node';
      if (isPast) nodeCls += ' is-past-node';
      else if (isNext) nodeCls += ' is-next-meeting';

      const dayOfMonth = ev.datum.split('-')[2];

      const relativeCountdown = !isPast ? getRelativeTimeBadge(ev.datum, todayStr).replace(/<[^>]*>/g, '') : 'Bereits stattgefunden';

      return `
        <div class="${nodeCls}" style="left: ${leftPx}px;">
          <span>${dayOfMonth}.</span>
          <div class="cb-timeline-tooltip">
            <strong style="color: #FFFFFF;">${ev.bank}</strong> (${cfg.name})<br/>
            <span>🗓️ ${formatDateDE(ev.datum)}</span>
            <br/><span style="color: ${isPast ? '#94A3B8' : '#FDF2F7'}; font-weight: 700;">${relativeCountdown}</span>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="cb-timeline-row">
        <div class="cb-timeline-bank-label">
          ${getCountryBadge(cfg.code, cfg.id)}
        </div>
        <div class="cb-timeline-lane" style="width: ${totalWidthPx}px; min-width: ${totalWidthPx}px;">
          <div class="cb-timeline-lane-bg">${laneBgMonthsHtml}</div>
          <div class="cb-timeline-guide-line"></div>
          ${nodesHtml}
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="cb-timeline-legend" style="display: flex; gap: 16px; align-items: center; margin-bottom: 12px; font-size: 12px; color: var(--text-dark); flex-wrap: wrap;">
      <span style="display: inline-flex; align-items: center; gap: 6px;">
        <span style="width: 12px; height: 12px; background-color: var(--lukb-berry-600); display: inline-block;"></span>
        <strong>Nächster Zinsentscheid</strong>
      </span>
      <span style="display: inline-flex; align-items: center; gap: 6px;">
        <span style="width: 12px; height: 12px; background-color: var(--lukb-blue-700); display: inline-block;"></span>
        <span>Anstehende Entscheide</span>
      </span>
      <span style="display: inline-flex; align-items: center; gap: 6px;">
        <span style="width: 12px; height: 12px; background-color: #94A3B8; opacity: 0.65; display: inline-block;"></span>
        <span>Vergangene Entscheide (letzte 30 Tage)</span>
      </span>
      <span style="display: inline-flex; align-items: center; gap: 6px;">
        <span style="width: 12px; height: 2px; background-color: var(--lukb-berry-600); display: inline-block;"></span>
        <span>Heute-Linie</span>
      </span>
    </div>

    <div class="cb-timeline-wrapper" id="cb-timeline-scroll-wrapper">
      <div class="cb-timeline-inner" style="width: calc(160px + ${totalWidthPx}px);">
        <div class="cb-timeline-header-row">
          <div class="cb-timeline-corner">Zentralbank</div>
          <div class="cb-timeline-months-container" style="width: ${totalWidthPx}px; min-width: ${totalWidthPx}px;">
            ${headerMonthsHtml}
            <div class="cb-timeline-today-line" style="left: ${todayX}px;">
              <span class="cb-timeline-today-flag">Heute</span>
            </div>
          </div>
        </div>
        <div style="position: relative;">
          ${rowsHtml}
          <div class="cb-timeline-today-line" style="left: calc(160px + ${todayX}px); top: 0; bottom: 0;"></div>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 3. RENDER PROGNOSEN (Normalizer for user json format)
// -------------------------------------------------------------
function getForecastDisplayYears(referenceDate = new Date()) {
  const currentYear = referenceDate.getFullYear();
  return [String(currentYear - 1), String(currentYear), String(currentYear + 1)];
}

function normalizeForecasts(raw) {
  if (!raw) return null;
  const jahre = getForecastDisplayYears();

  if (raw.daten && raw.jahre) {
    return {
      ...raw,
      jahre
    };
  }

  if (!Array.isArray(raw)) return null;

  // Pivot by geo using only the target 3-year window [T-1, T, T+1]
  const geoMap = new Map();
  raw.forEach(row => {
    const geo = row.geo;
    if (!geo) return;
    if (!geoMap.has(geo)) {
      const meta = getCountryMeta(geo);
      geoMap.set(geo, {
        land: geo,
        land_code: meta.code.toUpperCase(),
        bip: {},
        inflation: {}
      });
    }
    const target = geoMap.get(geo);
    const varType = (row.var || '').toUpperCase();

    jahre.forEach(y => {
      if (row[y] !== undefined && row[y] !== null && row[y] !== '') {
        const parsed = parseFloat(row[y]);
        if (!Number.isNaN(parsed)) {
          if (varType === 'BIP' || varType === 'GDP') {
            target.bip[y] = parsed;
          } else if (varType === 'CPI' || varType === 'INFLATION') {
            target.inflation[y] = parsed;
          }
        }
      }
    });
  });

  return {
    jahre,
    daten: Array.from(geoMap.values())
  };
}

// Helper: Render Mini SVG Sparkline
function renderSparklineSvg(values, isBerry = false) {
  if (!values || values.length === 0) return '';
  const validVals = values.filter(v => v !== undefined && v !== null && !isNaN(v));
  if (validVals.length < 2) return '';

  const w = 34;
  const h = 15;
  const pad = 2;

  let min = Math.min(...validVals);
  let max = Math.max(...validVals);
  if (max === min) {
    min -= 0.5;
    max += 0.5;
  }

  const strokeColor = isBerry ? '#B31F59' : '#004F92';
  const fillColor = isBerry ? 'rgba(179, 31, 89, 0.12)' : 'rgba(0, 79, 146, 0.12)';
  const dotColor = isBerry ? '#B31F59' : '#004F92';

  const pts = validVals.map((val, idx) => {
    const x = pad + (idx / (validVals.length - 1)) * (w - 2 * pad);
    const y = h - pad - ((val - min) / (max - min)) * (h - 2 * pad);
    return { x: x.toFixed(1), y: y.toFixed(1), val };
  });

  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${pts[pts.length - 1].x} ${h} L ${pts[0].x} ${h} Z`;

  const dotsHtml = pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="1.8" fill="${dotColor}" />`).join('');

  return `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow: visible; display: inline-block; vertical-align: middle;">
      <path d="${areaD}" fill="${fillColor}" />
      <path d="${pathD}" fill="none" stroke="${strokeColor}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      ${dotsHtml}
    </svg>
  `;
}

// Helper: Calculate Trend Badge (↗, ↘, →) based on Delta between Year 3 and Year 2
function getTrendBadge(values, isInflation = false) {
  if (!values || values.length < 2) return '';
  const prev = values[values.length - 2]; // Jahr 2 (z. B. 2026)
  const current = values[values.length - 1]; // Jahr 3 (z. B. 2027)
  const diff = current - prev;

  if (Math.abs(diff) <= 0.05) {
    return `<span class="trend-pill neutral" title="Stabil (Δ '27/'26: ${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%-Punkte)">→ 0.0</span>`;
  }
  if (diff > 0.05) {
    const cls = isInflation ? 'trend-pill alert' : 'trend-pill positive';
    return `<span class="${cls}" title="Steigend (Δ '27/'26: +${diff.toFixed(1)}%-Punkte)">↗ +${diff.toFixed(1)}</span>`;
  } else {
    const cls = isInflation ? 'trend-pill positive' : 'trend-pill warning';
    return `<span class="${cls}" title="Rückläufig (Δ '27/'26: ${diff.toFixed(1)}%-Punkte)">↘ ${diff.toFixed(1)}</span>`;
  }
}

function renderForecasts(raw) {
  const container = document.getElementById('forecasts-table-container');
  if (!container) return;

  const forecastObj = normalizeForecasts(raw);
  if (!forecastObj || !forecastObj.daten || forecastObj.daten.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 32px; color: var(--text-muted);">
        Keine Prognosedaten verfügbar.
      </div>`;
    return;
  }

  const years = forecastObj.jahre;

  const theadHtml = `
    <thead>
      <tr>
        <th style="width: 28%;">Land / Region</th>
        <th class="center" colspan="${years.length}" style="background-color: var(--lukb-blue-100); border-left: 1px solid #CBD5E1; color: var(--lukb-blue-900); width: 36%;">
          Reales BIP-Wachstum (%)
        </th>
        <th class="center" colspan="${years.length}" style="background-color: #F8EBF2; color: var(--lukb-berry-800); border-left: 1px solid #CBD5E1; width: 36%;">
          Inflation / CPI (%)
        </th>
      </tr>
      <tr>
        <th style="background-color: var(--lukb-blue-50); width: 28%;"></th>
        ${years.map(y => `<th class="num" style="background-color: var(--lukb-blue-50); width: 12%; color: var(--lukb-blue-900); font-weight: 700;">${y}</th>`).join('')}
        ${years.map(y => `<th class="num" style="background-color: #FDF4F8; width: 12%; color: var(--lukb-berry-800); font-weight: 700;">${y}</th>`).join('')}
      </tr>
    </thead>
  `;

  const tbodyHtml = forecastObj.daten.map(row => {
    const isSpecial = row.land === 'Schweiz' || row.land === 'Welt';
    const rowBg = row.land === 'Schweiz' 
      ? 'style="background-color: #F8FAFD; font-weight: 600;"' 
      : (row.land === 'Welt' ? 'style="background-color: #FAFCFE; font-weight: 600;"' : '');

    const bipCells = years.map((y, idx) => {
      const hasVal = row.bip[y] !== undefined && row.bip[y] !== null && !Number.isNaN(row.bip[y]);
      if (!hasVal) {
        return `
          <td class="num" style="width: 12%; border-left: ${idx === 0 ? '1px solid #CBD5E1' : 'none'}; color: var(--text-muted);">
            <span>-</span>
          </td>
        `;
      }
      const val = row.bip[y];
      const isNeg = val < 0;
      const cls = isNeg ? 'forecast-val negative' : (isSpecial ? 'forecast-val special' : 'forecast-val');
      return `
        <td class="num" style="width: 12%; border-left: ${idx === 0 ? '1px solid #CBD5E1' : 'none'};">
          <span class="${cls}">${val.toFixed(1)}</span>
        </td>
      `;
    }).join('');

    const infCells = years.map((y, idx) => {
      const isWelt = row.land === 'Welt';
      const hasVal = !isWelt && row.inflation[y] !== undefined && row.inflation[y] !== null;
      if (!hasVal) {
        return `
          <td class="num" style="width: 12%; border-left: ${idx === 0 ? '1px solid #CBD5E1' : 'none'}; color: var(--text-muted);">
            <span>-</span>
          </td>
        `;
      }
      const val = row.inflation[y];
      const isNeg = val < 0;
      const cls = isNeg ? 'forecast-val negative' : 'forecast-val berry';
      return `
        <td class="num" style="width: 12%; border-left: ${idx === 0 ? '1px solid #CBD5E1' : 'none'};">
          <span class="${cls}">${val.toFixed(1)}</span>
        </td>
      `;
    }).join('');

    return `
      <tr ${rowBg}>
        <td style="font-weight: ${isSpecial ? '700' : '500'}; width: 28%;">${getCountryBadge(row.land_code, row.land)}</td>
        ${bipCells}
        ${infCells}
      </tr>
    `;
  }).join('');

  container.innerHTML = `
    <table class="lukb-table" style="table-layout: fixed; width: 100%;">
      ${theadHtml}
      <tbody>
        ${tbodyHtml}
      </tbody>
    </table>
  `;
}

// -------------------------------------------------------------
// 3B. RENDER FINANZMARKTPROGNOSEN (3 Tabellen nebeneinander: Leitzinsen, Renditen, Wechselkurse)
// -------------------------------------------------------------
let cachedMarketForecastRawData = [];

const MARKET_SEGMENTS_CONFIG = [
  { id: 'cb', title: 'Leitzinsen', icon: '🏛️', unit: '%' },
  { id: 'yield', title: 'Renditen 10J', icon: '📈', unit: '%' },
  { id: 'fx', title: 'Wechselkurse', icon: '💱', unit: 'Spot / FX' }
];

// Helper: Parse market value to numeric (handles numbers and ranges like "3.75-4.00", "3.75 - 4.00", "3.75–4.00")
function parseMarketNumeric(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return isNaN(val) ? null : val;
  const str = String(val).trim();
  if (str === '' || str === '-') return null;

  // Check for range like "3.75-4.00", "3.75 - 4.00", "3.75–4.00", "3.75-4.00%"
  const cleanStr = str.replace(/%/g, '').trim();
  const rangeMatch = cleanStr.match(/^([0-9]+(?:[\.,][0-9]+)?)\s*[-–—]\s*([0-9]+(?:[\.,][0-9]+)?)$/);
  if (rangeMatch) {
    const minVal = parseFloat(rangeMatch[1].replace(/,/g, '.'));
    const maxVal = parseFloat(rangeMatch[2].replace(/,/g, '.'));
    if (!isNaN(minVal) && !isNaN(maxVal)) {
      return (minVal + maxVal) / 2; // Mittelwert der Spanne
    }
  }

  const num = parseFloat(cleanStr.replace(/,/g, '.'));
  return isNaN(num) ? null : num;
}

function normalizeMarketForecasts(raw) {
  if (!raw || !Array.isArray(raw)) return [];
  return raw.map(item => ({
    type: (item.type || 'cb').toLowerCase(),
    label: item.label || '',
    currentRaw: item.current !== undefined ? item.current : null,
    in3mRaw: item.in3m !== undefined ? item.in3m : null,
    in12mRaw: item.in12m !== undefined ? item.in12m : null,
    current: parseMarketNumeric(item.current),
    in3m: parseMarketNumeric(item.in3m),
    in12m: parseMarketNumeric(item.in12m)
  }));
}

function getMarketBadge(item) {
  const label = item.label || '';
  const type = item.type || '';

  // Check country code in brackets e.g. (CH), (EU), (US), (GB), (JP), (DE)
  const match = label.match(/\(([A-Z]{2})\)/i);
  if (match) {
    const code = match[1].toLowerCase();
    return `
      <span class="flag-tag">
        <img src="assets/flags/${code}.svg" alt="${code}" class="flag-img" loading="lazy" />
        <span>${label}</span>
      </span>
    `;
  }

  // FX Currency pairs e.g. EUR/CHF, USD/CHF, GBP/CHF, EUR/USD, USD/JPY
  if (type === 'fx' && label.includes('/')) {
    const parts = label.split('/');
    const c1 = parts[0].trim().toLowerCase();
    const c2 = parts[1].trim().toLowerCase();
    const codeMap = {
      'eur': 'eu', 'usd': 'us', 'gbp': 'gb', 'jpy': 'jp',
      'chf': 'ch', 'aud': 'au', 'cad': 'ca', 'nzd': 'nz',
      'sek': 'se', 'nok': 'no', 'cny': 'cn', 'brl': 'br', 'inr': 'in', 'ru': 'ru'
    };
    const flag1 = codeMap[c1] || 'world';
    const flag2 = codeMap[c2] || 'world';
    return `
      <span class="flag-tag">
        <span style="display:inline-flex; align-items:center; margin-right:4px;">
          <img src="assets/flags/${flag1}.svg" alt="${c1}" class="flag-img" style="margin-right:-5px; z-index:2; position:relative;" />
          <img src="assets/flags/${flag2}.svg" alt="${c2}" class="flag-img" style="z-index:1;" />
        </span>
        <span>${label}</span>
      </span>
    `;
  }

  return `<span class="flag-tag"><span>${label}</span></span>`;
}

function formatMarketValue(val, type) {
  if (val === null || val === undefined || val === '') return '-';
  const str = String(val).trim();
  if (str === '' || str === '-') return '-';

  // Check for range string (e.g. "3.75-4.00", "3.75 - 4.00")
  const cleanStr = str.replace(/%/g, '').trim();
  const rangeMatch = cleanStr.match(/^([0-9]+(?:[\.,][0-9]+)?)\s*[-–—]\s*([0-9]+(?:[\.,][0-9]+)?)$/);
  if (rangeMatch) {
    const minVal = parseFloat(rangeMatch[1].replace(/,/g, '.'));
    const maxVal = parseFloat(rangeMatch[2].replace(/,/g, '.'));
    if (!isNaN(minVal) && !isNaN(maxVal)) {
      return `${minVal.toFixed(2)}-${maxVal.toFixed(2)}`;
    }
    return str;
  }

  const num = typeof val === 'number' ? val : parseFloat(cleanStr.replace(/,/g, '.'));
  if (isNaN(num)) return str;

  if (type === 'cb' || type === 'yield') {
    return `${num.toFixed(2)}`;
  }
  if (type === 'fx') {
    return num >= 10 ? num.toFixed(2) : num.toFixed(4).replace(/00$/, '0').replace(/\.([0-9]{2})0$/, '.$1');
  }
  return String(val);
}

function getMarketTrendBadge(current, in12m, type) {
  if (current === null || in12m === null || isNaN(current) || isNaN(in12m)) return '';
  const diff = in12m - current;
  const isZero = Math.abs(diff) < 0.0001;

  if (isZero) {
    return `<span class="trend-pill neutral" title="Unverändert">→ 0.00</span>`;
  }

  if (type === 'cb' || type === 'yield') {
    const diffStr = (diff >= 0 ? '+' : '') + diff.toFixed(2);
    if (diff > 0) {
      return `<span class="trend-pill alert" title="Steigend (+${diff.toFixed(2)}%-Punkte)">↗ ${diffStr}</span>`;
    } else {
      return `<span class="trend-pill positive" title="Rückläufig (${diff.toFixed(2)}%-Punkte)">↘ ${diffStr}</span>`;
    }
  }

  if (type === 'fx') {
    const pctChange = ((diff / current) * 100).toFixed(1);
    const pctStr = (diff >= 0 ? '+' : '') + pctChange + '%';
    const cls = diff > 0 ? 'trend-pill positive' : 'trend-pill warning';
    const arrow = diff > 0 ? '↗' : '↘';
    return `<span class="${cls}" title="${pctStr}">${arrow} ${pctStr}</span>`;
  }

  return '';
}

function renderMarketForecasts(raw) {
  cachedMarketForecastRawData = raw || [];

  const container = document.getElementById('market-forecasts-table-container');
  if (!container) return;

  const data = normalizeMarketForecasts(cachedMarketForecastRawData);
  if (data.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 32px; color: var(--text-muted);">
        Keine Finanzmarktprognosen verfügbar.
      </div>`;
    return;
  }

  const cardsHtml = MARKET_SEGMENTS_CONFIG.map(seg => {
    const items = data.filter(d => d.type === seg.id);
    const isBerry = seg.id === 'yield' || seg.id === 'fx';

    const rowsHtml = items.map(item => {
      const isSpecial = item.label.includes('(CH)') || item.label.includes('CHF');
      const rowBg = isSpecial ? 'style="background-color: #F8FAFD; font-weight: 600;"' : '';
      const currentFormatted = formatMarketValue(item.currentRaw !== null && item.currentRaw !== undefined ? item.currentRaw : item.current, item.type);
      const in3mFormatted = formatMarketValue(item.in3mRaw !== null && item.in3mRaw !== undefined ? item.in3mRaw : item.in3m, item.type);
      const in12mFormatted = formatMarketValue(item.in12mRaw !== null && item.in12mRaw !== undefined ? item.in12mRaw : item.in12m, item.type);
      const trendBadge = getMarketTrendBadge(item.current, item.in12m, item.type);

      return `
        <tr ${rowBg}>
          <td style="font-weight: ${isSpecial ? '700' : '600'}; color: var(--lukb-blue-900); white-space: nowrap;">
            ${getMarketBadge(item)}
          </td>
          <td class="center" style="font-family: var(--font-family-main); font-variant-numeric: tabular-nums; color: var(--text-dark);">
            ${currentFormatted}
          </td>
          <td class="center" style="font-family: var(--font-family-main); font-variant-numeric: tabular-nums; color: var(--lukb-blue-800); font-weight: 600;">
            ${in3mFormatted}
          </td>
          <td class="center" style="font-family: var(--font-family-main); font-variant-numeric: tabular-nums; color: var(--lukb-berry-600); font-weight: 700;">
            ${in12mFormatted}
          </td>
          <td class="center">
            ${trendBadge}
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="market-subcard ${isBerry ? 'berry-border' : ''}">
        <div class="market-subcard-header">
          <span class="market-subcard-title">
            <span>${seg.icon}</span>
            <span>${seg.title}</span>
          </span>
          <span class="segment-badge-unit">${seg.unit}</span>
        </div>
        <div class="market-subcard-body">
          <table>
            <thead>
              <tr>
                <th>Instrument</th>
                <th class="center">Aktuell</th>
                <th class="center" style="color: var(--lukb-blue-900);">in 3M</th>
                <th class="center" style="color: var(--lukb-berry-600);">in 12M</th>
                <th class="center">Δ 12M</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="lukb-market-grid-3col">
      ${cardsHtml}
    </div>
  `;
}

// -------------------------------------------------------------
// TAB SWITCHING & QUICK ACTIONS
// -------------------------------------------------------------
function initTabs() {
  const tabs = document.querySelectorAll('.lukb-tab-btn');
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.getAttribute('data-tab');
      DashboardState.activeTab = target;

      const sections = ['section-macro', 'section-cb', 'section-forecasts', 'section-market-forecasts'];
      sections.forEach(secId => {
        const el = document.getElementById(secId);
        if (!el) return;
        if ((target === 'macro' && secId === 'section-macro') ||
            (target === 'cb' && secId === 'section-cb') ||
            (target === 'forecasts' && (secId === 'section-forecasts' || secId === 'section-market-forecasts'))) {
          el.style.display = 'block';
        } else {
          el.style.display = 'none';
        }
      });
    });
  });
}

function initCbQuickActions(cbData) {
  const btnAll = document.getElementById('cb-select-all');
  const btnDefault = document.getElementById('cb-select-default');
  const btnNone = document.getElementById('cb-select-none');

  if (btnAll) {
    btnAll.addEventListener('click', () => {
      CENTRAL_BANKS_CONFIG.forEach(cfg => DashboardState.selectedBanks.add(cfg.id));
      updateCheckboxUI();
      renderCentralBanks(cbData);
    });
  }

  if (btnDefault) {
    btnDefault.addEventListener('click', () => {
      DashboardState.selectedBanks.clear();
      CENTRAL_BANKS_CONFIG.filter(c => c.defaultSelected).forEach(c => DashboardState.selectedBanks.add(c.id));
      updateCheckboxUI();
      renderCentralBanks(cbData);
    });
  }

  if (btnNone) {
    btnNone.addEventListener('click', () => {
      DashboardState.selectedBanks.clear();
      updateCheckboxUI();
      renderCentralBanks(cbData);
    });
  }
}

function updateCheckboxUI() {
  const checkboxGrid = document.getElementById('cb-checkbox-grid');
  if (!checkboxGrid) return;
  checkboxGrid.querySelectorAll('.cb-checkbox-label').forEach(label => {
    const bankId = label.getAttribute('data-bank-id');
    const chk = label.querySelector('input[type="checkbox"]');
    if (DashboardState.selectedBanks.has(bankId)) {
      label.classList.add('is-checked');
      if (chk) chk.checked = true;
    } else {
      label.classList.remove('is-checked');
      if (chk) chk.checked = false;
    }
  });
}

// -------------------------------------------------------------
// 4. A4-PDF REPORT GENERATOR (Pure Vector PDF via pdfmake)
// -------------------------------------------------------------
const LUKB_LOGO_SVG = `<svg viewBox="0 0 137 32" xmlns="http://www.w3.org/2000/svg"><path d="M40.6068 4H42.7193V12.6632H46.78V14.4615H40.6055V4H40.6068ZM47.7399 11.6444V6.74325H49.7183V10.7446C49.7183 12.093 50.0027 12.9928 51.1717 12.9928C52.3407 12.9928 52.9997 11.9289 52.9997 10.5942V6.74188H54.9932V12.1668C54.9932 12.9764 54.9932 13.8161 55.0684 14.4602H53.1953C53.1652 14.1456 53.1351 13.6957 53.1351 13.1856H53.105C52.6101 13.9802 51.8157 14.6393 50.4525 14.6393C48.8186 14.6393 47.7399 13.455 47.7399 11.6417V11.6444ZM56.3427 12.7822C59.2194 9.50017 60.1792 8.52513 60.4636 8.24068H56.4781V6.74188H62.7415V8.34598C60.0288 11.494 59.0102 12.5579 58.6206 12.9477H62.8769V14.4615H56.3427V12.7822ZM63.5537 10.5641C63.5537 8.24068 65.0973 6.56274 67.4203 6.56274C69.7433 6.56274 70.807 7.89607 70.807 10.6844C70.807 10.8048 70.792 11.0591 70.7769 11.1644H65.6073C65.6374 12.3487 66.5958 13.1132 67.9904 13.1132C68.845 13.1132 69.5942 12.8889 70.2382 12.4841L70.2683 14.1333C69.6093 14.4479 68.7247 14.6434 67.7512 14.6434C65.219 14.6434 63.555 13.1597 63.555 10.5668L63.5537 10.5641ZM68.9626 9.78462C68.9626 8.52513 68.3336 7.98633 67.3437 7.98633C66.4591 7.98633 65.6798 8.5853 65.5758 9.78462H68.9626ZM72.1606 9.03521C72.1606 8.22564 72.1455 7.38598 72.0854 6.74188H73.9736C74.0037 7.0865 74.0337 7.79077 74.0337 8.2106H74.0638C74.4685 7.1918 75.1877 6.56137 76.2815 6.56137C76.5208 6.56137 76.7314 6.57641 76.9405 6.65162L76.8954 8.3747C76.6712 8.29949 76.4606 8.2694 76.2063 8.2694C74.8582 8.2694 74.1978 9.30325 74.1978 11.3121V14.4602H72.1592V9.03385L72.1606 9.03521ZM78.0002 9.14051C78.0002 8.39111 77.9851 7.5665 77.925 6.74188H79.8282C79.8583 7.07145 79.8884 7.62667 79.8884 8.03145H79.9185C80.4872 7.10154 81.3719 6.56274 82.4807 6.56274C84.5343 6.56274 85.2535 7.89607 85.2535 9.96513V14.4615H83.2751V10.7446C83.2751 9.26085 83.1999 8.16684 81.8818 8.16684C81.2228 8.16684 80.6226 8.57162 80.3081 9.1706C80.0839 9.60547 79.9786 10.2044 79.9786 10.9689V14.4615H78.0002V9.14051ZM86.5934 10.5641C86.5934 8.24068 88.1371 6.56274 90.4601 6.56274C92.7831 6.56274 93.8468 7.89607 93.8468 10.6844C93.8468 10.8048 93.8317 11.0591 93.8167 11.1644H88.6471C88.6772 12.3487 89.6356 13.1132 91.0302 13.1132C91.8848 13.1132 92.634 12.8889 93.278 12.4841L93.3081 14.1333C92.6491 14.4479 91.7644 14.6434 90.7909 14.6434C88.2588 14.6434 86.5948 13.1597 86.5948 10.5668L86.5934 10.5641ZM92.0037 9.78462C92.0037 8.52513 91.3748 7.98633 90.3849 7.98633C89.5003 7.98633 88.7209 8.5853 88.617 9.78462H92.0037ZM95.2017 9.03521C95.2017 8.22564 95.1867 7.38598 95.1265 6.74188H97.0147C97.0448 7.0865 97.0749 7.79077 97.0749 8.2106H97.105C97.5097 7.1918 98.2289 6.56137 99.3227 6.56137C99.562 6.56137 99.7725 6.57641 99.9817 6.65162L99.9366 8.3747C99.7124 8.29949 99.5018 8.2694 99.2475 8.2694C97.8994 8.2694 97.239 9.30325 97.239 11.3121V14.4602H95.2004V9.03385L95.2017 9.03521ZM40.6068 17.5385H42.7193V22.095H42.7493C43.1691 21.5549 44.1576 20.3268 44.5623 19.8468L46.5257 17.5385H49.1481L44.7278 22.4246L49.5679 28H46.7212L44.4133 25.1829C44.0236 24.7179 43.3045 23.7593 42.7493 22.9648H42.7193V28.0014H40.6068V17.5398V17.5385ZM49.6144 25.7518C49.6144 24.1327 51.0377 23.2342 53.5849 23.2342C53.8994 23.2342 54.3191 23.2492 54.6787 23.2793V23.2342C54.6637 22.08 54.11 21.5699 52.8657 21.5699C52.0563 21.5699 51.1867 21.8544 50.5127 22.2591L50.4375 20.7002C51.2168 20.2954 52.2956 20.1012 53.2103 20.1012C55.6085 20.1012 56.5519 21.3306 56.5519 23.2492C56.5519 23.8332 56.5218 24.9573 56.5218 25.5426C56.5218 26.4574 56.582 27.4913 56.6271 28H54.8743C54.8592 27.8797 54.8442 27.6103 54.8442 27.386C54.8442 27.2068 54.8592 26.9511 54.8743 26.7118H54.8442C54.3191 27.5815 53.481 28.1504 52.1917 28.1504C50.6932 28.1504 49.6144 27.2506 49.6144 25.7518ZM54.3943 25.827C54.5885 25.4824 54.7088 25.0174 54.7088 24.4485C54.4244 24.4185 54.274 24.4185 54.0498 24.4185C52.461 24.4185 51.5928 24.748 51.5928 25.6479C51.5928 26.3221 52.0276 26.6968 52.7919 26.6968C53.466 26.6968 54.0512 26.4274 54.3957 25.827H54.3943ZM58.2528 22.679C58.2528 21.9296 58.2377 21.105 58.1776 20.2803H60.0808C60.1109 20.6099 60.141 21.1651 60.141 21.5699H60.171C60.7398 20.64 61.6244 20.1012 62.7333 20.1012C64.7869 20.1012 65.5061 21.4345 65.5061 23.5036V28H63.5277V24.2831C63.5277 22.7993 63.4525 21.7053 62.1344 21.7053C61.4754 21.7053 60.8752 22.1101 60.5607 22.7091C60.3365 23.1439 60.2312 23.7429 60.2312 24.5074V28H58.2528V22.679ZM67.8674 25.1829V21.7655H66.3839V20.2817H67.8975V18.6626L69.7857 18.0185V20.2817H71.6287V21.7655H69.7857V24.7781C69.7857 25.9474 70.0099 26.4711 70.9847 26.4711C71.224 26.4711 71.4947 26.426 71.719 26.3508L71.7641 27.8947C71.3895 28.0301 70.8945 28.0889 70.3859 28.0889C68.618 28.0889 67.8687 27.2191 67.8687 25.1815L67.8674 25.1829ZM72.4081 24.1477C72.4081 21.6602 74.057 20.1012 76.529 20.1012C79.001 20.1012 80.5296 21.7053 80.5296 24.1627C80.5296 26.6202 78.8807 28.1791 76.4688 28.1791C74.057 28.1791 72.4081 26.545 72.4081 24.1477ZM78.4172 24.0875C78.4172 22.4985 77.683 21.585 76.4688 21.585C75.2547 21.585 74.5506 22.5149 74.5506 24.1627C74.5506 25.6766 75.2998 26.6503 76.4538 26.6503C77.6078 26.6503 78.4172 25.6766 78.4172 24.0875ZM81.875 22.679C81.875 21.9296 81.86 21.105 81.7998 20.2803H83.703C83.7331 20.6099 83.7632 21.1651 83.7632 21.5699H83.7933C84.3621 20.64 85.2467 20.1012 86.3555 20.1012C88.4092 20.1012 89.1284 21.4345 89.1284 23.5036V28H87.1499V24.2831C87.1499 22.7993 87.0747 21.7053 85.7567 21.7053C85.0976 21.7053 84.4974 22.1101 84.183 22.7091C83.9587 23.1439 83.8534 23.7429 83.8534 24.5074V28H81.875V22.679ZM90.4067 25.7518C90.4067 24.1327 91.8301 23.2342 94.3773 23.2342C94.6918 23.2342 95.1115 23.2492 95.4711 23.2793V23.2342C95.4561 22.08 94.9023 21.5699 93.6581 21.5699C92.8487 21.5699 91.9791 21.8544 91.305 22.2591L91.2298 20.7002C92.0092 20.2954 93.088 20.1012 94.0027 20.1012C96.4008 20.1012 97.3442 21.3306 97.3442 23.2492C97.3442 23.8332 97.3142 24.9573 97.3142 25.5426C97.3142 26.4574 97.3743 27.4913 97.4195 28H95.6666C95.6516 27.8797 95.6365 27.6103 95.6365 27.386C95.6365 27.2068 95.6516 26.9511 95.6666 26.7118H95.6365C95.1115 27.5815 94.2734 28.1504 92.984 28.1504C91.4855 28.1504 90.4067 27.2506 90.4067 25.7518ZM95.1867 25.827C95.3809 25.4824 95.5012 25.0174 95.5012 24.4485C95.2168 24.4185 95.0664 24.4185 94.8422 24.4185C93.2534 24.4185 92.3852 24.748 92.3852 25.6479C92.3852 26.3221 92.82 26.6968 93.5843 26.6968C94.2583 26.6968 94.8435 26.4274 95.1881 25.827H95.1867ZM99.1039 16.6687H101.112V28H99.1039V16.6687ZM104.969 26.7556H104.939C104.939 27.1904 104.909 27.6991 104.879 28H103.021C103.081 27.3559 103.096 26.5012 103.096 25.6916V16.6687H105.075V19.3368C105.075 20.0862 105.06 20.8957 105.03 21.4797H105.06C105.644 20.5949 106.513 20.1012 107.652 20.1012C109.63 20.1012 110.858 21.7504 110.858 24.0725C110.858 26.3945 109.584 28.1791 107.502 28.1791C106.333 28.1791 105.478 27.639 104.969 26.7556ZM108.821 24.1327C108.821 22.6639 108.192 21.6602 107.008 21.6602C105.824 21.6602 105.09 22.7241 105.09 24.1477C105.09 25.5713 105.839 26.6202 106.993 26.6202C108.147 26.6202 108.821 25.5863 108.821 24.1327ZM111.675 25.7518C111.675 24.1327 113.098 23.2342 115.645 23.2342C115.96 23.2342 116.379 23.2492 116.739 23.2793V23.2342C116.724 22.08 116.17 21.5699 114.926 21.5699C114.116 21.5699 113.247 21.8544 112.573 22.2591L112.498 20.7002C113.277 20.2954 114.356 20.1012 115.27 20.1012C117.669 20.1012 118.612 21.3306 118.612 23.2492C118.612 23.8332 118.582 24.9573 118.582 25.5426C118.582 26.4574 118.642 27.4913 118.687 28H116.934C116.919 27.8797 116.904 27.6103 116.904 27.386C116.904 27.2068 116.919 26.9511 116.934 26.7118H116.904C116.379 27.5815 115.541 28.1504 114.252 28.1504C112.753 28.1504 111.675 27.2506 111.675 25.7518ZM116.455 25.827C116.649 25.4824 116.769 25.0174 116.769 24.4485C116.485 24.4185 116.334 24.4185 116.11 24.4185C114.521 24.4185 113.653 24.748 113.653 25.6479C113.653 26.3221 114.088 26.6968 114.852 26.6968C115.526 26.6968 116.111 26.4274 116.456 25.827H116.455ZM120.312 22.679C120.312 21.9296 120.297 21.105 120.236 20.2803H122.14C122.17 20.6099 122.2 21.1651 122.2 21.5699H122.23C122.799 20.64 123.683 20.1012 124.792 20.1012C126.844 20.1012 127.565 21.4345 127.565 23.5036V28H125.586V24.2831C125.586 22.7993 125.511 21.7053 124.193 21.7053C123.534 21.7053 122.934 22.1101 122.62 22.7091C122.395 23.1439 122.29 23.7429 122.29 24.5074V28H120.312V22.679ZM129.338 16.6687H131.377V23.5487H131.407C131.721 23.0988 132.337 22.3344 132.755 21.8256L134.074 20.2817H136.382L133.265 23.7142L136.727 28.0014H134.225L132.726 25.9774C132.322 25.4222 131.753 24.599 131.407 24.0738H131.377V28.0014H129.338V16.6701V16.6687Z" fill="#0A94F2"/><path d="M0 0V32H31.994V0H0ZM30.7635 30.7692H1.23054V1.23077H30.7635V30.7692Z" fill="#0A94F2"/><path d="M16.4262 4H28.3023L20.919 16L28.3023 28H16.4262L9.04297 16L16.4262 4Z" fill="#0A94F2"/></svg>`;

let cachedForecastRawData = [];

function formatPubDateLongDE(dateStr) {
  if (!dateStr) return '';
  const months = [
    '', 'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];
  const parts = String(dateStr).trim().split('-');
  if (parts.length === 3) {
    const y = parts[0];
    const m = parseInt(parts[1], 10);
    const d = parseInt(parts[2].slice(0, 2), 10);
    if (!Number.isNaN(m) && !Number.isNaN(d) && m >= 1 && m <= 12) {
      return `${d}. ${months[m]} ${y}`;
    }
  }
  return dateStr;
}

function buildLukbTableHeaderRule(colWidth) {
  return {
    canvas: [
      { type: 'line', x1: 0, y1: 0, x2: colWidth, y2: 0, lineWidth: 0.75, lineColor: '#002855' }
    ],
    margin: [0, 0, 0, 4.5]
  };
}

const LUKB_DEFAULT_DISCLAIMER =
  'Die in diesem Dokument verwendeten Informationen stammen aus Quellen, welche die Luzerner Kantonalbank als zuverlässig erachtet. ' +
  'Trotz sorgfältiger Bearbeitung übernimmt die LUKB keine Garantie für die Richtigkeit und Vollständigkeit dieser Veröffentlichung ' +
  'und der dargestellten Informationen. Die Publikation hat ausschliesslich informativen Charakter und ersetzt keinesfalls die ' +
  'persönliche Beratung durch unsere Kundenberater vor einem allfälligen Anlage- oder anderen Entscheid. Die Informationen können ' +
  'sich jederzeit und ohne vorherige Ankündigung ändern.';

let pdfCustomFontPromise = null;

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function ensurePdfCustomFonts() {
  if (typeof pdfMake === 'undefined') return 'Roboto';
  if (pdfCustomFontPromise) return pdfCustomFontPromise;

  pdfCustomFontPromise = (async () => {
    try {
      const [regRes, boldRes] = await Promise.all([
        fetch('assets/fonts/YogaSansForLUKB-Regular.ttf'),
        fetch('assets/fonts/YogaSansForLUKB-Bold.ttf')
      ]);
      if (!regRes.ok || !boldRes.ok) {
        return 'Roboto';
      }
      const [regBuf, boldBuf] = await Promise.all([
        regRes.arrayBuffer(),
        boldRes.arrayBuffer()
      ]);

      pdfMake.vfs = pdfMake.vfs || {};
      pdfMake.vfs['YogaSansForLUKB-Regular.ttf'] = arrayBufferToBase64(regBuf);
      pdfMake.vfs['YogaSansForLUKB-Bold.ttf'] = arrayBufferToBase64(boldBuf);

      pdfMake.fonts = {
        ...(pdfMake.fonts || {}),
        YogaSansLUKB: {
          normal: 'YogaSansForLUKB-Regular.ttf',
          bold: 'YogaSansForLUKB-Bold.ttf',
          italics: 'YogaSansForLUKB-Regular.ttf',
          bolditalics: 'YogaSansForLUKB-Bold.ttf'
        }
      };

      return 'YogaSansLUKB';
    } catch (e) {
      console.warn('Yoga Sans for LUKB TTF nicht geladen, Fallback auf Roboto:', e);
      return 'Roboto';
    }
  })();

  return pdfCustomFontPromise;
}

async function exportA4Report() {
  if (typeof pdfMake === 'undefined') {
    alert('PDF-Bibliothek wird geladen. Bitte einen Augenblick warten oder Internetverbindung prüfen.');
    return;
  }

  const activePdfFont = await ensurePdfCustomFonts();

  const todayStr = new Date().toISOString().slice(0, 10);
  const formattedPubDate = formatPubDateLongDE(todayStr);
  const pageMargins = [32, 22, 32, 44];
  const contentWidth = 841.89 - pageMargins[0] - pageMargins[2]; // A4 Landscape: 777.89pt
  const colGap = 14;
  const colWidth = (contentWidth - colGap) / 2; // 381.945pt

  const lukbTableLayout = (headerRowCount, compact = false) => ({
    hLineWidth: (i, node) => {
      if (i === 0) return 0;
      if (i === headerRowCount || i === node.table.body.length) return 0.75;
      return 0.4;
    },
    vLineWidth: () => 0,
    hLineColor: (i, node) => (i === headerRowCount || i === node.table.body.length) ? '#1A2433' : '#D6DEE8',
    paddingLeft: () => compact ? 2.5 : 3,
    paddingRight: () => compact ? 2.5 : 3,
    paddingTop: () => compact ? 1.0 : 1.8,
    paddingBottom: () => compact ? 1.0 : 1.8
  });

  // 1. Prepare Macro Calendar Table Data (Left Column - full week / up to 35 rows)
  const macroData = normalizeMacroData(cachedMacroRawData || []);
  const macroBody = [
    [
      { text: 'Datum', style: 'th' },
      { text: 'Zeit', style: 'thNum' },
      { text: 'Land', style: 'th' },
      { text: 'Indikator', style: 'th' },
      { text: 'Vorher', style: 'thNum' },
      { text: 'Erwart.', style: 'thNum' }
    ]
  ];

  let lastDay = '';
  const macroNewDayRows = new Set();
  macroData.slice(0, 35).forEach(item => {
    const isNewDay = item.datumDisplay !== lastDay;
    if (isNewDay) {
      if (macroBody.length > 1) macroNewDayRows.add(macroBody.length);
      lastDay = item.datumDisplay;
    }
    macroBody.push([
      { text: isNewDay ? item.datumDisplay : '', style: isNewDay ? 'tdDate' : 'tdMuted', fillColor: isNewDay ? '#F4F7FA' : null },
      { text: item.uhrzeit || '-', style: 'tdCode', alignment: 'right' },
      { text: item.land || item.land_code, style: 'tdBold' },
      { text: item.indikator, style: 'tdText' },
      { text: item.vorher || '-', style: 'tdNum' },
      { text: item.erwartung || '-', style: 'tdNumBerry' }
    ]);
  });

  const macroTableLayout = {
    hLineWidth: (i, node) => {
      if (i === 0) return 0;
      if (i === 1 || i === node.table.body.length) return 0.75;
      if (macroNewDayRows.has(i)) return 0.85;
      return 0.35;
    },
    vLineWidth: () => 0,
    hLineColor: (i, node) => {
      if (i === 1 || i === node.table.body.length) return '#1A2433';
      if (macroNewDayRows.has(i)) return '#0A94F2';
      return '#E2E8F0';
    },
    paddingLeft: () => 3,
    paddingRight: () => 3,
    paddingTop: () => 1.8,
    paddingBottom: () => 1.8
  };

  // 2. Prepare BIP & Inflation Forecasts Table Data (Right Column Top)
  const forecastObj = normalizeForecasts(cachedForecastRawData || []);
  const forecastYears = (forecastObj && forecastObj.jahre && forecastObj.jahre.length === 3)
    ? forecastObj.jahre
    : getForecastDisplayYears();
  const forecastBody = [
    [
      { text: 'Land', style: 'thCompact', rowSpan: 2 },
      { text: 'BIP-Wachstum (%)', style: 'thGroupBlue', colSpan: 3, alignment: 'center' },
      {}, {},
      { text: 'Inflation / CPI (%)', style: 'thGroupBerry', colSpan: 3, alignment: 'center' },
      {}, {}
    ],
    [
      {},
      ...forecastYears.map(y => ({ text: y, style: 'thSubBlue' })),
      ...forecastYears.map(y => ({ text: y, style: 'thSubBerry' }))
    ]
  ];

  if (forecastObj && forecastObj.daten) {
    forecastObj.daten.forEach(row => {
      const isSpecial = row.land === 'Schweiz' || row.land === 'Welt';
      const isWelt = row.land === 'Welt';
      const bg = isSpecial ? '#E4F4FE' : null;
      const bipPdfCells = forecastYears.map((y, idx) => {
        const hasVal = row.bip[y] !== undefined && row.bip[y] !== null && !Number.isNaN(row.bip[y]);
        const isLastYear = idx === forecastYears.length - 1;
        return {
          text: hasVal ? row.bip[y].toFixed(1) : '-',
          style: (isLastYear && isSpecial) ? 'tdNumBoldC' : 'tdNumC',
          fillColor: bg
        };
      });
      const infPdfCells = forecastYears.map((y, idx) => {
        const hasVal = !isWelt && row.inflation[y] !== undefined && row.inflation[y] !== null && !Number.isNaN(row.inflation[y]);
        const isLastYear = idx === forecastYears.length - 1;
        return {
          text: hasVal ? row.inflation[y].toFixed(1) : '-',
          style: isLastYear ? (isSpecial ? 'tdNumBerryBoldC' : 'tdNumBerryC') : 'tdNumC',
          fillColor: bg
        };
      });
      forecastBody.push([
        { text: row.land, style: isSpecial ? 'tdBoldBlueC' : 'tdTextC', fillColor: bg },
        ...bipPdfCells,
        ...infPdfCells
      ]);
    });
  }

  // 3. Prepare Financial Market Forecasts Table Data (Right Column Middle)
  const marketData = normalizeMarketForecasts(cachedMarketForecastRawData || []);
  const marketBody = [
    [
      { text: 'Instrument / Währung', style: 'thCompact' },
      { text: 'Aktuell', style: 'thNumC' },
      { text: 'in 3M', style: 'thSubBlue' },
      { text: 'in 12M', style: 'thSubBerry' },
      { text: 'Δ 12M', style: 'thCenterC' }
    ]
  ];

  MARKET_SEGMENTS_CONFIG.forEach(seg => {
    const items = marketData.filter(d => d.type === seg.id);
    if (items.length === 0) return;

    // Segment divider in PDF
    marketBody.push([
      {
        text: `${seg.title.toUpperCase()} (${seg.unit})`,
        style: seg.id === 'yield' ? 'thGroupBerry' : 'thGroupBlue',
        colSpan: 5,
        alignment: 'left'
      },
      {}, {}, {}, {}
    ]);

    items.forEach(item => {
      const isCH = item.label.includes('(CH)') || item.label.includes('CHF');
      const bg = isCH ? '#E4F4FE' : null;
      const stripPct = (s) => (item.type === 'cb' || item.type === 'yield') ? String(s).replace(/%/g, '') : s;
      const curStr = stripPct(formatMarketValue(item.currentRaw !== null && item.currentRaw !== undefined ? item.currentRaw : item.current, item.type));
      const in3mStr = stripPct(formatMarketValue(item.in3mRaw !== null && item.in3mRaw !== undefined ? item.in3mRaw : item.in3m, item.type));
      const in12mStr = stripPct(formatMarketValue(item.in12mRaw !== null && item.in12mRaw !== undefined ? item.in12mRaw : item.in12m, item.type));

      let deltaStr = '-';
      let deltaStyle = 'tdCenterC';
      if (item.current !== null && item.in12m !== null) {
        const diff = item.in12m - item.current;
        if (item.type === 'cb' || item.type === 'yield') {
          deltaStr = (diff >= 0 ? '+' : '') + diff.toFixed(2);
          deltaStyle = diff > 0 ? 'tdNumBerryC' : (diff < 0 ? 'tdNumBlueC' : 'tdNumC');
        } else if (item.type === 'fx') {
          const pct = ((diff / item.current) * 100).toFixed(1);
          deltaStr = (diff >= 0 ? '+' : '') + pct + '%';
          deltaStyle = diff > 0 ? 'tdNumBlueC' : (diff < 0 ? 'tdNumBerryC' : 'tdNumC');
        }
      }

      marketBody.push([
        { text: item.label, style: isCH ? 'tdBoldBlueC' : 'tdTextC', fillColor: bg },
        { text: curStr, style: 'tdNumC', fillColor: bg },
        { text: in3mStr, style: 'tdNumBoldC', fillColor: bg },
        { text: in12mStr, style: 'tdNumBerryBoldC', fillColor: bg },
        { text: deltaStr, style: deltaStyle, fillColor: bg }
      ]);
    });
  });

  // 4. Prepare Central Bank Upcoming Meetings Data (Right Column Bottom)
  const cbEvents = (cachedCbEvents || [])
    .filter(d => DashboardState.selectedBanks.has(d.bank) && d.datum >= todayStr)
    .sort((a, b) => a.datum.localeCompare(b.datum))
    .slice(0, 8);

  const cbBody = [
    [
      { text: 'Zentralbank', style: 'thCompact' },
      { text: 'Institution / Land', style: 'thCompact' },
      { text: 'Datum', style: 'thCompact' },
      { text: 'Woche', style: 'thCenterC' },
      { text: 'Fälligkeit', style: 'thNumC' }
    ]
  ];

  cbEvents.forEach(item => {
    const countdown = getRelativeTimeBadge(item.datum, todayStr).replace(/<[^>]*>/g, '');
    cbBody.push([
      { text: `${item.bank} (${item.land_code})`, style: 'tdBoldC' },
      { text: item.name || item.bank, style: 'tdTextC' },
      { text: formatDateDE(item.datum), style: 'tdTextC' },
      { text: `KW ${getISOWeek(item.datum)}`, style: 'tdCenterC' },
      { text: countdown, style: 'tdNumBerryC' }
    ]);
  });

  const docDefinition = {
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins,
    footer: (currentPage, pageCount) => ({
      margin: [pageMargins[0], 0, pageMargins[2], 0],
      stack: [
        {
          canvas: [
            { type: 'line', x1: 0, y1: 0, x2: contentWidth, y2: 0, lineWidth: 0.5, lineColor: '#1A2433' }
          ],
          margin: [0, 0, 0, 4]
        },
        {
          columns: [
            { text: LUKB_DEFAULT_DISCLAIMER, style: 'footerDisclaimer', width: '*', margin: [0, 0, 12, 0] },
            { text: `${currentPage}/${pageCount}`, style: 'footerPage', width: 'auto', alignment: 'right' }
          ]
        }
      ]
    }),
    content: [
      // Top Header (analog render-standard-header aus LUKB Article-Editor, ohne Lead und ohne Autor)
      {
        columns: [
          {
            width: '*',
            stack: [
              {
                svg: LUKB_LOGO_SVG,
                width: 114
              }
            ]
          },
          {
            width: 'auto',
            alignment: 'right',
            stack: [
              { text: 'Investment Office', style: 'brandSeries', margin: [0, 1, 0, 1.5] },
              { text: formattedPubDate, style: 'metaDate' }
            ]
          }
        ]
      },
      {
        text: 'Konjunkturkalender und LUKB-Prognosen',
        style: 'docTitle',
        margin: [0, 6, 0, 8]
      },
      // Landscape 2-Column Body: Left = Konjunkturdaten, Right = 3 stacked forecast/CB tables
      {
        columnGap: colGap,
        columns: [
          // Left Column: Konjunkturdaten-Tabelle (alle Zeilen der Woche)
          {
            width: '50%',
            stack: [
              buildLukbTableHeaderRule(colWidth),
              {
                text: 'Konjunkturdaten (Laufende Woche)',
                style: 'tableTitle'
              },
              {
                table: {
                  headerRows: 1,
                  widths: ['17%', '9%', '15%', '41%', '9%', '9%'],
                  body: macroBody
                },
                layout: macroTableLayout
              },
              {
                text: 'Quelle: LSEG, Luzerner Kantonalbank',
                style: 'tableSource'
              }
            ]
          },
          // Right Column: 3 Tabellen untereinander
          {
            width: '50%',
            stack: [
              // 1. LUKB Konjunkturprognosen
              buildLukbTableHeaderRule(colWidth),
              {
                text: 'LUKB Konjunkturprognosen',
                style: 'tableTitleCompact'
              },
              {
                table: {
                  headerRows: 2,
                  widths: ['25%', '12.5%', '12.5%', '12.5%', '12.5%', '12.5%', '12.5%'],
                  body: forecastBody
                },
                layout: lukbTableLayout(2, true),
                margin: [0, 0, 0, 6]
              },
              // 2. LUKB Finanzmarktprognosen
              buildLukbTableHeaderRule(colWidth),
              {
                text: 'LUKB Finanzmarktprognosen',
                style: 'tableTitleCompact'
              },
              {
                table: {
                  headerRows: 1,
                  widths: ['38%', '15%', '15%', '16%', '16%'],
                  body: marketBody
                },
                layout: lukbTableLayout(1, true),
                margin: [0, 0, 0, 6]
              },
              // 3. Anstehende Notenbank-Zinsentscheide
              buildLukbTableHeaderRule(colWidth),
              {
                text: 'Anstehende Notenbank-Zinsentscheide',
                style: 'tableTitleCompact'
              },
              {
                table: {
                  headerRows: 1,
                  widths: ['19%', '35%', '19%', '12%', '15%'],
                  body: cbBody
                },
                layout: lukbTableLayout(1, true)
              },
              {
                text: 'Quelle: Notenbanken',
                style: 'tableSourceCompact'
              }
            ]
          }
        ]
      }
    ],
    styles: {
      brandSeries: { fontSize: 12, bold: true, color: '#0A94F2' },
      metaDate: { fontSize: 9.5, color: '#0A94F2' },
      docTitle: { fontSize: 17.5, bold: true, color: '#0A94F2' },
      tableTitle: { fontSize: 8.8, bold: true, color: '#002855', margin: [0, 0, 0, 4] },
      tableTitleCompact: { fontSize: 8.2, bold: true, color: '#002855', margin: [0, 0, 0, 2.5] },
      // Left column (standard) table styles
      th: { fontSize: 6.4, bold: true, color: '#1A2433' },
      thNum: { fontSize: 6.4, bold: true, color: '#1A2433', alignment: 'right' },
      thCenter: { fontSize: 6.4, bold: true, color: '#1A2433', alignment: 'center' },
      tdText: { fontSize: 6.3, color: '#1A2433' },
      tdBold: { fontSize: 6.3, bold: true, color: '#002855' },
      tdCode: { fontSize: 6.1, color: '#5A687C' },
      tdDate: { fontSize: 6.3, bold: true, color: '#002855' },
      tdMuted: { fontSize: 6.3, color: '#94A3B8' },
      tdNum: { fontSize: 6.3, alignment: 'right', color: '#1A2433' },
      tdNumBerry: { fontSize: 6.3, alignment: 'right', bold: true, color: '#70024C' },
      // Right column (compact) table styles so all 3 tables fit on 1 A4 landscape page
      thCompact: { fontSize: 5.6, bold: true, color: '#1A2433' },
      thNumC: { fontSize: 5.6, bold: true, color: '#1A2433', alignment: 'right' },
      thCenterC: { fontSize: 5.6, bold: true, color: '#1A2433', alignment: 'center' },
      thGroupBlue: { fontSize: 5.4, bold: true, color: '#002855', fillColor: '#F4F7FA' },
      thGroupBerry: { fontSize: 5.4, bold: true, color: '#70024C', fillColor: '#F9F4F7' },
      thSubBlue: { fontSize: 5.4, bold: true, color: '#005A9C', alignment: 'right' },
      thSubBerry: { fontSize: 5.4, bold: true, color: '#70024C', alignment: 'right' },
      tdTextC: { fontSize: 5.5, color: '#1A2433' },
      tdBoldC: { fontSize: 5.5, bold: true, color: '#002855' },
      tdBoldBlueC: { fontSize: 5.5, bold: true, color: '#002855' },
      tdCenterC: { fontSize: 5.5, alignment: 'center', color: '#1A2433' },
      tdNumC: { fontSize: 5.5, alignment: 'right', color: '#1A2433' },
      tdNumBoldC: { fontSize: 5.5, alignment: 'right', bold: true, color: '#002855' },
      tdNumBlueC: { fontSize: 5.5, alignment: 'right', bold: true, color: '#005A9C' },
      tdNumBerryC: { fontSize: 5.5, alignment: 'right', bold: true, color: '#70024C' },
      tdNumBerryBoldC: { fontSize: 5.5, alignment: 'right', bold: true, color: '#70024C' },
      // Table sources
      tableSource: { fontSize: 5.8, color: '#5A687C', margin: [0, 3, 0, 0] },
      tableSourceCompact: { fontSize: 5.4, color: '#5A687C', margin: [0, 2.5, 0, 0] },
      // Footer
      footerDisclaimer: { fontSize: 6.2, color: '#1A2433', lineHeight: 1.15 },
      footerPage: { fontSize: 8.5, color: '#5A687C' }
    },
    defaultStyle: {
      font: activePdfFont
    }
  };

  pdfMake.createPdf(docDefinition).open();
}

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
async function initDashboard() {
  initTabs();

  // 1. Load Macro Calendar Data
  try {
    const res = await fetch('data/makro_kalender.json');
    if (res.ok) {
      const macroData = await res.json();
      renderMacroCalendar(macroData, true);
    }
  } catch (e) {
    console.error('Fehler beim Laden des Makrokalenders:', e);
  }

  // 2. Load Central Bank Meetings Data
  try {
    const res = await fetch('data/zentralbanken.json');
    if (res.ok) {
      const cbData = await res.json();
      renderCentralBanks(cbData);
      initCbQuickActions(cbData);
    }
  } catch (e) {
    console.error('Fehler beim Laden der Zentralbankdaten:', e);
  }

  // 3. Load BIP & Inflation Forecasts Data
  try {
    const res = await fetch('data/prognosen.json');
    if (res.ok) {
      const forecastData = await res.json();
      cachedForecastRawData = forecastData || [];
      renderForecasts(forecastData);
    }
  } catch (e) {
    console.error('Fehler beim Laden der Prognosen:', e);
  }

  // 4. Load Financial Market Forecasts Data
  try {
    const res = await fetch('data/finanzmarkt_prognosen.json');
    if (res.ok) {
      const marketForecastData = await res.json();
      cachedMarketForecastRawData = marketForecastData || [];
      renderMarketForecasts(marketForecastData);
    }
  } catch (e) {
    console.error('Fehler beim Laden der Finanzmarktprognosen:', e);
  }

  // 5. Attach PDF Export Event Listener
  const btnExport = document.getElementById('btn-export-pdf');
  if (btnExport && !btnExport.dataset.initialized) {
    btnExport.dataset.initialized = 'true';
    btnExport.addEventListener('click', exportA4Report);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDashboard);
} else {
  initDashboard();
}


