/* ==========================================================================
   SeniorAdvisor · Controlador de UI y eventos
   ========================================================================== */
(function (DATA, Calc) {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var radio = function (name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  };

  var stateUI = {
    currentStep: 1,
    showAllRecs: false,
    members: [{ name: '', amt: 0 }, { name: '', amt: 0 }],
    lastGap: 0,
    lastSummary: ''
  };

  function buildRegions() {
    var html = '';
    DATA.REGIONS.forEach(function (r) {
      html += '<option value="' + r.id + '"' + (r.id === 'rm' ? ' selected' : '') + '>' + r.label + '</option>';
    });
    $('region').innerHTML = html;
    buildComunas('rm');
  }

  function buildComunas(regionId) {
    var region = DATA.REGIONS.find(function (r) { return r.id === regionId; }) || DATA.REGIONS[0];
    var html = '<option value="">Todas las comunas</option>';
    region.comunas.forEach(function (name) {
      html += '<option value="' + name + '">' + name + '</option>';
    });
    $('comuna').innerHTML = html;
  }

  function buildExtras() {
    var container = $('extras');
    if (!container) return;
    var html = '';
    Object.keys(DATA.EXTRAS).forEach(function (k) {
      var item = DATA.EXTRAS[k];
      html += '<label><input type="checkbox" class="extra" id="ex-' + k + '" value="' + k + '">'
        + '<span>' + item.label + '<small>' + item.note + '</small></span></label>';
    });
    container.innerHTML = html;
  }

  function buildAssumptions() {
    var html = '';
    [0, 1, 2].forEach(function (d) {
      html += '<tr>'
        + '<td>' + DATA.DEP_LABEL[d] + '</td>'
        + '<td>' + Calc.clp(DATA.RES_BASE[d]) + '</td>'
        + '<td>' + Calc.clp(DATA.HOME_RATE[d]) + '</td>'
        + '<td>' + Calc.clp(DATA.LIVEIN[d]) + '</td>'
        + '</tr>';
    });
    $('assume').innerHTML = html;
  }

  function buildFaqs() {
    var html = '';
    DATA.FAQS.forEach(function (item, idx) {
      html += '<details class="faq-item"' + (idx === 0 ? ' open' : '') + '>'
        + '<summary>' + item.q + '</summary>'
        + '<p>' + item.a + '</p>'
        + '</details>';
    });
    $('faq-list').innerHTML = html;
  }

  function buildMembers() {
    var html = '';
    stateUI.members.forEach(function (m, i) {
      var safeName = String(m.name || '').replace(/"/g, '&quot;');
      var amtStr = m.amt ? m.amt.toLocaleString('es-CL') : '0';
      html += '<div class="member">'
        + '<input type="text" class="m-name" data-i="' + i + '" id="mn-' + i + '" placeholder="Persona ' + (i + 1) + '" aria-label="Nombre de la persona ' + (i + 1) + '" value="' + safeName + '">'
        + '<div class="money"><input type="text" class="m-amt" data-i="' + i + '" id="ma-' + i + '" inputmode="numeric" aria-label="Aporte mensual de la persona ' + (i + 1) + '" value="' + amtStr + '"></div>'
        + '<button type="button" class="btn btn-ghost x" data-del="' + i + '" aria-label="Quitar a la persona ' + (i + 1) + '">✕</button>'
        + '</div>';
    });
    $('members').innerHTML = html;
  }

  function readState() {
    var customResEl = $('customRes');
    var hoursEl = $('hours');
    var daysEl = $('days');
    return {
      mode: radio('mode') || 'res',
      dep: +radio('dep'),
      region: $('region').value || 'rm',
      comuna: $('comuna').value || '',
      budget: Calc.parseNum($('budget').value),
      room: radio('room') || 'compartida',
      customRes: customResEl ? Calc.parseNum(customResEl.value) : 0,
      hmode: radio('hmode') || 'horas',
      plan: radio('plan') || 'res',
      hours: hoursEl ? Calc.clamp(Calc.parseNum(hoursEl.value) || 1, 1, 24) : 6,
      days: daysEl ? Calc.clamp(Calc.parseNum(daysEl.value) || 1, 1, 7) : 5,
      extras: [].slice.call(document.querySelectorAll('.extra:checked')).map(function (el) { return el.value; }),
      pension: Calc.parseNum($('pension').value),
      otros: Calc.parseNum($('otros').value),
      arriendo: Calc.parseNum($('arriendo').value),
      pgu: $('pgu').checked,
      pguAmt: Calc.parseNum($('pguAmt').value),
      ahorro: Calc.parseNum($('ahorro').value)
    };
  }

  var TOTAL_STEPS = 5;

  function renderTrail() {
    var trail = $('completed-trail');
    if (!trail) return;
    if (stateUI.currentStep <= 1) {
      trail.hidden = true;
      trail.innerHTML = '';
      return;
    }
    var s = readState();
    var loc = DATA.getLocation(s.region, s.comuna);
    var items = [];
    if (stateUI.currentStep > 1) {
      items.push(s.mode === 'res' ? 'Residencias' : 'Cuidado a Domicilio');
    }
    if (stateUI.currentStep > 2) {
      items.push(DATA.DEP_LABEL[s.dep]);
    }
    if (stateUI.currentStep > 3) {
      items.push(loc.comunaLabel !== 'Todas las comunas' ? loc.comunaLabel : loc.regionLabel);
    }
    if (stateUI.currentStep > 4) {
      items.push(s.budget > 0 ? ('Hasta ' + Calc.clp(s.budget)) : 'Sin tope');
    }
    trail.hidden = false;
    trail.innerHTML = items.map(function (label) {
      return '<li class="mini-step is-done"><span class="step-dot">✓</span><span>' + label + '</span></li>';
    }).join('');
  }

  function updateStepVisibility(direction) {
    var panels = document.querySelectorAll('[data-step-panel]');

    panels.forEach(function (p) {
      var step = +p.getAttribute('data-step-panel');
      var isActive = step === stateUI.currentStep;
      p.hidden = !isActive;
      p.classList.toggle('is-back', isActive && direction === 'back');
    });

    renderTrail();

    var counter = $('step-counter');
    if (counter) counter.textContent = 'Paso ' + stateUI.currentStep + ' de ' + TOTAL_STEPS;

    var fill = $('wizard-progress-fill');
    if (fill) fill.style.width = Math.round((stateUI.currentStep / TOTAL_STEPS) * 100) + '%';
  }

  function setStep(step) {
    var next = Calc.clamp(step, 1, TOTAL_STEPS);
    var direction = next < stateUI.currentStep ? 'back' : 'next';
    stateUI.currentStep = next;
    updateStepVisibility(direction);
    render();
    var card = document.querySelector('.card-estimate');
    if (card) {
      var rect = card.getBoundingClientRect();
      if (rect.top < 0) {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function render() {
    var s = readState();
    var c = Calc.computeCosts(s);

    if ($('c-res')) $('c-res').hidden = (s.mode === 'casa');
    if ($('c-home')) $('c-home').hidden = (s.mode === 'res');
    if ($('w-plan')) $('w-plan').hidden = (s.mode !== 'comparar');
    if ($('w-hours')) $('w-hours').hidden = (s.hmode !== 'horas');
    if ($('w-days')) $('w-days').hidden = (s.hmode === 'adentro');
    if ($('r-tip')) $('r-tip').hidden = (s.mode === 'res');

    var planKey = s.mode === 'res' ? 'res' : (s.mode === 'casa' ? 'casa' : s.plan);
    var plan = planKey === 'res' ? c.res : c.home;
    var planName = planKey === 'res'
      ? (c.res.isExact ? 'Residencia (valor ingresado)' : 'Residencia (' + s.room + ')')
      : Calc.homeLabel(s);

    var funding = Calc.computeFunding(plan.mid, s, stateUI.members);
    stateUI.lastGap = funding.gap;

    // Tarjeta principal de resultados
    var opts = [];
    if (s.mode !== 'casa') {
      opts.push({
        key: 'res',
        name: c.res.isExact ? 'Residencia · valor ingresado' : 'Residencia · habitación ' + s.room,
        v: c.res
      });
    }
    if (s.mode !== 'res') {
      opts.push({ key: 'casa', name: Calc.homeLabel(s), v: c.home });
    }

    var maxHigh = Math.max.apply(null, opts.map(function (o) { return o.v.high; }));

    var loc = DATA.getLocation(s.region, s.comuna);

    if (s.mode === 'comparar') {
      var cheaper = c.res.mid <= c.home.mid ? 'Residencia' : 'Cuidado en casa';
      var diff = Math.abs(c.res.mid - c.home.mid);
      $('r-eyebrow').textContent = 'Comparación mensual · ' + DATA.DEP_LABEL[s.dep];
      $('r-range').textContent = loc.display;
      $('r-diff').hidden = false;
      $('r-diff').textContent = cheaper + ' es ' + Calc.clp(diff) + ' más económica al mes en este escenario.';
    } else {
      $('r-eyebrow').textContent = 'Costo mensual estimado · ' + DATA.DEP_LABEL[s.dep];
      $('r-range').textContent = loc.display;
      $('r-diff').hidden = true;
    }

    var optsHtml = '';
    opts.forEach(function (o) {
      var netLow = Math.max(0, o.v.low - funding.income);
      var netHigh = Math.max(0, o.v.high - funding.income);
      var mainPrice = o.v.isExact
        ? Calc.clp(o.v.mid)
        : Calc.clp(o.v.low) + ' – ' + Calc.clp(o.v.high);
      var netPrice = o.v.isExact
        ? Calc.clp(Math.max(0, o.v.mid - funding.income))
        : Calc.clp(netLow) + ' – ' + Calc.clp(netHigh);
      var desc = o.key === 'res'
        ? (o.v.isExact
            ? 'Valor ingresado para residencia en ' + loc.display + '.'
            : (o.v.isReal
                ? 'Rango real de ' + o.v.realCount + ' residencias con precio publicado en ' + o.v.realScope + '. La mitad parte en ' + Calc.clp(o.v.mid) + ' o menos.'
                : 'Habitación ' + s.room + ' · ' + DATA.DEP_LABEL[s.dep].toLowerCase() + ' en ' + loc.display + '.'))
        : 'Estimación de cuidadora en ' + loc.display + ' (' + Calc.homeLabel(s).replace('Cuidado en casa · ', '') + ').';

      optsHtml += '<article class="opt-card-clean' + (o.key === planKey ? ' is-selected' : '') + '">'
        + '<div>'
        + '<div class="opt-title">' + (o.key === 'res' ? 'Residencias' : 'Cuidado a Domicilio') + '</div>'
        + '<div class="opt-kicker">' + (o.v.isExact ? 'Precio mensual ingresado' : (o.v.isReal ? '* Precios reales publicados en senioradvisor.cl *' : '* Precio mensual referencial *')) + '</div>'
        + '<div class="opt-big-range">' + mainPrice + '</div>'
        + '<p class="opt-desc">' + desc + '</p>'
        + '</div>'
        + '<div class="opt-divider">'
        + '<div class="opt-net-label">Menos lo que recibe la persona mayor al mes (' + Calc.clp(funding.income) + '), quedaría por cubrir:</div>'
        + '<div class="opt-net-val">' + netPrice + '</div>'
        + '<div class="opt-ref">* Valores referenciales. No es una cotización formal *</div>'
        + '<div class="opt-links">'
        + '<button type="button" data-open-assumptions>Ver de dónde sale este número →</button>'
        + '</div>'
        + '</div>'
        + '</article>';
    });
    $('r-opts').innerHTML = optsHtml;

    // Recomendaciones según presupuesto y ubicación (Paso 4 -> Paso 6)
    document.querySelectorAll('.budget-chip').forEach(function (chip) {
      chip.classList.toggle('is-active', s.budget > 0 && +chip.dataset.budget === s.budget);
    });

    var budgetBox = $('r-budget-box');
    var waHref = 'https://wa.me/' + DATA.WHATSAPP_NUMBER + '?text='
      + encodeURIComponent('Hola, hice una cotización en SeniorAdvisor y quisiera recomendaciones.\n\n' + Calc.buildSummary(s, c, funding, planName, plan.mid));

    var catalog = window.SeniorAdvisor.RESIDENCES || [];

    function normText(v) {
      return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    }

    function pickResidences() {
      if (s.mode !== 'res' || !catalog.length) return { items: [], totalInRegion: 0, totalInComuna: 0, totalPool: 0 };
      var target = s.budget > 0 ? s.budget : plan.mid;
      var inRegion = catalog.filter(function (r) { return r.region === s.region; });
      if (!inRegion.length) return { items: [], totalInRegion: 0, totalInComuna: 0, totalPool: 0 };
      var selComuna = normText(s.comuna);
      var totalInComuna = selComuna
        ? inRegion.filter(function (r) { return normText(r.comuna) === selComuna; }).length
        : inRegion.length;

      var scored = inRegion.map(function (r) {
        var sameComuna = selComuna && normText(r.comuna) === selComuna;
        var hasPrice = typeof r.price === 'number' && r.price > 0;
        var realisticPrice = hasPrice && r.price >= 300000 && r.price <= 5000000;
        var withinBudget = realisticPrice && (s.budget > 0 ? r.price <= s.budget : Math.abs(r.price - target) <= 350000);
        var diff = realisticPrice ? Math.abs(r.price - target) : 900000;
        var score = (sameComuna ? 2000000 : 0)
          + (realisticPrice ? 1000000 : 0)
          + (withinBudget ? 600000 : 0)
          - diff
          + (r.reviews * 1500);
        return { r: r, sameComuna: sameComuna, hasPrice: hasPrice, withinBudget: withinBudget, score: score };
      });
      scored.sort(function (a, b) { return b.score - a.score; });

      var pool = selComuna && totalInComuna > 0
        ? scored.filter(function (x) { return x.sameComuna; })
        : scored;
      var limit = stateUI.showAllRecs ? pool.length : 6;
      return {
        items: (stateUI.showAllRecs ? pool : scored).slice(0, limit),
        totalInRegion: inRegion.length,
        totalInComuna: totalInComuna,
        totalPool: pool.length
      };
    }

    var matchResult = pickResidences();
    var matches = matchResult.items;

    if (s.budget > 0 || matches.length > 0) {
      var fits = s.budget <= 0 || s.budget >= plan.low;
      var coversMid = s.budget <= 0 || s.budget >= plan.mid;
      var badgeClass = coversMid ? 'ok' : 'warn';
      var badgeText = s.budget <= 0
        ? (matchResult.totalInRegion > 0 ? matchResult.totalInRegion + ' en tu región' : 'Publicadas en SeniorAdvisor')
        : (coversMid ? 'Dentro de tu presupuesto' : (fits ? 'Cerca del rango estimado' : 'Bajo el rango estimado'));
      var countTxt = matchResult.totalInRegion > 0
        ? (s.comuna
            ? 'Encontramos <b>' + matchResult.totalInComuna + '</b> en ' + loc.comunaLabel + ' y <b>' + matchResult.totalInRegion + '</b> en ' + loc.regionLabel + '.'
            : 'Encontramos <b>' + matchResult.totalInRegion + '</b> residencias publicadas en ' + loc.regionLabel + '.')
        : '';
      var introMsg = s.budget > 0
        ? (coversMid
            ? 'Tu presupuesto de <b>' + Calc.clp(s.budget) + '</b> cubre el valor estimado en <b>' + loc.display + '</b>. ' + countTxt
            : 'Tu presupuesto es de <b>' + Calc.clp(s.budget) + '</b> (diferencia de <b>' + Calc.clp(Math.max(0, plan.mid - s.budget)) + '</b> respecto al estimado medio). ' + countTxt)
        : countTxt;

      var cardsHtml = '';
      if (matches.length > 0) {
        cardsHtml = '<div class="sa-rec-grid">' + matches.map(function (m) {
          var r = m.r;
          var tag = m.sameComuna ? 'En tu comuna' : (m.withinBudget && s.budget > 0 ? 'Dentro del tope' : 'En tu región');
          var tagCls = m.sameComuna || (m.withinBudget && s.budget > 0) ? ' is-exact' : '';
          var ratingTxt = r.reviews > 0 ? (' · ★ ' + r.rating.toFixed(1) + ' (' + r.reviews + ')') : '';
          var priceTxt = m.hasPrice ? ('Desde ' + Calc.clp(r.price) + ' / mes') : 'Consultar precio';
          var imgHtml = r.img
            ? '<div class="sa-rec-thumb-wrap"><img class="sa-rec-thumb" src="' + r.img + '" alt="' + String(r.name).replace(/"/g, '&quot;') + '" loading="lazy" onerror="this.parentElement.remove()"></div>'
            : '';
          return '<a class="sa-rec-card" href="' + r.url + '" target="_blank" rel="noopener">'
            + imgHtml
            + '<div class="sa-rec-body">'
            + '<div>'
            + '<div class="sa-rec-top"><span class="sa-rec-name">' + r.name + '</span><span class="sa-rec-tag' + tagCls + '">' + tag + '</span></div>'
            + '<div class="sa-rec-meta">' + r.comuna + ratingTxt + '</div>'
            + '</div>'
            + '<div class="sa-rec-price">' + priceTxt + '</div>'
            + '</div>'
            + '</a>';
        }).join('') + '</div>'
        + '<p class="sa-rec-note">* Catálogo de ' + catalog.length + ' residencias publicadas en senioradvisor.cl (valores referenciales sujetos a evaluación).</p>';
      } else if (s.mode === 'res') {
        cardsHtml = '<ul class="rec-list">'
          + '<li class="rec-item">No hay residencias listadas en <b>' + loc.display + '</b> en el catálogo actual. Puedes explorar todas en senioradvisor.cl o pedir orientación por WhatsApp.</li>'
          + '</ul>';
      } else {
        cardsHtml = '<ul class="rec-list">'
          + '<li class="rec-item">' + (coversMid
              ? '<b>Cuidado en casa en ' + loc.display + ':</b> tu presupuesto cubre la modalidad elegida.'
              : '<b>Ajusta horas o días:</b> reducir la cobertura semanal permite acercar el costo a ' + Calc.clp(s.budget) + ' al mes.')
          + '</li>'
          + '</ul>';
      }

      budgetBox.hidden = false;
      var toggleMoreBtn = '';
      if (s.mode === 'res' && matchResult.totalPool > 6) {
        var placeLabel = (s.comuna && matchResult.totalInComuna > 0) ? loc.comunaLabel : loc.regionLabel;
        toggleMoreBtn = '<button type="button" class="btn btn-sm btn-ghost" data-toggle-all-recs>'
          + (stateUI.showAllRecs ? 'Ver menos opciones' : 'Ver las ' + matchResult.totalPool + ' en ' + placeLabel)
          + '</button>';
      }
      budgetBox.innerHTML = ''
        + '<div class="budget-box-head">'
        + '<h4>' + (s.mode === 'res' ? 'Residencias recomendadas en ' : 'Recomendaciones en ') + (loc.comunaLabel !== 'Todas las comunas' ? loc.comunaLabel : loc.regionLabel) + '</h4>'
        + '<span class="budget-badge ' + badgeClass + '">' + badgeText + '</span>'
        + '</div>'
        + '<p class="hint" style="margin:0;color:var(--fg-secondary)">' + introMsg + '</p>'
        + cardsHtml
        + '<div class="rec-cta no-print">'
        + toggleMoreBtn
        + '<a class="btn btn-sm btn-primary" href="' + waHref + '" target="_blank" rel="noopener">Recibir más opciones por WhatsApp →</a>'
        + '<a class="btn btn-sm btn-ghost" href="https://www.senioradvisor.cl/search?service_type=residencias" target="_blank" rel="noopener">Ver todas en senioradvisor.cl</a>'
        + '</div>';
    } else {
      budgetBox.hidden = true;
      budgetBox.innerHTML = '';
    }

    var hasResult = stateUI.currentStep >= TOTAL_STEPS;

    // Desglose de financiamiento
    var fundHtml = ''
      + '<div class="kv-featured">'
      + '<span class="kv-featured-label">* Costo mensual (' + (planKey === 'res' ? 'residencia' : 'cuidado a domicilio') + ') *</span>'
      + '<b class="kv-featured-val">' + (hasResult ? Calc.clp(plan.mid) : '—') + '</b>'
      + '</div>'
      + '<div class="kv"><span>Ingresos de la persona mayor</span><b>− ' + Calc.clp(funding.income) + '</b></div>'
      + '<div class="kv"><span>Queda por cubrir</span><b>' + (hasResult ? Calc.clp(funding.gap) : '—') + '</b></div>'
      + '<div class="kv"><span>Aportes de la red de apoyo</span><b>− ' + Calc.clp(funding.famSum) + '</b></div>'
      + '<div class="kv"><span>' + (hasResult ? (funding.remaining > 0 ? 'Falta cada mes' : 'Cubierto, sobran') : 'Saldo mensual') + '</span><b>' + (hasResult ? Calc.clp(Math.abs(funding.remaining)) : '—') + '</b></div>'
      + '<div class="kv"><span>Total anual por cubrir</span><b>' + (hasResult ? Calc.clp(funding.annualGap) : '—') + '</b></div>';
    $('r-fund').innerHTML = fundHtml;

    var st = $('r-status');
    var runwayWrap = $('r-runway-wrap');
    if (!hasResult) {
      st.textContent = 'Completa los pasos de arriba para calcular el costo mensual y ver cuánto falta por cubrir.';
      st.className = 'status info';
      runwayWrap.hidden = true;
    } else if (funding.gap === 0) {
      st.textContent = 'Los ingresos de la persona mayor cubren el costo estimado.';
      st.className = 'status ok';
      runwayWrap.hidden = true;
    } else if (funding.remaining <= 0) {
      st.textContent = 'Los aportes de la red de apoyo cubren lo que falta cada mes.';
      st.className = 'status ok';
      runwayWrap.hidden = true;
    } else if (s.ahorro > 0) {
      var monthsTxt = funding.months < 1
        ? 'menos de 1 mes'
        : (Math.floor(funding.months * 10) / 10).toLocaleString('es-CL') + ' meses';
      st.textContent = 'Faltan ' + Calc.clp(funding.remaining) + ' al mes. El ahorro cubre la diferencia temporalmente.';
      st.className = 'status alert';
      runwayWrap.hidden = false;
      $('r-runway-label').textContent = monthsTxt;
      $('r-runway-fill').style.width = Math.min(100, Math.round((funding.months / 24) * 100)) + '%';
    } else {
      st.textContent = 'Faltan ' + Calc.clp(funding.remaining) + ' al mes. Agrega aportes o ahorro para ver el alcance.';
      st.className = 'status alert';
      runwayWrap.hidden = true;
    }

    // Resumen y WhatsApp
    stateUI.lastSummary = Calc.buildSummary(s, c, funding, planName, plan.mid);
    $('wa').href = waHref;
    if ($('wa-header')) $('wa-header').href = waHref;
  }

  function bindEvents() {
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (t.matches && t.matches('.money input')) {
        var digits = t.value.replace(/\D/g, '');
        if (digits === '') {
          t.value = '';
        } else {
          var formatted = parseInt(digits, 10).toLocaleString('es-CL');
          if (t.value !== formatted) {
            t.value = formatted;
          }
        }
      }
      if (t.classList.contains('m-name')) {
        stateUI.members[+t.dataset.i].name = t.value;
      } else if (t.classList.contains('m-amt')) {
        stateUI.members[+t.dataset.i].amt = Calc.parseNum(t.value);
      }
      render();
    });

    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'region') {
        stateUI.showAllRecs = false;
        buildComunas(e.target.value);
      } else if (e.target && e.target.id === 'comuna') {
        stateUI.showAllRecs = false;
      }
      render();
    });

    document.addEventListener('focusout', function (e) {
      var t = e.target;
      if (t.matches && t.matches('.money input')) {
        if ((t.id === 'customRes' || t.id === 'budget') && t.value.trim() === '') return;
        var n = Calc.parseNum(t.value);
        t.value = n.toLocaleString('es-CL');
      }
    });

    document.querySelectorAll('.budget-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var val = +chip.dataset.budget;
        $('budget').value = val.toLocaleString('es-CL');
        render();
      });
    });

    document.querySelectorAll('[data-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setStep(+btn.getAttribute('data-next'));
      });
    });

    document.querySelectorAll('[data-prev]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setStep(+btn.getAttribute('data-prev'));
      });
    });

    $('addMember').addEventListener('click', function () {
      stateUI.members.push({ name: '', amt: 0 });
      buildMembers();
      render();
      var el = $('mn-' + (stateUI.members.length - 1));
      if (el) el.focus();
    });

    $('members').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-del]');
      if (!btn) return;
      var idx = +btn.dataset.del;
      if (stateUI.members.length <= 1) {
        stateUI.members[0] = { name: '', amt: 0 };
      } else {
        stateUI.members.splice(idx, 1);
      }
      buildMembers();
      render();
    });

    $('splitEq').addEventListener('click', function () {
      render();
      var share = stateUI.members.length ? Calc.round1k((stateUI.lastGap || 0) / stateUI.members.length) : 0;
      stateUI.members.forEach(function (m) { m.amt = share; });
      buildMembers();
      render();
    });

    $('copy').addEventListener('click', function () {
      var done = function (ok) {
        $('copyMsg').textContent = ok
          ? 'Resumen copiado al portapapeles.'
          : 'No se pudo copiar automáticamente.';
      };
      try {
        navigator.clipboard.writeText(stateUI.lastSummary).then(function () { done(true); }, function () { done(false); });
      } catch (err) {
        done(false);
      }
    });

    document.addEventListener('click', function (e) {
      if (e.target && e.target.hasAttribute('data-open-assumptions')) {
        var det = $('assume-details');
        if (det) {
          det.open = true;
          det.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (e.target && e.target.hasAttribute('data-toggle-all-recs')) {
        stateUI.showAllRecs = !stateUI.showAllRecs;
        render();
      }
    });

    $('printPdf').addEventListener('click', function () {
      window.print();
    });

    $('resetAll').addEventListener('click', function () {
      document.querySelector('input[name="mode"][value="res"]').checked = true;
      document.querySelector('input[name="dep"][value="1"]').checked = true;
      $('region').value = 'rm';
      buildComunas('rm');
      $('budget').value = '';
      document.querySelectorAll('.extra').forEach(function (el) { el.checked = false; });
      $('pension').value = '0';
      $('otros').value = '0';
      $('arriendo').value = '0';
      $('pgu').checked = true;
      $('pguAmt').value = DATA.DEFAULT_PGU.toLocaleString('es-CL');
      $('ahorro').value = '0';
      stateUI.members = [{ name: '', amt: 0 }, { name: '', amt: 0 }];
      buildMembers();
      setStep(1);
      render();
    });
  }

  buildRegions();
  buildExtras();
  buildAssumptions();
  buildFaqs();
  buildMembers();
  updateStepVisibility();
  bindEvents();
  render();
})(window.SeniorAdvisor.DATA, window.SeniorAdvisor.Calc);
