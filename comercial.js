/* Simulador local: sem requisições, armazenamento ou envio de dados. */
(() => {
    'use strict';
    const simulator = document.getElementById('zengaProductivity');
    if (!simulator) return;
    const get = id => simulator.querySelector(`#${id}`);
    const fields = ['zcCompanies', 'zcMinutes', 'zcReduction', 'zcCost'].map(get);
    if (fields.some(field => !field)) return;
    const [companies, minutes, reduction, cost] = fields;
    const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
    const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const bounded = (field, fallback = 0) => {
        const value = field.valueAsNumber;
        if (!Number.isFinite(value)) return fallback;
        return Math.max(Number(field.min), Math.min(Number(field.max), value));
    };
    const text = (id, value) => { const el = get(id); if (el) el.textContent = value; };
    const update = () => {
        const count = bounded(companies, 150);
        const duration = bounded(minutes, 20);
        const percent = bounded(reduction, 70);
        const hourly = bounded(cost);
        const before = count * duration / 60;
        const saved = before * percent / 100;
        const after = before - saved;
        text('zcCompaniesValue', `${number.format(count)} empresas`);
        text('zcMinutesValue', `${number.format(duration)} min`);
        text('zcReductionValue', `${number.format(percent)}%`);
        text('zcHoursMonth', `${number.format(saved)} h`);
        text('zcValueMonth', money.format(saved * hourly));
        text('zcHoursYear', `${number.format(saved * 12)} h`);
        text('zcValueYear', money.format(saved * hourly * 12));
        text('zcBefore', `${number.format(before)} h/mês`);
        text('zcAfter', `${number.format(after)} h/mês`);
        get('zcAfterBar').style.width = `${100 - percent}%`;
    };
    fields.forEach(field => field.addEventListener('input', update));
    cost.addEventListener('change', () => { cost.value = bounded(cost); update(); });
    update();
})();


/* Indicadores da faixa de credibilidade: anima uma vez ao entrar na tela. */
(() => {
    'use strict';
    const section = document.getElementById('credibilidade');
    if (!section || !('IntersectionObserver' in window) ||
        !('requestAnimationFrame' in window)) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;
    const counters = Array.from(section.querySelectorAll('[data-zc-count]'))
        .map(el => ({ el, target: Number(el.dataset.zcCount) }))
        .filter(item => Number.isSafeInteger(item.target) && item.target > 0);
    if (!counters.length) return;
    const duration = 1500;
    const formatter = new Intl.NumberFormat('pt-BR');
    const format = value => `+${formatter.format(value)}`;
    let started = false;
    const observer = new IntersectionObserver(entries => {
        if (started || !entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.25)) return;
        started = true;
        observer.disconnect();
        if (reducedMotion.matches) return;
        let start;
        const animate = now => {
            if (start === undefined) start = now;
            const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
            const eased = 1 - Math.pow(1 - progress, 3);
            counters.forEach(({ el, target }) => {
                el.textContent = format(progress === 1 ? target : Math.round(target * eased));
            });
            if (progress < 1) window.requestAnimationFrame(animate);
        };
        window.requestAnimationFrame(animate);
    }, { threshold: 0.25 });
    observer.observe(section);
})();
