import { T as __xT } from "./textTable.js?v=4.5.1";
import { EXT_SETTINGS_KEY } from "./constants.js?v=4.5.1";
import { discoverButtons, invokeButton, pickButton, validIdentity } from "./button-discovery.js?v=4.5.1";
function saved(ctx) {
    const records = ctx?.extensionSettings?.[EXT_SETTINGS_KEY]?.pickedButtons;
    if (!Array.isArray(records))
        return [];
    const ids = new Map();
    for (const item of records) {
        if (typeof item?.id !== 'string' || !/^dom:[a-z0-9-]{1,90}$/i.test(item.id))
            continue;
        ids.set(item.id, ids.has(item.id) ? null : item);
    }
    return [...ids.values()].filter(item => item && validIdentity(item) && typeof item.label === 'string');
}
export function pickedActions(ctx, getReadingMessage, toastInfo) {
    return saved(ctx).map(item => ({
        type: 'external', id: item.id, label: item.label, icon: item.icon,
        floorTarget: item.scope === 'floor',
        execute: ({ selectionInfo } = {}) => invokeButton(item, item.scope === 'floor' ? selectionInfo?.mesEl ?? getReadingMessage() : null, toastInfo),
    }));
}
export function mountButtonDiscovery(page, getHostContext, getReadingMessage, refresh) {
    const panel = document.createElement('details');
    panel.className = 'stcj-config-card stcj-discovery';
    panel.innerHTML = __xT("_4CiQWQcbL-udbuUnGu-moPZ3I7QaMOkQb6obadQKn7su4utPGgz15PURCgJkoZSetUk4zHA43YKlGlT4IYNuySvCAqwkESVow_Rv55B7cfv4qH2GYAcqqdUiX9Y0ljfgWAiX5OHmhMBsZIjbDV5efM6NFmU3KL01E9NyroH-LiC8zM1Z7ej62drjnRUnAI7zfFQAqQvc-cupH0BwQT3RX8JgyqjWJLqoYCKhpcXt4PLG8kq9dBWpdAYvbiHjP2vBDbTW4dw90ubqNlvOLMt958-7hVrMqCBlHFIFpsV7OEbE_6BSD0GhkqFVgA6_qty1erJDr9hsHgA30RYTZF2EhvCLdb1Kq2HVqvCx7emrgj_i0i6iHROKxzIj-D4HDbVsL0z-d8ilAI7tGZlJ2LU8DmIIyysat7bOJfaE0M8vs8O30SPPvHQDt81Z73w9xlQ2vW0EVToYOWV53OroJkwgUSETu2vBFc9-AI52-OCs4aGksSbdOA3NzIBkdFaGazzfr9DOpOWWNRPFqQC8ggG3Pk86Fw6PHXhpQ4gw9ldaAf4pVjyYkKXUhW0mYSfkiCuS0efrdsItmg0j7M3M3byBuoFLnirIrMDQeFtKNQuRf-F5YPU9WX2tBqBUTSqqmniPOeBeLINALjHecVPY_likDwS_aRidoLS_xMnb3i6OL-XWVyr2b578BdxV1yiR6ZVCmxeg_TOgzsak9tBFk_qXIceGveo3sSEoyQWVN2XHDapexdyEFbfA3O3fiYMiBSUf0u46ZFWS9snUunK0gp6kNE9eHBriB7v_wA6Cvg3f6DmyXMljVFJGWht-uc5lzAReNLzQgTfN4hySq-y9OTs_-r0UAkskaQEMFq1OaNGH9WhLzcURUEG1rBeKMjLIQ6H3JSKbUYzXvMRBUTn91fIqZIdLjxyvOd3mLk-GwNGgLN0Y_MZyV5AcrdXcB2DLmYFE6iVmgLBVC8IG6uwXx_yqCS-XihwSuKb-ZbrsF5o2aPJHqSHTFznod2VPj9SXLQHRrsq4ipUnR_AAtCTPpR-W7vtlwBMt8JR2ZL");
    page.append(panel);
    const [scan, pick] = panel.querySelectorAll('button');
    const query = panel.querySelector('input');
    const status = panel.querySelector('[role="status"]');
    const list = panel.lastElementChild;
    const same = (a, b) => a.scope === b.scope && a.key === b.key;
    const empty = document.createElement('p');
    empty.className = 'stcj-settings-note';
    empty.setAttribute('role', 'status');
    list.after(empty);
    function filter() {
        const text = query.value.trim().toLowerCase();
        let count = 0;
        for (const row of list.children) {
            row.hidden = !row.dataset.search.includes(text) && !row.dataset.status.startsWith(text);
            if (!row.hidden)
                count++;
        }
        empty.hidden = count > 0;
        empty.textContent = text ? __xT("JXVy68pKDOBM42jQWLf2GfuhDwrT8oFPX-BSVef3E8D") : __xT("qx8xTGHno6HfCtr8ImrglcPT4mXnTZWUOWJUsU");
    }
    function render() {
        list.replaceChildren();
        for (const { item, source, state } of discoverButtons(getReadingMessage(), saved(getHostContext()))) {
            const row = document.createElement('div');
            const name = document.createElement('span');
            const prefix = source + __xT("EQTl2SLn");
            name.textContent = item.label.startsWith(prefix) ? item.label.slice(prefix.length) : item.label;
            const meta = document.createElement('span');
            meta.className = 'stcj-discovery-meta';
            const badge = document.createElement('span');
            badge.className = 'stcj-status-pill';
            badge.dataset.state = state === __xT("0tYD8U") ? 'available' : 'unavailable';
            badge.textContent = state;
            meta.append(source, badge);
            name.append(meta);
            row.dataset.status = state;
            row.dataset.search = `${item.label} ${source} ${item.id ? __xT("crwxXYAa") : ''}`.toLowerCase();
            name.title = item.key;
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = item.id ? __xT("Jc3BIa") : __xT("Uk5_OU");
            button.setAttribute('aria-label', `${button.textContent} ${item.label}`);
            if (item.id)
                button.className = 'stcj-discovery-remove';
            button.onclick = () => change(item);
            row.append(name, button);
            list.append(row);
        }
        filter();
    }
    function change(item) {
        const ctx = getHostContext();
        const entries = saved(ctx);
        if (item.id) {
            if (!window.confirm(`${__xT("tfy2ZVT-")}${item.label}${__xT("aXZCi3RU7KeK0vVxIvZed5XLrAKNYcnr0shevxgyKpdD7rbMGaE")}`))
                return;
        }
        else if (entries.some(e => same(e, item))) {
            status.textContent = __xT("obagpNLma6zLc_4aY8T");
            return;
        }
        const settings = ctx.extensionSettings[EXT_SETTINGS_KEY] ??= {};
        settings.pickedButtons = item.id ? entries.filter(e => e.id !== item.id)
            : [...entries, { ...item, id: 'dom:' + (ctx.uuidv4?.() ?? crypto.randomUUID()) }];
        ctx.saveSettingsDebounced();
        refresh();
        status.textContent = item.id ? __xT("EcTe4AkYAXQBA62f") : `${__xT("Noab2Uh99xD")}${item.label}${__xT("Z3SbYT0l2r4QfxPuiSBLPFajEIKh9DabGeXUsU")}`;
        render();
    }
    scan.onclick = () => {
        status.textContent = '';
        render();
    };
    panel.ontoggle = () => { if (panel.open)
        scan.click(); };
    query.oninput = filter;
    let disposePick;
    pick.onclick = () => {
        disposePick = pickButton(panel.closest('dialog'), item => {
            if (!item) {
                status.textContent = __xT("ZD9uEPoVWZc-nfT0FQjrMPyH9AyKudi-kzLwwNC-TjK-vffIB1jezS9rCdjFDC_6RoUk-YXI");
                return;
            }
            query.value = '';
            change(item);
        });
    };
    return {
        stopPicking: () => disposePick?.(),
        remove(id) {
            const item = saved(getHostContext()).find(entry => entry.id === id);
            if (item)
                change(item);
        },
    };
}
