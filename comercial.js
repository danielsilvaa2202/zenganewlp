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


/* Zenga na prática: um único player, carregado somente ao solicitar o vídeo. */
(() => {
    'use strict';
    const showcase = document.getElementById('zcModuleShowcase');
    if (!showcase) return;
    const tabs = Array.from(showcase.querySelectorAll('[data-module]'));
    const infos = Array.from(showcase.querySelectorAll('[data-module-info]'));
    const stage = showcase.querySelector('#zcModuleStage');
    const cover = showcase.querySelector('#zcModuleCover');
    const coverTitle = showcase.querySelector('#zcModuleCoverTitle');
    const play = showcase.querySelector('#zcModulePlay');
    const youtube = showcase.querySelector('#zcModuleYoutube');
    if (!tabs.length || !stage || !cover || !coverTitle || !play || !youtube) return;

    let active = null;
    let player = null;
    const track = (event, module) => {
        // Eventos de interação, não conversões. Configure as tags no GTM, se desejado.
        if (Array.isArray(window.dataLayer)) {
            window.dataLayer.push({ event, zenga_module: module.key, video_id: module.videoId });
        }
    };
    const select = (tab, report = true) => {
        const key = tab.dataset.module;
        const info = infos.find(item => item.dataset.moduleInfo === key);
        if (!info || !/^[\w-]{11}$/.test(info.dataset.videoId || '')) return;
        const title = info.querySelector('h3');
        if (!title || (active && active.key === key)) return;
        // Remover o iframe interrompe o vídeo anterior antes de trocar de módulo.
        if (player) { player.remove(); player = null; }
        active = { key, videoId: info.dataset.videoId, name: title.textContent.trim() };
        tabs.forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
        infos.forEach(item => { item.hidden = item !== info; });
        coverTitle.textContent = active.name;
        const watchUrl = `https://www.youtube.com/watch?v=${active.videoId}`;
        play.href = watchUrl;
        play.setAttribute('aria-label', `Assistir à demonstração de ${active.name}`);
        youtube.href = watchUrl;
        cover.hidden = false;
        if (report) track('zenga_module_select', active);
    };

    tabs.forEach(tab => tab.addEventListener('click', () => select(tab)));
    play.addEventListener('click', event => {
        // Mantém a opção de abrir o link em outra aba com Ctrl/Cmd+clique.
        if (!active || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (player) return;
        const frame = document.createElement('iframe');
        frame.title = `Zenga na prática | ${active.name}`;
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        // Autoplay somente após o clique explícito em assistir; seleção não reproduz.
        frame.src = `https://www.youtube-nocookie.com/embed/${active.videoId}?autoplay=1&rel=0&playsinline=1`;
        player = frame;
        stage.appendChild(frame);
        cover.hidden = true;
        frame.focus({ preventScroll: true });
        track('zenga_module_video_click', active);
    });
    select(tabs.find(tab => tab.getAttribute('aria-pressed') === 'true') || tabs[0], false);
})();
