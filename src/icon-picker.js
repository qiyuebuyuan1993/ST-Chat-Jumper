import { T as __xT } from "./textTable.js?v=4.3.3";
import { listIconChoices, getUserIcons, iconLabel, svgTextToIcon } from "./icon-library.js?v=4.3.3";
import { newIconId, ICON_LIBRARY_LIMIT } from "./icon-store.js?v=4.3.3";
import { createSectorIcon } from "./radial-view.js?v=4.3.3";
const el = (tag, className, text) => { const node = document.createElement(tag); if (className)
    node.className = className; if (text != null)
    node.textContent = text; return node; };
const btn = (parent, text, handler, className = 'stcj-mini-btn') => { const b = el('button', className, text); b.type = 'button'; b.addEventListener('click', handler); parent.append(b); return b; };
export function openIconPicker({ host, current = '', appearance = {}, title = __xT("xbDyUmUDSCSqCk9Ryg4gpoiB9eq"), followLabel = __xT("LLnGZWbQCCBjBm3fl9ASba"), iconUsage = () => 0, saveIcons, onApply, onIconDeleted }) {
    const root = host || document.body;
    const previousFocus = document.activeElement;
    let selected = current || '', query = '', confirmDelete = false;
    const backdrop = el('dialog', 'stcj-icon-picker-backdrop');
    const dialog = el('div', 'stcj-icon-picker');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'stcj-icon-picker-title');
    backdrop.append(dialog);
    const head = el('div', 'stcj-icon-picker-head');
    const heading = el('h3', '', title);
    heading.id = 'stcj-icon-picker-title';
    head.append(heading, el('p', 'stcj-settings-note', __xT("LqVSvlTN5FpbV58B4ZVmpKgIEtzWznHEokGVVadNKQAs7Vzhp85ICXPedrgQjAx126JuAV9EcFw5_6b1wdrnDASXkraUfVXzjwjoPfZGv8L3OTH4Fl2Dn1lJvnsLeJz_")));
    const tools = el('div', 'stcj-icon-picker-tools');
    const search = el('input', 'stcj-icon-picker-search');
    search.type = 'search';
    search.placeholder = __xT("LaRZhbEf65FYYVwGaGb0ko_e9lRydD");
    search.setAttribute('aria-label', __xT("hzJa-CYNw3U"));
    const file = el('input');
    file.type = 'file';
    file.accept = '.svg,image/svg+xml';
    file.multiple = true;
    file.hidden = true;
    tools.append(search, file);
    btn(tools, __xT("uDn4xtqsYQ2r4SVe65nzHcDBERd9bljp"), () => file.click());
    const pasteToggle = btn(tools, __xT("abEpBBy0x7oiKU"), () => { paste.hidden = !paste.hidden; pasteToggle.setAttribute('aria-expanded', String(!paste.hidden)); if (!paste.hidden)
        pasteText.focus(); });
    pasteToggle.setAttribute('aria-expanded', 'false');
    btn(tools, followLabel, () => select(''));
    const paste = el('div', 'stcj-icon-picker-paste');
    paste.hidden = true;
    const pasteText = el('textarea');
    pasteText.rows = 3;
    pasteText.spellcheck = false;
    pasteText.placeholder = __xT("5lmh_W_xzoWmmZlKCPBj__ZvHUDZWHOkqpx6Bv0-k1U8oWUNdv91QzwxVEymeK-pyQv3iyH8AFuCp73lfVAZgM36_0TX_OM4Q_U2TsxhZEz");
    pasteText.setAttribute('aria-label', __xT("tsE4oG7RTbMwgv9RwiJ0sqeR"));
    const pasteName = el('input');
    pasteName.type = 'text';
    pasteName.maxLength = 40;
    pasteName.placeholder = __xT("JoxNLSXg_2V");
    pasteName.setAttribute('aria-label', __xT("tP3o29DMulLHnw"));
    paste.append(pasteText, pasteName);
    btn(paste, __xT("qYQi8EWfswTapTGKyHV"), () => addDrafts([{ text: pasteText.value, name: pasteName.value.trim() || __xT("Bft17dzwUC11jU") }]).then(ok => { if (ok) {
        pasteText.value = '';
        pasteName.value = '';
    } }));
    const message = el('p', 'stcj-icon-picker-msg');
    message.setAttribute('role', 'status');
    const grid = el('div', 'stcj-icon-picker-grid');
    const footer = el('div', 'stcj-icon-picker-footer');
    dialog.append(head, tools, paste, message, grid, footer);
    const swatch = node => { node.style.background = appearance.surface || ''; node.style.color = appearance.text || ''; node.style.borderColor = appearance.border || ''; };
    function tile(choice) {
        const b = el('button', `stcj-icon-tile${choice.id === selected ? ' is-selected' : ''}`);
        b.type = 'button';
        b.dataset.iconId = choice.id;
        b.title = choice.label;
        b.setAttribute('aria-pressed', String(choice.id === selected));
        const preview = el('span', 'stcj-icon-tile-preview');
        swatch(preview);
        const icon = createSectorIcon({ iconId: choice.id });
        if (icon)
            preview.append(icon);
        b.append(preview, el('span', 'stcj-icon-tile-name', choice.label));
        b.addEventListener('click', () => select(choice.id));
        b.addEventListener('dblclick', () => { select(choice.id); apply(); });
        return b;
    }
    function select(id) {
        selected = id;
        confirmDelete = false;
        grid.querySelectorAll('.stcj-icon-tile').forEach(t => { const on = t.dataset.iconId === id; t.classList.toggle('is-selected', on); t.setAttribute('aria-pressed', String(on)); });
        renderFooter();
    }
    function renderGrid() {
        const scroll = grid.scrollTop;
        grid.replaceChildren();
        const q = query.trim().toLowerCase();
        const choices = listIconChoices().filter(c => !q || c.label.toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
        const groups = new Map();
        for (const c of choices) {
            if (!groups.has(c.group))
                groups.set(c.group, []);
            groups.get(c.group).push(c);
        }
        if (!groups.has(__xT("_sEJ0lYNw3U")) && !q)
            groups.set(__xT("_sEJ0lYNw3U"), []);
        for (const name of [__xT("_sEJ0lYNw3U"), __xT("qvAiPa"), __xT("hSXD8U")]) {
            const list = groups.get(name);
            if (!list)
                continue;
            const section = el('section', 'stcj-icon-group');
            section.append(el('h4', '', `${name}${name === __xT("_sEJ0lYNw3U") ? `${__xT("hBL")}${getUserIcons().length}/${ICON_LIBRARY_LIMIT}${__xT("huL")}` : ''}`));
            const wrap = el('div', 'stcj-icon-group-grid');
            if (!list.length)
                wrap.append(el('p', 'stcj-settings-note', name === __xT("_sEJ0lYNw3U") ? __xT("ivHqSHJc4nrAS83UNfbA-YBEO2ghQWfbQTmppYYjEyFSgZE6w3YVGZJBNBa1KmU7zzugZP1ce7u") : __xT("Gt4eyMM38TJvXlaNnBe_AU")));
            list.forEach(c => wrap.append(tile(c)));
            section.append(wrap);
            grid.append(section);
        }
        if (!choices.length && q)
            grid.append(el('p', 'stcj-settings-note', `${__xT("kFBga1mmaAkpcC1RAfT")}${query}${__xT("NSiA9fVsiQ42PU")}`));
        grid.scrollTop = scroll;
    }
    function renderFooter() {
        footer.replaceChildren();
        const info = el('div', 'stcj-icon-picker-selected');
        const preview = el('span', 'stcj-icon-tile-preview is-small');
        swatch(preview);
        const icon = selected ? createSectorIcon({ iconId: selected }) : null;
        if (icon)
            preview.append(icon);
        info.append(preview, el('span', '', __xT("QwsE38VsiQ4YUa")), el('strong', '', selected ? (iconLabel(selected) || selected) : followLabel));
        footer.append(info);
        const userIcon = selected.startsWith('user:') ? getUserIcons().find(i => `user:${i.id}` === selected) : null;
        const manage = el('div', 'stcj-icon-picker-manage');
        footer.append(manage);
        if (!userIcon)
            manage.classList.add('is-empty');
        if (userIcon) {
            const name = el('input');
            name.type = 'text';
            name.maxLength = 40;
            name.value = userIcon.name;
            name.setAttribute('aria-label', __xT("zq2VZmGAP6MPMG5Ri7U"));
            manage.append(name);
            btn(manage, __xT("xkokzJXg_2V"), () => persist(getUserIcons().map(i => i.id === userIcon.id ? { ...i, name: name.value.trim() || i.name } : i), __xT("Nop1QpXg9sa")));
            const uses = iconUsage(selected);
            btn(manage, confirmDelete ? `${__xT("bCTMBLt-sLc")}${uses ? `${__xT("hBL")}${uses}${__xT("QOq2ZuGQo6RBGnDQUAz")}` : ''}` : __xT("Dk5BIa"), async () => {
                if (!confirmDelete) {
                    confirmDelete = true;
                    renderFooter();
                    return;
                }
                const id = selected;
                if (await persist(getUserIcons().filter(i => i.id !== userIcon.id), __xT("1l6TX6AhLNJKI9Be1ZRHgU"))) {
                    onIconDeleted?.(id);
                    selected = '';
                    confirmDelete = false;
                    renderGrid();
                    renderFooter();
                }
            }, `stcj-mini-btn${confirmDelete ? ' is-danger' : ''}`);
        }
        const actions = el('div', 'stcj-icon-picker-actions');
        btn(actions, __xT("bCTsz1Qfm2O"), apply, 'stcj-mini-btn is-primary');
        btn(actions, __xT("fQUUoU"), close);
        footer.append(actions);
    }
    async function persist(list, okText) {
        if (!saveIcons) {
            message.textContent = __xT("N8jRnIemHWgV87ZIKOo75faIQ1C2voh2CDV");
            return false;
        }
        message.textContent = __xT("VCwoeH9K0bjc23rfjcUPmtlN");
        try {
            await saveIcons(list);
            message.textContent = okText;
            return true;
        }
        catch (error) {
            message.textContent = `${error.message || error}${__xT("WntcgzYE1GO")}`;
            return false;
        }
    }
    async function addDrafts(drafts) {
        const list = getUserIcons().slice(), added = [], notes = [];
        for (const { text, name } of drafts) {
            try {
                const { icon, warnings } = svgTextToIcon(text, new DOMParser(), name);
                if (list.length >= ICON_LIBRARY_LIMIT)
                    throw new Error(`${__xT("VBtTEMLn")}${ICON_LIBRARY_LIMIT}${__xT("QOqOtAVXQ6y8ZTGKyHV")}`);
                const entry = { ...icon, id: newIconId(list) };
                list.push(entry);
                added.push(entry);
                notes.push(...warnings.map(w => `${name}${__xT("QEL")}${w}`));
            }
            catch (error) {
                notes.push(`${name}${__xT("QEL")}${error.message || error}`);
            }
        }
        if (!added.length) {
            message.textContent = notes.join(__xT("QqL")) || __xT("Gt4eyoh3-c8s5izR1ZRHgU");
            return false;
        }
        if (!await persist(list, `${__xT("Nophzwh97fD")}${added.length}${__xT("nxdcflYNw3U")}${notes.length ? __xT("QqL") + notes.join(__xT("QqL")) : ''}`))
            return false;
        selected = `user:${added.at(-1).id}`;
        confirmDelete = false;
        renderGrid();
        renderFooter();
        return true;
    }
    file.addEventListener('change', async () => {
        const files = [...file.files].slice(0, 20);
        file.value = '';
        const drafts = await Promise.all(files.map(async (f) => ({ text: f.size > 300000 ? '' : await f.text(), name: f.name.replace(/\.svg$/i, '').slice(0, 40) || __xT("Bft17dzwUC11jU") })));
        await addDrafts(drafts);
    });
    search.addEventListener('input', () => { query = search.value; renderGrid(); });
    function apply() { onApply?.(selected); close(); }
    backdrop.addEventListener('cancel', e => { e.preventDefault(); close(); });
    function close() {
        if (!backdrop.isConnected)
            return;
        if (backdrop.open)
            backdrop.close();
        backdrop.remove();
        previousFocus?.focus?.({ preventScroll: true });
    }
    backdrop.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            close();
            return;
        }
        if (e.key === 'Tab') {
            const items = [...dialog.querySelectorAll('button,input,textarea')].filter(n => !n.disabled && n.offsetParent !== null);
            if (!items.length)
                return;
            if (e.shiftKey && document.activeElement === items[0]) {
                e.preventDefault();
                items.at(-1).focus();
            }
            else if (!e.shiftKey && document.activeElement === items.at(-1)) {
                e.preventDefault();
                items[0].focus();
            }
        }
    });
    backdrop.addEventListener('click', e => { if (e.target === backdrop)
        close(); });
    grid.style.setProperty('--tile-accent', appearance.accent || '');
    renderGrid();
    renderFooter();
    root.append(backdrop);
    if (typeof backdrop.showModal === 'function')
        backdrop.showModal();
    else
        backdrop.setAttribute('open', '');
    search.focus();
    return { close, element: backdrop };
}
