const banks = {
    '': { name: 'Т—Банк', sub: 'T-BANK', cls: 'tbank' },
    tbank: { name: 'Т—Банк', sub: 'T-BANK', cls: 'tbank', color: '#F5C51C', label: 'Т-Банк' },
    sber:  { name: 'Сбер', sub: 'SBERBANK', cls: 'sber', color: '#21A038', label: 'Сбербанк' },
    alfa:  { name: 'Альфа', sub: 'ALFA-BANK', cls: 'alfa', color: '#EF3124', label: 'Альфа-Банк' },
    vtb:   { name: 'ВТБ', sub: 'VTB BANK', cls: 'vtb', color: '#003087', label: 'ВТБ' },
    raif:  { name: 'Райф', sub: 'RAIFFEISEN', cls: 'raif', color: '#1A1A1A', label: 'Райффайзен' },
    gazprom: { name: 'Газпром', sub: 'GAZPROMBANK', cls: 'gazprom', color: '#003A78', label: 'Газпромбанк' },
  };

  const psLabels = {
    visa: 'VISA', mc: 'Mastercard', mir: 'МИР', amex: 'Amex'
  };

  const bankSel  = document.getElementById('bankSelect');
  const psSel    = document.getElementById('psSelect');
  const numInp   = document.getElementById('cardNumber');
  const nameInp  = document.getElementById('holderName');
  const monthSel = document.getElementById('expMonth');
  const yearSel  = document.getElementById('expYear');
  const btnSave  = document.getElementById('btnSave');
  const btnClear = document.getElementById('btnClear');

  const card         = document.getElementById('bankCard');
  const cardBankName = document.getElementById('cardBankName');
  const cardBankSub  = document.getElementById('cardBankSub');
  const cardPs       = document.getElementById('cardPs');
  const cardNumDisp  = document.getElementById('cardNumberDisplay');
  const cardHolder   = document.getElementById('cardHolderName');
  const cardExpiry   = document.getElementById('cardExpiry');

  const badgeBank   = document.getElementById('badgeBank');
  const badgePs     = document.getElementById('badgePs');
  const badgeExpiry = document.getElementById('badgeExpiry');
  const badgeHolder = document.getElementById('badgeHolder');

  const emptyState   = document.getElementById('emptyState');
  const cardsTable   = document.getElementById('cardsTable');
  const cardsBody    = document.getElementById('cardsBody');
  const tableCount   = document.getElementById('tableCount');
  const toast        = document.getElementById('toast');
  const toastMsg     = document.getElementById('toastMsg');

  let cards = [];
  let toastTimer = null;

  const months = ['01','02','03','04','05','06','07','08','09','10','11','12'];
  months.forEach(m => {
    const o = document.createElement('option');
    o.value = m; o.textContent = m;
    monthSel.appendChild(o);
  });

  const curYear = new Date().getFullYear();
  for (let y = curYear; y <= curYear + 10; y++) {
    const o = document.createElement('option');
    o.value = String(y).slice(-2);
    o.textContent = String(y).slice(-2);
    yearSel.appendChild(o);
  }

  numInp.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
    updatePreview();
    clearError('numberError', numInp);
  });

  numInp.addEventListener('keydown', e => {
    if (e.key === 'Backspace') {
      const v = numInp.value;
      if (v.endsWith(' ')) {
        e.preventDefault();
        numInp.value = v.slice(0, -2);
        updatePreview();
      }
    }
  });

  nameInp.addEventListener('input', e => {
    let v = e.target.value.toUpperCase().replace(/[^A-Z\s]/g, '');
    e.target.value = v;
    updatePreview();
    clearError('nameError', nameInp);
  });

  bankSel.addEventListener('change', () => { updatePreview(); clearError('bankError', bankSel); });
  psSel.addEventListener('change', () => { updatePreview(); clearError('psError', psSel); });
  monthSel.addEventListener('change', () => { updatePreview(); clearError('monthError', monthSel); });
  yearSel.addEventListener('change', () => { updatePreview(); clearError('yearError', yearSel); });

  function updatePreview() {
    const bKey = bankSel.value;
    const psKey = psSel.value;
    const num = numInp.value.replace(/\s/g, '');
    const name = nameInp.value.trim();
    const month = monthSel.value;
    const year = yearSel.value;

    const bankInfo = banks[bKey] || banks[''];
    card.className = 'bank-card ' + (bankInfo.cls || 'tbank');
    cardBankName.textContent = bankInfo.name;
    cardBankSub.textContent = bankInfo.sub;

    cardPs.innerHTML = renderPsIcon(psKey);

    if (num.length > 0) {
      const last4 = num.slice(-4).padEnd(4, '•');
      const masked = '•••• •••• •••• ' + last4;
      if (num.length === 16) {
        cardNumDisp.textContent = '•••• •••• •••• ' + num.slice(12);
      } else {
        const raw = num.padEnd(16, '•');
        cardNumDisp.textContent = raw.replace(/(.{4})/g, '$1 ').trim();
      }
    } else {
      cardNumDisp.textContent = '•••• •••• •••• ••••';
    }

    cardHolder.textContent = name || 'YOUR NAME';

    if (month && year) {
      cardExpiry.textContent = month + '/' + year;
    } else if (month) {
      cardExpiry.textContent = month + '/YY';
    } else if (year) {
      cardExpiry.textContent = 'MM/' + year;
    } else {
      cardExpiry.textContent = 'MM/YY';
    }

    badgeBank.textContent = bKey ? banks[bKey].label : '—';
    badgePs.textContent = psKey ? psLabels[psKey] : '—';
    badgeExpiry.textContent = (month && year) ? month + '/' + year : '—';
    badgeHolder.textContent = name || '—';
  }

  function renderPsIcon(psKey) {
    switch(psKey) {
      case 'visa':
        return '<span class="ps-visa" style="font-style:italic; font-size:20px; font-weight:900; letter-spacing:-1px;">VISA</span>';
      case 'mc':
        return `<div class="ps-mc" style="display:flex; align-items:center;">
          <span style="width:22px;height:22px;border-radius:50%;background:rgba(235,0,27,0.85);display:inline-block;"></span>
          <span style="width:22px;height:22px;border-radius:50%;background:rgba(255,163,0,0.85);display:inline-block;margin-left:-8px;"></span>
        </div>`;
      case 'mir':
        return '<span class="ps-mir" style="font-size:14px;font-weight:900;letter-spacing:-0.5px;">МИР</span>';
      case 'amex':
        return '<span class="ps-amex" style="font-size:10px;font-weight:900;letter-spacing:1.5px;border:1.5px solid currentColor;padding:2px 5px;border-radius:3px;">AMEX</span>';
      default:
        return '';
    }
  }

  function validate() {
    let ok = true;

    if (!bankSel.value) {
      showError('bankError', bankSel); ok = false;
    }
    if (!psSel.value) {
      showError('psError', psSel); ok = false;
    }
    const digits = numInp.value.replace(/\s/g, '');
    if (digits.length !== 16) {
      showError('numberError', numInp); ok = false;
    }
    const name = nameInp.value.trim();
    if (!name || !/^[A-Z\s]+$/.test(name) || name.length < 3) {
      showError('nameError', nameInp); ok = false;
    }
    if (!monthSel.value) {
      showError('monthError', monthSel); ok = false;
    }
    if (!yearSel.value) {
      showError('yearError', yearSel); ok = false;
    }

    return ok;
  }

  function showError(msgId, el) {
    document.getElementById(msgId).classList.add('visible');
    el.classList.add('error');
  }
  function clearError(msgId, el) {
    document.getElementById(msgId).classList.remove('visible');
    el.classList.remove('error');
  }

  btnSave.addEventListener('click', () => {
    if (!validate()) return;

    const bKey = bankSel.value;
    const psKey = psSel.value;
    const num = numInp.value.replace(/\s/g, '');
    const name = nameInp.value.trim();
    const month = monthSel.value;
    const year = yearSel.value;

    const card = {
      id: Date.now(),
      bank: bKey,
      bankLabel: banks[bKey].label,
      bankColor: banks[bKey].color,
      ps: psKey,
      psLabel: psLabels[psKey],
      number: num,
      name: name,
      month: month,
      year: year,
    };

    cards.unshift(card);
    renderTable();
    resetForm();
    showToast('✓ Карта сохранена!');
  });

  function resetForm() {
    bankSel.value = '';
    psSel.value = '';
    numInp.value = '';
    nameInp.value = '';
    monthSel.value = '';
    yearSel.value = '';
    ['bankError','psError','numberError','nameError','monthError','yearError'].forEach(id => {
      document.getElementById(id).classList.remove('visible');
    });
    [bankSel, psSel, numInp, nameInp, monthSel, yearSel].forEach(el => el.classList.remove('error'));
    updatePreview();
  }

  function renderTable() {
    const count = cards.length;
    tableCount.textContent = count + ' ' + plural(count, 'карта', 'карты', 'карт');
    btnClear.style.display = count > 0 ? 'block' : 'none';

    if (count === 0) {
      emptyState.style.display = 'block';
      cardsTable.style.display = 'none';
      return;
    }

    emptyState.style.display = 'none';
    cardsTable.style.display = 'table';
    cardsBody.innerHTML = '';

    cards.forEach((c, i) => {
      const tr = document.createElement('tr');
      tr.className = i === 0 ? 'row-new' : '';
      tr.dataset.id = c.id;

      const maskedNum = '•••• •••• •••• ' + c.number.slice(12);
      const psBadge = renderPsBadge(c.ps, c.psLabel);

      tr.innerHTML = `
        <td style="color:var(--text-muted); font-size:13px;">${count - i}</td>
        <td>
          <div class="td-bank">
            <span class="bank-dot" style="background:${c.bankColor};"></span>
            <span style="font-weight:500;">${c.bankLabel}</span>
          </div>
        </td>
        <td>${psBadge}</td>
        <td class="td-number"><span>${maskedNum}</span></td>
        <td style="font-weight:500;">${c.name}</td>
        <td class="td-expiry">${c.month}/${c.year}</td>
        <td>
          <button class="btn-delete" onclick="deleteCard(${c.id})" title="Удалить">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        </td>
      `;
      cardsBody.appendChild(tr);
    });
  }

  function renderPsBadge(ps, label) {
    const cls = {
      visa: 'ps-badge-visa',
      mc: 'ps-badge-mc',
      mir: 'ps-badge-mir',
      amex: 'ps-badge-amex',
    }[ps] || '';
    const style = ps === 'visa' ? 'font-style:italic;' : '';
    return `<span class="td-ps ${cls}" style="${style}">${label}</span>`;
  }

  function deleteCard(id) {
    cards = cards.filter(c => c.id !== id);
    renderTable();
    showToast('Карта удалена', false);
  }

  btnClear.addEventListener('click', () => {
    if (confirm('Удалить все сохранённые карты?')) {
      cards = [];
      renderTable();
      showToast('Все карты удалены', false);
    }
  });

  function showToast(msg, success = true) {
    toastMsg.textContent = msg;
    const icon = toast.querySelector('.toast-icon');
    icon.style.background = success ? 'var(--accent)' : '#FF6B6B';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function plural(n, one, few, many) {
    const mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return n + ' ' + one;
    if ([2,3,4].includes(mod10) && ![12,13,14].includes(mod100)) return n + ' ' + few;
    return n + ' ' + many;
  }

  updatePreview();
  renderTable();

  const cardWrapper = document.querySelector('.card-wrapper');
  const bankCardEl = document.getElementById('bankCard');

  cardWrapper.addEventListener('mousemove', (e) => {
    const rect = cardWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotY = ((x - cx) / cx) * 7;
    const rotX = -((y - cy) / cy) * 4;
    bankCardEl.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(1.02)`;
  });

  cardWrapper.addEventListener('mouseleave', () => {
    bankCardEl.style.transform = '';
    bankCardEl.style.transition = 'transform 0.5s cubic-bezier(0.23,1,0.32,1), background 0.5s ease, box-shadow 0.5s ease';
    setTimeout(() => {
      bankCardEl.style.transition = '';
    }, 500);
  });

  cardWrapper.addEventListener('mouseenter', () => {
    bankCardEl.style.transition = 'background 0.5s ease, box-shadow 0.5s ease';
  });