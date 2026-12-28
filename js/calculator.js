/* ==========================================================================
   SeniorAdvisor · Motor de cálculo puro (sin dependencias del DOM)
   ========================================================================== */
window.SeniorAdvisor = window.SeniorAdvisor || {};

window.SeniorAdvisor.Calc = (function (DATA) {
  function clp(n) {
    return '$' + (Math.round(n / 1000) * 1000).toLocaleString('es-CL');
  }

  function parseNum(v) {
    return parseInt(String(v || '').replace(/\D/g, ''), 10) || 0;
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function round1k(n) {
    return Math.round(n / 1000) * 1000;
  }

  function normText(v) {
    return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function getRealResStats(state, loc) {
    var catalog = (typeof window !== 'undefined' && window.SeniorAdvisor && window.SeniorAdvisor.RESIDENCES)
      ? window.SeniorAdvisor.RESIDENCES
      : [];
    if (!catalog.length) return null;

    var inRegion = catalog.filter(function (r) {
      return r.region === state.region && typeof r.price === 'number' && r.price >= 300000 && r.price <= 5000000;
    });
    var selComuna = normText(state.comuna);
    var inComuna = selComuna
      ? inRegion.filter(function (r) { return normText(r.comuna) === selComuna; })
      : [];

    var picked = null;
    var scopeLabel = '';
    if (inComuna.length >= 3) {
      picked = inComuna;
      scopeLabel = loc.comunaLabel;
    } else if (inRegion.length >= 3) {
      picked = inRegion;
      scopeLabel = loc.regionLabel;
    } else {
      return null;
    }

    var prices = picked.map(function (r) { return r.price; }).sort(function (a, b) { return a - b; });
    var min = prices[0];
    var max = prices[prices.length - 1];
    var mid = prices[Math.floor(prices.length / 2)];
    return {
      low: min,
      mid: mid,
      high: max,
      count: prices.length,
      scope: scopeLabel
    };
  }

  function computeCosts(state) {
    var loc = DATA.getLocation(state.region, state.comuna);
    var z = loc.factor;
    var ex = state.extras.reduce(function (acc, k) {
      return acc + (DATA.EXTRAS[k] ? DATA.EXTRAS[k].cost : 0);
    }, 0);

    var hasCustomRes = state.customRes > 0;
    var realRes = !hasCustomRes ? getRealResStats(state, loc) : null;
    var resBase = hasCustomRes
      ? state.customRes
      : DATA.RES_BASE[state.dep] * z * (DATA.ROOM[state.room] || 1);

    var homeBase;
    if (state.hmode === 'horas') {
      homeBase = DATA.HOME_RATE[state.dep] * state.hours * state.days * DATA.WEEKS_PER_MONTH * z;
    } else if (state.hmode === 'noche') {
      homeBase = DATA.HOME_RATE[state.dep] * 0.85 * 12 * state.days * DATA.WEEKS_PER_MONTH * z;
    } else {
      homeBase = DATA.LIVEIN[state.dep] * z;
    }

    function pack(base, exact) {
      if (exact) {
        return { low: base + ex, mid: base + ex, high: base + ex, isExact: true };
      }
      return { low: base * 0.85 + ex, mid: base + ex, high: base * 1.2 + ex, isExact: false };
    }

    var resPack = realRes
      ? {
          low: realRes.low + ex,
          mid: realRes.mid + ex,
          high: realRes.high + ex,
          isExact: false,
          isReal: true,
          realCount: realRes.count,
          realScope: realRes.scope
        }
      : pack(resBase, hasCustomRes);

    return {
      res: resPack,
      home: pack(homeBase, false),
      extrasCost: ex
    };
  }

  function computeFunding(planMid, state, members) {
    var income = state.pension + state.otros + state.arriendo + (state.pgu ? state.pguAmt : 0);
    var gap = Math.max(0, planMid - income);
    var famSum = members.reduce(function (acc, m) {
      return acc + (m.amt || 0);
    }, 0);
    var remaining = gap - famSum;
    var months = remaining > 0 && state.ahorro > 0 ? state.ahorro / remaining : 0;

    return {
      income: income,
      gap: gap,
      famSum: famSum,
      remaining: remaining,
      annualGap: gap * 12,
      months: months
    };
  }

  function homeLabel(state) {
    if (state.hmode === 'horas') {
      return 'Cuidado en casa · ' + state.hours + ' h/día, ' + state.days + ' días';
    }
    if (state.hmode === 'noche') {
      return 'Cuidado en casa · turno noche, ' + state.days + ' noches';
    }
    return 'Cuidado en casa · cama adentro';
  }

  function buildSummary(state, costs, funding, planName, planMid) {
    var loc = DATA.getLocation(state.region, state.comuna);
    var lines = [
      'Cotización SeniorAdvisor (referencial)',
      DATA.DEP_LABEL[state.dep] + ' · ' + loc.display,
      state.mode !== 'casa'
        ? (costs.res.isExact
            ? 'Residencia (valor ingresado): ' + clp(costs.res.mid) + ' / mes'
            : 'Residencia: ' + clp(costs.res.low) + ' a ' + clp(costs.res.high) + ' / mes')
        : null,
      state.mode !== 'res'
        ? homeLabel(state) + ': ' + clp(costs.home.low) + ' a ' + clp(costs.home.high) + ' / mes'
        : null,
      'Escenario planificado (' + planName + '): ' + clp(planMid) + ' / mes',
      state.budget > 0 ? 'Presupuesto disponible: ' + clp(state.budget) + ' / mes' : null,
      'Ingresos de la persona mayor: ' + clp(funding.income) + ' / mes',
      'Por cubrir con la red de apoyo: ' + clp(funding.gap) + ' / mes'
    ].filter(Boolean);

    return lines.join('\n');
  }

  return {
    clp: clp,
    parseNum: parseNum,
    clamp: clamp,
    round1k: round1k,
    computeCosts: computeCosts,
    computeFunding: computeFunding,
    homeLabel: homeLabel,
    buildSummary: buildSummary
  };
})(window.SeniorAdvisor.DATA);
