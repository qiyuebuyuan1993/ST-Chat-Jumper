import { T as __xT } from "./textTable.js?v=4.5.1";
import { EXT_SETTINGS_KEY } from "./constants.js?v=4.5.1";
function actionFor(api, name, qr) {
    const number = qr.id;
    const id = JSON.stringify([name, number]);
    if (!Number.isSafeInteger(number) || id.length > 1024)
        return null;
    const title = qr.label || qr.title || __xT("XEoyrTnR");
    return { type: 'qr', id, title, label: `${__xT("Yj8gra8x9B5cZU")}${name} / ${title} #${number}`,
        icon: qr.icon || 'fa-comment', execute: () => api.executeQuickReply(name, number) };
}
export function resolveQr(id) {
    const api = globalThis.quickReplyApi;
    if (!api?.getSetByName || !api.executeQuickReply)
        return null;
    let key;
    try {
        key = JSON.parse(id);
    }
    catch {
        return null;
    }
    if (!Array.isArray(key) || key.length !== 2 || typeof key[0] !== 'string')
        return null;
    const [name, number] = key;
    const set = api.getSetByName(name);
    const qr = set?.qrList?.find(q => q.id === number);
    return qr && !set.isDeleted ? actionFor(api, name, qr) : null;
}
export function listQuickReplies(scope = undefined) {
    const api = globalThis.quickReplyApi;
    if (!api?.listSets || !api.getSetByName || !api.executeQuickReply)
        return [];
    const result = [];
    for (const name of typeof scope === 'string' ? [scope] : api.listSets()) {
        const set = api.getSetByName(name);
        if (!set || set.isDeleted)
            continue;
        for (const qr of set.qrList ?? []) {
            if (qr.isHidden || (scope === null && !qr.dom?.isConnected))
                continue;
            const action = actionFor(api, name, qr);
            if (action)
                result.push(action);
        }
    }
    return result;
}
export function qrLabel(item) {
    if (item.action?.type !== 'qr')
        return item.label;
    const qr = resolveQr(item.action.id);
    if (!qr)
        return __xT("2D7eJD8x9B5cZU") + item.label;
    return item.qrCustomLabel || (!item.label.startsWith(__xT("Yj8gra8x9B5cZU")) && item.qrCustomLabel === undefined) ? item.label : qr.title;
}
export function qrPicker(parent, onPick, selected = '', popup = false) {
    const panel = document.createElement(popup ? 'div' : 'details');
    panel.className = 'stcj-qr-picker';
    panel.innerHTML = __xT("hsWfmj_U165rhjoyGD4Jyxyp-mp6bXdj87hlUviff5dvscH0xY4trZ0hU0N8Yuva4-Tl0M02sv5rDog3LLN68iBEOPijhCSNQKc0KNpNBsaA2V13BujhdO2SfAoIDqSw6dfvS6j8wdJCfnM77wIetUcovREqcBjQk7aBT-RtDOCdPj_oOjzPUS4Md1DA5JK-0Av_saVMF3V7FDeLQ4kOJGCZmEfAyCn78RHctA13k1Yr6U5OcuG9GoEQ4otYe2ziUZjX_eJRALzx90Q7D-6m-HzCvOwyMs8ujgnjVyoEcOUXZUclYYjREJ-W2DzPBVQgQ8_tU5tz0N7vbCJOd182aeN-JI1d5Bdb1ypvDu9ffvBp2DwWff6ZTZULwO8LXlad_hVZS-ELVB95QNYgJSeGPLs2a2vGcpfsEiAg7NX3yBZFZl-yfoz5_xfocQnq65r5LSxDw3Cb4PVl6gHwpe1pK7a3zrX0O6uL-obPZCC2vXm9xjKQ-gZ6vNeZoXAY9gNj1LtqKcr028tWyAkRZ0XPmU");
    const [summary, select, search, list] = panel.children;
    summary.textContent = selected ? resolveQr(selected)?.label || __xT("65UadsLIzQCfaaeLTnO0gdJ8AII_IjzP") : __xT("H4A9oY808XTFPL4OyIzoI8-aSDVnaU1N8Sw");
    if (popup)
        summary.remove();
    function render() {
        list.replaceChildren();
        const scope = select.selectedIndex > 0 ? select.value : null;
        const query = search.value.trim().toLowerCase();
        for (const action of listQuickReplies(scope)) {
            if (!action.label.toLowerCase().includes(query))
                continue;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'stcj-mini-btn';
            button.textContent = action.label;
            button.disabled = selected === action.id;
            button.onclick = () => {
                const current = resolveQr(action.id);
                if (!current)
                    return render();
                if (!popup)
                    panel.open = false;
                onPick(current);
            };
            list.append(button);
        }
        if (!list.childElementCount)
            list.textContent = __xT("8j9I_C4HWpMM1u7OpfW_P20E89Cq-_KAhhB6whnWxSSgOOY0hH1P2XgmUGMENU");
    }
    panel.addEventListener('toggle', event => {
        if (popup ? event.newState !== 'open' : !panel.open)
            return;
        select.replaceChildren(new Option(__xT("83o12A_mlOu"), ''));
        for (const name of globalThis.quickReplyApi?.listSets?.() || [])
            select.add(new Option(name, name));
        search.value = '';
        render();
    });
    select.onchange = search.oninput = render;
    parent.append(panel);
    return panel;
}
export function renameQrRefs(config, before, after) {
    let changed = false;
    function rename(id) {
        let key;
        try {
            key = JSON.parse(id);
        }
        catch {
            return id;
        }
        if (!Array.isArray(key) || key[0] !== before || !Number.isSafeInteger(key[1]))
            return id;
        changed = true;
        return JSON.stringify([after, key[1]]);
    }
    for (const bar of [config.buttons, ...(config.toolbarButtons || [])]) {
        for (const button of bar || [])
            if (button.id?.startsWith('qr:'))
                button.id = 'qr:' + rename(button.id.slice(3));
    }
    for (const group of [config.radial, ...(config.radial?.schemes || []), ...(config.actions || [])]) {
        for (const menu of group?.menus || [])
            for (const item of menu.items || []) {
                if (item.action?.type === 'qr')
                    item.action.id = rename(item.action.id);
            }
    }
    return changed;
}
export function watchQuickReplies(services) {
    const names = new WeakMap();
    let timer, disposed = false;
    let previous;
    function refresh() {
        try {
            sync();
        }
        catch (error) {
            console.warn("[STCJ] QR unavailable", error);
        }
    }
    function sync() {
        const api = globalThis.quickReplyApi;
        if (typeof api?.listSets !== 'function' || typeof api.getSetByName !== 'function') {
            if (previous)
                services.refreshButtonLayout();
            previous = '';
            return;
        }
        const ctx = window.SillyTavern.getContext();
        for (const name of api.listSets()) {
            const set = api.getSetByName(name);
            if (!set || typeof set !== 'object')
                continue;
            const before = names.get(set);
            names.set(set, name);
            if (before === undefined || before === name)
                continue;
            const config = ctx.extensionSettings?.[EXT_SETTINGS_KEY];
            if (config && renameQrRefs(config, before, name))
                ctx.saveSettingsDebounced();
            services.loadSchemeLibrary().then(library => {
                if (!disposed && renameQrRefs(library, before, name))
                    return services.saveSchemeLibrary(library);
            }).catch(error => console.warn('[STCJ] QR scheme rename', error));
        }
        const config = ctx.extensionSettings?.[EXT_SETTINGS_KEY];
        const refs = (config?.toolbarButtons || [config?.buttons]).flatMap(bar => (bar || []).filter(b => b.enabled && b.id?.startsWith('qr:')).map(b => b.id.slice(3)));
        const signature = refs.length ? JSON.stringify(refs.map(id => {
            const action = resolveQr(id);
            return [id, action?.label, action?.icon];
        })) : '';
        if (previous !== undefined && signature !== previous) {
            services.refreshButtonLayout();
        }
        previous = signature;
    }
    function schedule() {
        if (disposed)
            return;
        clearTimeout(timer);
        timer = setTimeout(refresh, 180);
    }
    const ctx = services.getHostContext();
    const subscriptions = [];
    const source = ctx?.eventSource;
    const off = source?.off || source?.removeListener;
    if (typeof source?.on === 'function' && typeof off === 'function') {
        for (const type of ['APP_READY', 'CHAT_CHANGED', 'SETTINGS_UPDATED']) {
            const name = ctx.eventTypes?.[type];
            if (name) {
                source.on(name, schedule);
                subscriptions.push(name);
            }
        }
    }
    const changed = event => {
        if (event.target.closest?.('[id^="qr--"], [class*="qr--"], .popup'))
            schedule();
    };
    const events = ['change', 'input', 'click'];
    for (const type of events)
        document.addEventListener(type, changed, true);
    document.addEventListener('close', schedule, true);
    window.addEventListener('focus', schedule);
    refresh();
    return () => {
        disposed = true;
        clearTimeout(timer);
        for (const type of events)
            document.removeEventListener(type, changed, true);
        document.removeEventListener('close', schedule, true);
        window.removeEventListener('focus', schedule);
        for (const name of subscriptions)
            off.call(source, name, schedule);
    };
}
