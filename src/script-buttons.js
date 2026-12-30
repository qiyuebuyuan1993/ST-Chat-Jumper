import { T as __xT } from "./textTable.js?v=4.5.1";
import { EXT_SETTINGS_KEY } from "./constants.js?v=4.5.1";
import { runSelectionCommand } from "./selection-command.js?v=4.5.1";
const EXAMPLE = {
    id: 'e19de81e-aedd-4a41-bfa6-fec04588200e', label: __xT("fX0R4r28_tDpeWTIurVnEKhOLVU"),
    icon: 'fa-solid fa-question', script: __xT("r6AYVGe4WHZHZaFGo7DxRgj612Q3bfe9xelk27RY_QfM5nbK4gdl-5GNbF2-eKdZ65lJCraR-YdWFjcSY9w"),
};
const DEFAULT_ICON = 'fa-solid fa-terminal';
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const MAX_JSON = 2000000;
const mounts = new WeakMap();
const context = () => globalThis.SillyTavern?.getContext?.();
function fields(item) {
    const label = typeof item?.label === 'string' ? item.label.trim() : '';
    if (!label || label.length > 80)
        throw new Error(__xT("vehYj2iSmWgvTDiga9UX0B-aTDI26DkXi-u"));
    const icon = item.icon ?? DEFAULT_ICON;
    if (typeof icon !== 'string' || !/^(?:fa-solid )?fa-[a-z0-9-]{1,64}$/.test(icon.trim())) {
        throw new Error(__xT("d5MUjF_H3U5uzk55kU_CYKhOArKTr3WIyJ1Aj0UxKEG7DvE0-qtwzRgsdJBTIwom22v2ZF1BBQDrW93NL1qnQBEVJKdHJKOV"));
    }
    if (typeof item.script !== 'string' || !item.script.trim())
        throw new Error(__xT("MRg2D4_2kAwEVOog"));
    const language = item.language ?? 'stscript';
    if (!['stscript', 'javascript'].includes(language))
        throw new Error(__xT("toE0TSbNi1eesmZt"));
    return { label, language, icon: `fa-solid ${icon.trim().replace(/^fa-solid /, '')}`, script: item.script };
}
function readButtons() {
    const settings = context()?.extensionSettings;
    if (!settings)
        return [];
    const library = settings[EXT_SETTINGS_KEY];
    const saved = Array.isArray(library?.scriptButtons) ? library.scriptButtons : [];
    const seen = new Set(), buttons = [];
    for (const item of saved) {
        if (typeof item?.id !== 'string' || !UUID.test(item.id) || seen.has(item.id))
            continue;
        try {
            buttons.push({ id: item.id, ...fields(item) });
            seen.add(item.id);
        }
        catch { }
    }
    if (!library?.scriptExampleInitialized && !seen.has(EXAMPLE.id))
        buttons.push({ ...EXAMPLE });
    return buttons;
}
let activeReview;
export function closeScriptReview() {
    activeReview?.close();
    activeReview = null;
}
function confirmJavaScript(button) {
    if (activeReview)
        return Promise.resolve(false);
    return new Promise(resolve => {
        const dialog = element('dialog', 'stcj-script-dialog stcj-script-review');
        const code = element('textarea', '');
        code.readOnly = true;
        code.value = button.script;
        code.setAttribute('aria-label', __xT("6rCfJQUzvEuZ22Yx4WA2i7HPuWuFWpQ8-0SUWx_c"));
        const footer = element('footer', '');
        const cancel = element('button', '', __xT("fQUUoU"));
        const allow = element('button', '', __xT("mcHZl6Y0B3xyMnwfL9w6WU"));
        cancel.autofocus = true;
        cancel.onclick = () => dialog.close();
        allow.onclick = () => dialog.close('allow');
        footer.append(cancel, allow);
        dialog.append(element('strong', '', __xT("kwldzELTne30t8zlq_EIOSSjlH6ovno8rTHHn2KDVxD") + button.label), element('div', '', __xT("xvDabrazUPz9L1NjskHVGo4re0GgcLCQxftPexzImts_BW8Nnp2XIR-r52NJPqxfir1JgFhQoYSWZiMFsF4fjQWQtuIx_9CThIHSgxS0sVCTZ5vtU04mqssjeD98vwJ5qHT")), code, footer);
        dialog.onclose = () => {
            const current = activeReview === dialog;
            if (current)
                activeReview = null;
            dialog.remove();
            resolve(current && dialog.returnValue === 'allow');
        };
        document.body.append(dialog);
        dialog.showModal();
        activeReview = dialog;
    });
}
function showTrust(badge, trusted) {
    badge.dataset.state = trusted ? 'trusted' : 'pending';
    badge.textContent = trusted ? __xT("pEJg250cyewe0vUxzX9LxD") : __xT("pEJg250cyewe0hqqo8rGWa");
}
async function run(id, options) {
    const button = readButtons().find(item => item.id === id);
    if (!button)
        throw new Error(__xT("Tqzba1GB4W8do7PPmgu"));
    const ctx = context();
    if (button.language === 'javascript') {
        const current = () => context()?.extensionSettings?.[EXT_SETTINGS_KEY]?.scriptButtons?.find(b => b?.id === id);
        const entry = current();
        if (!entry)
            throw new Error(__xT("wfcvJeOyPlFwSw"));
        if (entry.trusted !== true) {
            if (!await confirmJavaScript(button))
                return;
            if (entry !== current() || entry.script !== button.script || entry.language !== 'javascript')
                throw new Error(__xT("MDEM69uJLOX7yoFeKdnAkBb415avBD"));
            entry.trusted = true;
            ctx.saveSettingsDebounced();
            const badge = globalThis.document?.getElementById?.('stcj-trust-' + id);
            if (badge)
                showTrust(badge, true);
        }
        const AsyncFunction = Object.getPrototypeOf(async function () { }).constructor;
        return new AsyncFunction('ctx', '"use strict";\n' + button.script)(context());
    }
    if (typeof ctx?.executeSlashCommandsWithOptions !== 'function')
        throw new Error(__xT("-_zpvhnQcmiPFEf3gR_MOjSjUs6nvDK8XVvnnJ3D-xD"));
    const script = button.script.trim();
    if (script.startsWith('/stcj-replace-selection'))
        return runSelectionCommand(ctx, script, options);
    return ctx.executeSlashCommandsWithOptions(button.script, { handleParserErrors: false });
}
export function listScriptButtons() {
    return readButtons().map(({ id, label, icon, script, language }) => ({
        requiresSelection: language !== 'javascript' && script.trimStart().startsWith('/stcj-replace-selection'),
        type: 'script', id, label, icon, execute: async (options) => run(id, options),
    }));
}
function appendButtons(current, incoming) {
    const ids = new Set(current.map(item => item.id));
    return current.concat(incoming.map(item => {
        let id = item.id;
        if (typeof id !== 'string' || !UUID.test(id) || ids.has(id)) {
            const uuid = context()?.uuidv4;
            id = typeof uuid === 'function' ? uuid() : crypto.randomUUID();
            if (!UUID.test(id) || ids.has(id))
                throw new Error(__xT("sX1rnBz7qLtDYmwu3CJIMelJhHb92w"));
        }
        ids.add(id);
        return { ...item, id };
    }));
}
function asJson(buttons) {
    return JSON.stringify({ version: 1, buttons }, null, 2);
}
function element(tag, className, text = '') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}
export function mountScriptButtons(container, register) {
    const previous = mounts.get(container);
    if (previous?.root.parentNode === container) {
        previous.register = register;
        return;
    }
    const root = element('section', 'stcj-config-card');
    const mount = { root, register };
    mounts.set(container, mount);
    const body = element('div', 'stcj-script-buttons');
    const status = element('p', 'stcj-settings-note');
    status.setAttribute('role', 'status');
    root.append(element('h3', '', __xT("WMYigqicwta")), element('p', 'stcj-settings-note', __xT("LO90sNxMEEld565adirTGnTYfWZC2J3nS_9Hc8sMXWzRKN5nGh40rELEZwo75R1eJ1H")), body, status);
    container.append(root);
    function button(row, text, handler) {
        const node = element('button', 'stcj-mini-btn', text);
        node.type = 'button';
        node.addEventListener('click', async () => {
            const feedback = node.closest('dialog.stcj-script-dialog')?.querySelector('[role="status"]') || status;
            feedback.textContent = '';
            node.disabled = true;
            try {
                await handler();
            }
            catch (error) {
                feedback.textContent = error.message || __xT("2sgXfNi2zIL");
            }
            finally {
                node.disabled = false;
            }
        });
        row.append(node);
        return node;
    }
    function tools() {
        const row = element('div', 'stcj-editor-tools');
        body.append(row);
        return row;
    }
    function save(buttons) {
        const ctx = context();
        if (!ctx?.extensionSettings || typeof ctx.saveSettingsDebounced !== 'function')
            throw new Error(__xT("eAajtVLVgn9CZjrbs7a"));
        if (asJson(buttons).length > MAX_JSON)
            throw new Error(__xT("UEs6wgZXv00zCBQxP1UqiqBPD18du0ZSYTGtuuZh"));
        const settings = ctx.extensionSettings[EXT_SETTINGS_KEY] ??= {};
        const approved = new Map((Array.isArray(settings.scriptButtons) ? settings.scriptButtons : [])
            .filter(b => b?.trusted === true && b.language === 'javascript').map(b => [b.id, b.script]));
        settings.scriptButtons = buttons.map(({ trusted, ...item }) => item.language === 'javascript' && approved.get(item.id) === item.script ? { ...item, trusted: true } : item);
        settings.scriptExampleInitialized = true;
        ctx.saveSettingsDebounced();
        showList();
        mount.register?.();
    }
    function tool(parent, title, icon, handler) {
        const node = button(parent, '', handler);
        node.title = title;
        node.setAttribute('aria-label', title);
        node.append(element('i', 'fa-solid fa-' + icon));
        return node;
    }
    function trustedIds() {
        const entries = context()?.extensionSettings?.[EXT_SETTINGS_KEY]?.scriptButtons;
        return new Set(Array.isArray(entries) ? entries.filter(b => b?.trusted === true).map(b => b.id) : []);
    }
    function showList() {
        const trusted = trustedIds();
        body.replaceChildren();
        const controls = tools();
        button(controls, __xT("IzwEz4-Y2mu"), () => edit()).classList.add('stcj-primary');
        button(controls, __xT("fppo88hrxSW4BrXn-iT"), () => transfer(false));
        const buttons = readButtons();
        button(controls, __xT("fpPT88hrxSW4BrXn-iT"), () => transfer(true)).disabled = !buttons.length;
        const list = element('div', 'stcj-script-list');
        body.append(list);
        for (const item of buttons) {
            const row = element('div', 'stcj-script-row');
            const title = button(row, '', () => edit(item));
            const badge = element('span', 'stcj-status-pill', 'STscript');
            if (item.language === 'javascript') {
                badge.id = 'stcj-trust-' + item.id;
                showTrust(badge, trusted.has(item.id));
            }
            title.append(element('span', 'stcj-script-label', item.label), badge);
            title.classList.add('stcj-script-name');
            title.title = item.label;
            tool(row, __xT("q5PVYw"), 'play', () => run(item.id));
            tool(row, __xT("_Ha7yD"), 'pen', () => edit(item));
            const more = element('div', 'stcj-script-more');
            more.hidden = true;
            const toggle = tool(row, __xT("LzxsztX4d7q"), 'ellipsis', () => {
                more.hidden = !more.hidden;
                toggle.setAttribute('aria-expanded', String(!more.hidden));
            });
            button(more, __xT("32QiOa"), () => save(appendButtons(readButtons(), [{ ...item, label: item.label.slice(0, 75) + __xT("EQ4-Xdjd") }])));
            button(more, __xT("gknbOU"), () => transfer(true, [item]));
            button(more, __xT("Dk5BIa"), () => {
                body.replaceChildren(element('p', 'stcj-settings-note', __xT("EWW2ZVT-") + item.label + __xT("Z3SnYTV1TfYGwu6zkMfRPi3c_d0IJy0o0EXUsU")));
                const confirm = tools();
                button(confirm, __xT("bCTMBLt-sLc"), () => save(readButtons().filter(entry => entry.id !== item.id)));
                button(confirm, __xT("fQUUoU"), showList);
            });
            row.append(more);
            list.append(row);
        }
    }
    function field(title, value, multiline = false) {
        const label = element('label', 'stcj-setting-copy', title);
        const input = element(multiline ? 'textarea' : 'input', multiline ? 'stcj-config-json' : 'text_pole');
        input.value = value;
        input.spellcheck = false;
        if (multiline)
            input.rows = 7;
        label.append(input);
        body.append(label);
        return input;
    }
    function edit(item) {
        const dialog = element('dialog', 'stcj-script-dialog');
        dialog.innerHTML = '<header><strong></strong></header>' + __xT("K7StBs6JIS3_a-_RfxFcJZhZnsTLpi1gK2l14YpG0UIGj4i8jb8nLlg3tv1-G9LK-bx7FaVwojDaTgiBsEvywzHEklNoHOb98uwxHYXfQ7C23fasILeYHlKB3lTowZdoabZpE6u-XCBU00mrz-LDGqhqJcZzA3mD9ISDzWylBpFksB3Axll2qtvaxxabtJfx9mmoAb5h-lChnIaXYDkbEq3zKGx_Rjxyvbl8yzpgSFRuKQsNIuVOMfhVjwudEFTWs6sD_zBykA34x9Yn1zRHAIU7gUU") + __xT("L84VDYqE_p_Nwb9EYIXiB5Rsn-mLX5gDHkh5rrE63jVep-teOOr0x5O2_RxTxwNax06kyn5wc4bTiqXmIgFAUKLNwxusnbqLPp-pahwXS569xIgtu8zqvgcld3cKwLdDgSraqr8lh68B8E-pT_pqbho4KDi6HXixnceYjh7St_x5DKJ_DigSQ6MI_oE_rSef_5_Jqbvzb2SCASqtpep4sQgNbwT1c04NZRg_jLB2iQObu1EkciHjFQVuXSCB9EjVnEMSB0nlGGdiY_WDkhPNShsnhC7Afb9drwpyxvJMVXcV2QLCiqhUvDwsMRQKNlvsuSiY6mJlx7-HImACH4tD1tgv53EvNmmc7qcBY1Z30SCQ0hYmXtyvecxFFDqoVnrjRdh5oa") + __xT("zgs1l5Y_9nS9iVsocTxZgbyiM9gT-xrN9B7rNgZ0OQtWYFSjAAd2OI1v0XObFHa9ISz2KexHsJMMGnbXncwV2PNQgz0VWPy0a3x2R9Id0y2Ak5NH9ImoTPealZkOz0c2FP46NFwR79EV-3BdCncETIOCrPAaXtFDZSqoMLjjSjRMmn6L4smxgZtVsWCxmBHw2cwSGbiIpf1gmZ6DjIHI874jl0LT-tr8SjmmbN3wF5YcKWb1kwxIpVK94dD") +
            '<footer><span role="status"></span></footer>';
        const [header, codeHeader] = dialog.querySelectorAll('header');
        header.firstChild.textContent = item ? __xT("BCcy_g-Y2mu") : __xT("IzwEz4-Y2mu");
        const label = dialog.querySelector('input');
        const language = dialog.querySelector('select');
        const script = dialog.querySelector('textarea');
        label.value = item?.label || '';
        script.value = item?.script || '';
        language.value = item?.language || 'stscript';
        language.onchange = () => {
            const js = language.value === 'javascript';
            script.placeholder = js ? 'toastr.info("Hello");' : '/echo Hello';
            dialog.querySelector('small').textContent = js ? __xT("2oSjfrE3qmhXmRlK_y_c_HWvA5t0t_Okq-x6BH0-UwuG1R2EzGZtnUiVyRRNgXe2G8sDQLA2AmquLhxhUW7rHsY_I3zOrugOf7uDV9bBOvV") : __xT("CSm-4znUAOtD4i55ew_CYPFOGZMirQPIdM1xj0VxMEk2DSnsQCVfe0xDx70kJhiYr2vNZF4Bu2nmWNUQsDnBQQWokHovJaoo");
        };
        language.onchange();
        tool(codeHeader, __xT("Bky6ELk2zRhb5gwuVY-N7a"), 'expand', () => dialog.classList.toggle('is-wide'));
        const controls = dialog.querySelector('footer');
        button(controls, __xT("fQUUoU"), () => dialog.close());
        button(controls, __xT("1mPwMD"), () => {
            const data = fields({ label: label.value, language: language.value, icon: item?.icon, script: script.value });
            const buttons = readButtons();
            if (!item)
                save(appendButtons(buttons, [data]));
            else {
                const index = buttons.findIndex(entry => entry.id === item.id);
                if (index < 0)
                    throw new Error(__xT("Tqzba1GB4W8do7PPmgu"));
                buttons[index] = { ...data, id: item.id };
                save(buttons);
            }
            dialog.close();
        });
        dialog.onclose = () => dialog.remove();
        root.append(dialog);
        dialog.showModal();
        label.focus();
    }
    function transfer(exporting, entries = readButtons()) {
        body.replaceChildren();
        const text = field(exporting ? __xT("mTPvoK_0l11u44Oej5DggVfZhJR9RG2h") : __xT("TfMCJXgP6FOZ22Yx3rA6imLPD18gKJV_pN_KMdTM"), '', true);
        const controls = tools();
        button(controls, __xT("f5pJRa"), showList);
        if (exporting) {
            text.readOnly = true;
            text.value = asJson(entries);
            const url = URL.createObjectURL(new Blob([text.value], { type: 'application/json' }));
            const link = element('a', '');
            link.href = url;
            link.download = 'stcj-script-buttons.json';
            body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            return;
        }
        const file = element('input', '');
        file.type = 'file';
        file.accept = '.json,application/json';
        file.hidden = true;
        controls.append(file);
        button(controls, __xT("35IoJXSSBCz"), () => file.click());
        file.addEventListener('change', async () => {
            const selected = file.files[0];
            if (!selected)
                return;
            file.value = '';
            try {
                if (selected.size > MAX_JSON * 4)
                    throw new Error(__xT("sH-TfkjEzHV"));
                const json = await selected.text();
                if (!body.contains(file))
                    return;
                text.value = json;
                preview();
            }
            catch (error) {
                status.textContent = error.message;
            }
        });
        button(controls, __xT("sgj2BCkzssT"), preview);
        function preview() {
            if (text.value.length > MAX_JSON)
                throw new Error(__xT("fXpshPmrnbVpd5thuyDb3dkQoMJLgbr7yh69nD"));
            const data = JSON.parse(text.value);
            const items = Array.isArray(data) ? data : data?.version === 1 && data.buttons;
            if (!Array.isArray(items) || !items.length)
                throw new Error(__xT("JeiLUqqwQkRuOKbECSMMaj2HlPq"));
            const incoming = items.map((item, index) => {
                try {
                    const data = fields(item);
                    if (typeof item.id === 'string' && UUID.test(item.id))
                        data.id = item.id;
                    return data;
                }
                catch (error) {
                    throw new Error(`${__xT("6sFHDw")}${index + 1}${__xT("EQ45ujZx")}${error.message}`);
                }
            });
            status.textContent = '';
            body.replaceChildren(element('p', 'stcj-settings-note', `${__xT("HoRW_qt-7fD")}${incoming.length}${__xT("jF5r3LjYPb5oyPD8UZ-Ulg64s-8yx7eTFVsIP5Jd2TXOKL8RGLWML3IM9SRBUNgQZyW1mxUewK64xCP2t12gmK4fMEq")}`));
            const review = field(__xT("Jm3K2ivm6NV"), JSON.stringify(incoming, null, 2), true);
            review.readOnly = true;
            const confirm = tools();
            button(confirm, __xT("bCTMB7kzssT"), () => save(appendButtons(readButtons(), incoming)));
            button(confirm, __xT("fQUUoU"), showList);
        }
    }
    showList();
}
