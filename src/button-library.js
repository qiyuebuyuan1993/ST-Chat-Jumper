import { T as __xT } from "./textTable.js?v=4.4.2";
import { drawArtwork, readArtwork, rememberArtwork } from "./button-icons.js?v=4.4.2";
import { EXT_SETTINGS_KEY, ICONS, MAX_TOOLBARS } from "./constants.js?v=4.4.2";
import { discover, floorControl, pickTarget, pressControl, resolveButton } from "./button-discovery.js?v=4.4.2";
const messages = [
    { id: 'ext-tuiqiao-lens', label: __xT("MlpnA54cH5kSrr44jcykBLGu"), icon: 'eye' },
    { id: 'ext-baibai-tag', label: __xT("Wf8KXYuuDqQy__6t7MeKejtrBxT"), icon: 'picture' },
];
const icons = { layers: __xT("gQgkKw"), eye: __xT("-79y8D"), picture: __xT("gQgrua"), palette: __xT("V9gEtyvd"), nib: __xT("_sFxKw"), note: __xT("_sDcYD"), folder: __xT("jqpsl5pc"), pin: __xT("gQLAIw"), radial: __xT("P4pw8a") };
const same = (a, b) => a.scope === b.scope && a.key === b.key;
const make = (parent, tag, text, cls) => {
    const el = document.createElement(tag);
    if (text)
        el.textContent = text;
    if (cls)
        el.className = cls;
    parent.append(el);
    return el;
};
function button(parent, name, click) {
    const el = make(parent, 'button', name);
    el.type = 'button';
    el.addEventListener('click', click);
    return el;
}
function select(parent, label, choices) {
    const el = make(parent, 'select');
    el.setAttribute('aria-label', label);
    for (const [value, text] of choices)
        make(el, 'option', text).value = value;
    return el;
}
function pick(dialog, done) {
    const shield = make(document.body, 'div');
    shield.id = 'stcj-pick-shield';
    shield.setAttribute('role', 'dialog');
    const cancel = make(shield, 'button', __xT("9WSihoDE3_DJqVgemQaF3rJQbYBNNcKriB-Lwa"));
    cancel.type = 'button';
    const controller = new AbortController();
    const opts = { capture: true, signal: controller.signal, passive: false };
    const timer = setTimeout(() => finish(null), 30000);
    function finish(item, dispose = false) {
        if (controller.signal.aborted)
            return;
        controller.abort();
        clearTimeout(timer);
        shield.remove();
        if (dispose || !dialog.isConnected)
            return;
        dialog.showModal();
        done(item);
    }
    const stop = e => e.stopImmediatePropagation();
    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'touchmove']) {
        window.addEventListener(type, stop, opts);
    }
    window.addEventListener('contextmenu', e => { stop(e); e.preventDefault(); }, opts);
    window.addEventListener('keydown', e => {
        stop(e);
        e.preventDefault();
        if (['Escape', 'Enter', ' '].includes(e.key))
            finish(null);
    }, opts);
    window.addEventListener('click', e => {
        stop(e);
        e.preventDefault();
        if (e.target !== shield)
            return finish(null);
        const hit = document.elementsFromPoint(e.clientX, e.clientY).find(el => !shield.contains(el));
        finish(pickTarget(hit) || { invalid: true });
    }, opts);
    document.addEventListener('visibilitychange', () => finish(null), opts);
    window.addEventListener('pagehide', () => finish(null), opts);
    dialog.close();
    cancel.focus({ preventScroll: true });
    return () => finish(null, true);
}
export function createButtonLibrary(deps, register, list, refresh) {
    const saved = new Map();
    let stopPick, frame, stopEvents;
    function queueSync() {
        if (frame != null || ![...saved.values()].some(s => s.item.follow))
            return;
        frame = window.requestAnimationFrame?.(() => { frame = null; syncArtwork(); });
    }
    function updateArt(record, art) {
        if (record.art === art || (art && art.localName !== 'canvas' && art.isEqualNode(record.art || null)))
            return false;
        record.art = art;
        rememberArtwork(record.panel, art);
        return true;
    }
    function syncArtwork(found = []) {
        const cache = new Map();
        const byKey = new Map(found.map(item => [item.scope + ':' + item.key, item]));
        let changed = false;
        for (const record of saved.values()) {
            if (!record.item.follow)
                continue;
            const source = byKey.get(record.item.scope + ':' + record.item.key);
            if (source) {
                if (updateArt(record, source.art))
                    changed = true;
            }
            else if (!found.length || record.item.scope === 'manual') {
                const el = resolveButton(record.item, deps.getReadingMessage, cache);
                if (el && updateArt(record, readArtwork(el)))
                    changed = true;
            }
        }
        if (changed)
            refresh();
    }
    function persist() {
        const ctx = deps.getHostContext();
        const settings = ctx.extensionSettings[EXT_SETTINGS_KEY] ??= {};
        settings.buttonLibrary = [...saved.values()].map(value => value.item);
        ctx.saveSettingsDebounced?.();
    }
    function attach({ id, scope, key, label, icon, follow = icon === 'layers' }, art) {
        if (saved.size >= 24 || typeof id !== 'string' || !/^ext-local-[a-z0-9]{1,30}$/.test(id) ||
            typeof key !== 'string' || !key || key.length > 160 || typeof scope !== 'string' || scope.length > 40 ||
            typeof icon !== 'string' || !Object.hasOwn(icons, icon))
            throw Error('invalid binding');
        const item = { id, scope, key, label, icon, follow: follow === true };
        const off = register({ id, label, icon, open: () => {
                const el = resolveButton(item, deps.getReadingMessage);
                const record = saved.get(id);
                if (el && item.follow && updateArt(record, readArtwork(el)))
                    refresh();
                if (!pressControl(el))
                    deps.toastInfo(label + __xT("Ur21emU2HFBfs8tlO0AOhqBzAZLekBhVoqiFUqfELPpDoiU2DV-ZUD"));
            } });
        const panel = list().find(p => p.id === id);
        saved.set(id, { item, off, panel, art: item.follow ? art : null });
        if (item.follow && art)
            rememberArtwork(panel, art);
    }
    function mount() {
        for (const msg of messages)
            register({ ...msg, open(row) {
                    if (!pressControl(floorControl(msg.id, row ?? deps.getReadingMessage())))
                        deps.toastInfo((row ? __xT("lEHEgkBHD2F2HU") : __xT("w1mPXyjs")) + __xT("zG6ZDvj5ZxdbkPFf") + msg.label + __xT("Z3SbYT0lDEmO1Py5DS9XieKCXTDR93Bv2_SUsU"));
                } });
        const items = deps.getHostContext()?.extensionSettings?.[EXT_SETTINGS_KEY]?.buttonLibrary;
        if (Array.isArray(items))
            for (const item of items.slice(0, 24)) {
                try {
                    attach(item);
                }
                catch { }
            }
        const ctx = deps.getHostContext(), source = ctx?.eventSource;
        const types = ctx?.eventTypes || ctx?.event_types;
        if (source?.on && source.removeListener && types) {
            const events = [types.APP_READY, types.CHAT_CHANGED].filter(Boolean);
            for (const event of events)
                source.on(event, queueSync);
            stopEvents = () => { for (const event of events)
                source.removeListener(event, queueSync); };
        }
        queueSync();
    }
    function show(page, wheel) {
        const dialog = page.closest('dialog');
        function reset(title) {
            page.replaceChildren();
            make(page, 'h2', title);
            dialog.querySelector('.stcj-settings-window-body').scrollTop = 0;
        }
        function browse(note = '') {
            reset(__xT("fclTfdxDtOa"));
            const actions = make(page, 'div', null, 'stcj-lib-line');
            button(actions, __xT("oHEt2lYnTcB"), () => {
                stopPick = pick(dialog, item => {
                    stopPick = null;
                    if (!item || item.invalid)
                        return browse(item ? __xT("dNxerZhWH_p9ka4Djmho348CivpjqrvUwRsMz1PEHCW3gQzD9tSgcrhe") : __xT("QwG0mkqPUtEX3a"));
                    edit(item);
                });
            }).dataset.pick = '';
            button(actions, __xT("T3EFgKS-GNU"), () => browse());
            const filter = make(actions, 'input');
            filter.type = 'search';
            filter.placeholder = __xT("wsmBJdxDtOa");
            filter.setAttribute('aria-label', __xT("wsmBJdxDtOa"));
            make(page, 'p', note || __xT("4Z4VgrYn40pCYbrW5CxXFCjw-7QCBKX9uQEE391uD3fEBfVD_yGf24jtUQtYeDEeQPvPdVDxoM2ub_UhVNDwCUkSC01c_tAaOIE4ksDH"), 'stcj-page-subtitle').setAttribute('role', 'status');
            const row = deps.getReadingMessage(), groups = new Map(), entries = list();
            const found = discover(row);
            syncArtwork(found);
            const add = (name, item, hint) => {
                let group = groups.get(name);
                if (!group) {
                    group = make(page, 'section', null, 'stcj-lib-group');
                    make(group, 'h3', name);
                    groups.set(name, group);
                }
                const b = button(group, '', () => edit(item));
                b.dataset.entry = item.id || item.scope;
                const mark = make(b, 'span', null, 'stcj-lib-icon');
                if (!drawArtwork(mark, item.art || saved.get(item.id)?.art))
                    mark.innerHTML = ICONS[item.icon || 'layers'];
                const info = make(b, 'span', item.label);
                make(info, 'small', hint);
            };
            for (const msg of messages)
                add(__xT("GzP8JSxDtOa"), msg, floorControl(msg.id, row) ? __xT("THho_av8lujsra0Z") : __xT("e5Ukk9qt-7y-ZUl1i4FHHcDBJM1D5D52"));
            groups.get(__xT("GzP8JSxDtOa")).classList.add('stcj-lib-priority');
            for (const { item } of saved.values())
                add(__xT("cr9sycQT"), item, item.scope === 'floor' ? __xT("nekkQgaABlXTjw") : __xT("QwGzq5qISlUo3a"));
            for (const item of entries) {
                if (saved.has(item.id) || messages.some(msg => msg.id === item.id))
                    continue;
                const panel = ['ext-baibai', 'ext-tuiqiao'].includes(item.id);
                add(__xT("fclTfUh9vHB"), item, panel ? __xT("YyOIzAwwBm9t2a") : __xT("4Qut2s2WbzT"));
            }
            const collected = new Set([...saved.values()].map(s => s.item.scope + ':' + s.item.key));
            for (const item of found) {
                if (!collected.has(item.scope + ':' + item.key))
                    add(__xT("0MUt2Giw82B"), item, item.group);
            }
            const none = make(page, 'p', __xT("OivOF_NM8c4ZxQjQWLf2GxgMDwe5G9J1cn6MCubPE8D"), 'stcj-page-subtitle');
            none.hidden = true;
            filter.oninput = () => {
                const term = filter.value.trim().toLowerCase();
                let total = 0;
                for (const [name, group] of groups) {
                    let count = 0;
                    for (const b of group.querySelectorAll('button')) {
                        b.hidden = !(name + b.textContent).toLowerCase().includes(term);
                        if (!b.hidden)
                            count++;
                    }
                    group.hidden = count === 0;
                    total += count;
                }
                none.hidden = total > 0;
            };
        }
        function edit(target) {
            const existing = target.id ? list().find(p => p.id === target.id) : [...saved.values()].find(s => same(s.item, target))?.item;
            if (target.id && !existing)
                return browse(__xT("_Lbpe2TXmMfNPPobG1r9EnnlW29eCGRn"));
            reset(existing?.label || target.label);
            button(page, __xT("ir0JC2kmYusnyRaj"), () => browse());
            const card = make(page, 'section', null, 'stcj-config-card stcj-lib-editor');
            const status = make(card, 'p', __xT("injgjuae2e_qNbG-PExfZOWl-3Z7986_gfXUsU"), 'stcj-settings-note');
            status.setAttribute('role', 'status');
            let name, icon;
            if (!existing) {
                status.textContent = target.scope.startsWith('qr--') ? __xT("Wd1oBKo_Z8gfJ6kghnPDH_BQ4-aH-R5ut1XUwUIcBUAMXWbTo7vGnOGKfdMENU") : __xT("LSFxItM2oqINYZZGQGRl4VtiZaUumZ5DTHxF0usqwg6DBgc7a2hNZrhe");
                const form = make(card, 'div', null, 'stcj-lib-line');
                name = make(form, 'input');
                name.value = target.label;
                name.maxLength = 40;
                name.setAttribute('aria-label', __xT("3ssu3SXg_2V"));
            }
            const record = saved.get(existing?.id);
            const original = target.art || (record && (readArtwork(resolveButton(record.item, deps.getReadingMessage)) || record.art));
            if (!existing || record) {
                const line = make(card, 'div', null, 'stcj-lib-line');
                const preview = make(line, 'span', null, 'stcj-lib-icon');
                icon = select(line, __xT("3ssu3vYNw3U"), [['auto', original ? __xT("nekkQmUeUC11jU") : __xT("SyjYEffYIBHL_4QqyMh5AmiB9eq")], ...Object.entries(icons)]);
                icon.value = !record || record.item.follow ? 'auto' : record.item.icon;
                icon.onchange = () => {
                    if (icon.value === 'auto' && drawArtwork(preview, original))
                        return;
                    preview.innerHTML = ICONS[icon.value === 'auto' ? 'layers' : icon.value];
                };
                icon.onchange();
                if (record)
                    button(line, __xT("xkokz7YNw3U"), () => bind(() => __xT("9cCFK2SfidDDMAlptR1o5S_mV71Zf4VjcvTpKV5TuPK7Dw")));
            }
            function preference() {
                return { follow: icon.value === 'auto', icon: icon.value === 'auto' ? 'layers' : icon.value };
            }
            function bind(callback) {
                if (!deps.getHostContext()?.extensionSettings) {
                    status.textContent = __xT("PtwHGifPxwOVJ34oZom_Ns7I");
                    return;
                }
                let item = existing;
                if (!item) {
                    if (!name.value.trim()) {
                        status.textContent = __xT("xLCgCPdvB3xyMSugqfl_AU");
                        return;
                    }
                    const id = 'ext-local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
                    item = { id, label: name.value.trim(), ...preference(), scope: target.scope, key: target.key };
                    try {
                        attach(item, original);
                    }
                    catch {
                        status.textContent = __xT("C7Rpjbgl1x6i19XJA8RYP8G5JQUCx8jpemWXUDhRGsEFpEFU");
                        return;
                    }
                    persist();
                }
                else if (record && (preference().icon !== record.item.icon || preference().follow !== record.item.follow)) {
                    item = { ...record.item, ...preference() };
                    record.off();
                    saved.delete(item.id);
                    attach(item, original);
                    persist();
                }
                if (!list().some(p => p.id === item.id))
                    return browse(__xT("_Lbpe2TXmMfNPPobG1r9EnnlW29eCGRn"));
                const result = callback(item);
                edit(item);
                page.querySelector('[role="status"]').textContent = result;
            }
            const line = make(card, 'div', null, 'stcj-lib-line');
            const bars = select(line, __xT("_9TYNcEiTtbCSa"), Array.from({ length: deps.getToolbarCount() }, (_, i) => [i, __xT("6sFHDw") + (i + 1) + __xT("xR8TJsEiTtbCSa")]));
            button(line, __xT("iaRDmHEiTtbCSa"), () => bind(item => {
                const index = Number(bars.value), items = deps.getButtonSettings(index);
                items.find(b => b.id === item.id).enabled = true;
                deps.saveButtonSettings(items, index);
                if (existing)
                    deps.refreshButtonLayout();
                return __xT("QwkjmLHrOm3cZU") + (index + 1) + __xT("ofi5z3RU7KeK0ndRjOE8XNGQzFAQd5ePp3eTHxqOR5Oyg6heGaE");
            }));
            const slots = wheel.panelSlots();
            const radial = make(card, 'div', null, 'stcj-lib-line');
            const slot = select(radial, __xT("_9TYNO5-lm1TjU"), [['', __xT("bVw1npFmyxloVj39")], ...slots.map((s, i) => [i, s.title])]);
            let confirmed = false;
            const place = button(radial, __xT("AmrK2aAE42c"), () => {
                const choice = slots[slot.value];
                if (!choice)
                    return;
                if (choice.used && !confirmed) {
                    confirmed = true;
                    place.textContent = __xT("bCTMB7djloB");
                    status.textContent = __xT("HoR_gUbD9xD") + choice.title + __xT("AlVlHO0Y1r20r-0silDDAF7uis3euqZykSBOaCRs");
                    return;
                }
                bind(item => choice.put(item) ? __xT("ll4_Jhtns-Yo5_rsE6WYMVkkA9hSjK1zOyXzQsjDxSRfkBNifyLBBOgfs4DAwo6eRhf-8AcFOMQwambS") : __xT("RRpXPxhjKSOpca6BDc34I4X52QktpK6ckdAE8RUoLDo7Dw"));
            });
            place.disabled = true;
            slot.onchange = () => { confirmed = false; place.disabled = !slot.value; place.textContent = __xT("AmrK2aAE42c"); };
            if (!existing)
                button(card, __xT("0DTHaPwkUyS8OpsRS3q"), () => bind(() => __xT("9ctDK_78YB5scCVzqoOGrtJLHzkD-pou621-KIUoTp47Dw")));
            if (saved.has(existing?.id)) {
                const drop = button(card, __xT("gv6M3IFSFjO"), () => {
                    if (!drop.dataset.confirm) {
                        drop.dataset.confirm = '1';
                        drop.textContent = __xT("bCTMB7JtsLc");
                        status.textContent = __xT("FTR7Q-iDc2p7dQqZTZKimXebu6hIwb0mdFAi3L0yaewt97S-SW6NUI_faPU");
                        return;
                    }
                    saved.get(existing.id).off();
                    saved.delete(existing.id);
                    persist();
                    for (let i = 0; i < MAX_TOOLBARS; i++) {
                        const items = deps.getButtonSettings(i);
                        if (items.some(b => b.id === existing.id))
                            deps.saveButtonSettings(items.filter(b => b.id !== existing.id), i);
                    }
                    browse(__xT("QwGi-TWsbtwgxw"));
                });
            }
        }
        browse();
    }
    return { mount, show, dispose() { stopEvents?.(); if (frame != null)
            window.cancelAnimationFrame?.(frame); stopPick?.(); stopPick = null; saved.clear(); } };
}
