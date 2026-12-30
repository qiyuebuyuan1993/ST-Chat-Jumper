import { T as __xT } from "./textTable.js?v=4.5.1";
import { PRIMARY_COUNTS, selectedChild, archivedChildren, ownChild, addChild, removeChild, clearCell, swapCells, resizePrimary, swapSlots, affectedByShrink } from "./radial-editor.js?v=4.5.1";
import { bindCanvasSwap } from "./radial-canvas-edit.js?v=4.5.1";
import { resolveWheelAppearance, createSectorIcon } from "./radial-view.js?v=4.5.1";
import { defaultRadialAppearance, normalizeRadialAppearance, normalizeRadialConfig, RADIAL_CONFIG_VERSION, RADIAL_THEMES } from "./radial-config.js?v=4.5.1";
import { MAX_TOOLBARS } from "./constants.js?v=4.5.1";
import { toolbarTarget, ACTION_TYPES, actionTypeOf, actionTypeLabel } from "./action-catalog.js?v=4.5.1";
import { getUserIcons, iconLabel, normalizeUserIcon } from "./icon-library.js?v=4.5.1";
import { iconUsage, migrateInlinePaths, newIconId, stripIconFromLibrary } from "./icon-store.js?v=4.5.1";
import { SCHEME_LIMIT, newSchemeId, readSchemeImport, mergeSchemeLibrary, schemeExport } from "./scheme-store.js?v=4.5.1";
import { qrLabel, qrPicker } from "./quick-replies.js?v=4.5.1";
import { openIconPicker } from "./icon-picker.js?v=4.5.1";
export const requiredServices = ['getButtonSettings', 'saveButtonSettings', 'refreshButtonLayout', 'getRadialConfig', 'saveRadialConfig', 'listShortcutActions', 'isShortcutActionAvailable', 'cancelRadial', 'createRadialView', 'loadFavoritesPreviewMode', 'saveFavoritesPreviewMode', 'loadIconLibrary', 'saveIconLibrary', 'onIconLibraryChange', 'iconLibraryStatus', 'loadSchemeLibrary', 'saveSchemeLibrary', 'getSchemeLibrary', 'onSchemeLibraryChange', 'schemeLibraryStatus'];
const copy = value => JSON.parse(JSON.stringify(value));
const element = (tag, className, text) => { const node = document.createElement(tag); if (className)
    node.className = className; if (text != null)
    node.textContent = text; return node; };
const COMPASS_8 = [__xT("dSzivW5AVdhqBrknsXT"), __xT("C8cPz2Q350bSrlbRghJUs2RR"), __xT("dJzivD6qVdhqBrSnsXT"), __xT("tecPz2Q35ybSrlbRwiJUs2RR"), __xT("ddzivWyAVdhqBXinsXT"), __xT("tfcPzmij5ybSrlbRwiJ9s2RR"), __xT("dMzivnK9VdhqBXhnsXT"), __xT("C_cPzmij50bSrlbRghJ9s2RR")];
const COMPASS_4 = [__xT("dSzivW5AVdhqBrknsXT"), __xT("dJzivD6qVdhqBrSnsXT"), __xT("ddzivWyAVdhqBXinsXT"), __xT("dMzivnK9VdhqBXhnsXT")];
function formatDirectionBadge(index, count) {
    if (count === 4)
        return COMPASS_4[index] || `${__xT("QuPPlJLn")}${index + 1}`;
    if (count === 8)
        return COMPASS_8[index] || `${__xT("QuPPlJLn")}${index + 1}`;
    return `${Math.round(((360 / Math.max(1, count)) * index) % 360)}${__xT("tRujrCzoBsocZU")}${index + 1}`;
}
export function createFeature({ dependencies }) {
    let detachObserver = null;
    function destroyRadialSettings() { detachObserver?.(); detachObserver = null; }
    function mountRadialSettings(container) {
        destroyRadialSettings();
        const config = dependencies.getRadialConfig();
        const dialog = container.closest('dialog');
        let activePage = null, mounted = true;
        const visible = id => mounted && activePage === id;
        let themeSelect;
        let menuId = 'main', slotIndex = -1, subMenuId = null, subSlotIndex = -1;
        let pendingCount = null;
        let previewZoom = 100, clipboardSlot = null, centerSelected = false;
        const undo = new Map(), historyStack = [], redoStack = [], previews = [];
        container.classList.add('stcj-radial-settings');
        const status = dialog?.querySelector('#stcj-settings-save-state') || element('p', 'stcj-editor-status', __xT("cbUjnP51xXsZ2NMxKZYHz0Xt3GImuUZ1zGIzouEK"));
        status.setAttribute('role', 'status');
        function syncPanelThemeUI() {
            if (!dialog)
                return;
            dialog.dataset.panelTheme = config.panelTheme;
            if (themeSelect)
                themeSelect.value = config.panelTheme;
            dialog.querySelectorAll('[data-panel-theme-btn]').forEach(btn => {
                const active = btn.dataset.panelThemeBtn === config.panelTheme;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', String(active));
            });
        }
        syncPanelThemeUI();
        dialog?.querySelectorAll('[data-panel-theme-btn]').forEach(btn => {
            btn.addEventListener('click', () => { config.panelTheme = btn.dataset.panelThemeBtn; syncPanelThemeUI(); save(__xT("DXg_E7LnAQTYCUFvx50oAgQORbq"), { preview: false }); });
        });
        function recordSnapshot(reason) {
            historyStack.push({ menus: copy(config.menus), appearance: copy(config.appearance), radius: config.radius, menuId, slotIndex, subMenuId, subSlotIndex, reason });
            if (historyStack.length > 30)
                historyStack.shift();
            redoStack.length = 0;
        }
        function applyHistoryEntry(entry, message) {
            if (!entry)
                return;
            config.menus = copy(entry.menus);
            config.appearance = copy(entry.appearance);
            config.radius = entry.radius;
            menuId = config.menus.some(m => m.id === entry.menuId) ? entry.menuId : 'main';
            subMenuId = config.menus.some(m => m.id === entry.subMenuId && m.id !== 'main') ? entry.subMenuId : (config.menus.find(m => m.id !== 'main')?.id || null);
            slotIndex = Math.max(-1, Math.min(entry.slotIndex ?? -1, mainMenu().items.length - 1));
            subSlotIndex = Math.max(-1, Math.min(entry.subSlotIndex ?? -1, (activeSubmenu()?.items.length || 0) - 1));
            pendingCount = null;
            save(message);
            renderEditor();
            renderAppearance();
        }
        function performUndo() {
            if (!historyStack.length)
                return;
            const prev = historyStack.pop();
            redoStack.push({ menus: copy(config.menus), appearance: copy(config.appearance), radius: config.radius, menuId, slotIndex, subMenuId, subSlotIndex, reason: prev.reason });
            applyHistoryEntry(prev, `${__xT("NoaMgSCJgbq")}${prev.reason || __xT("L-VIqLHRVconSw")}`);
        }
        function performRedo() {
            if (!redoStack.length)
                return;
            const next = redoStack.pop();
            historyStack.push({ menus: copy(config.menus), appearance: copy(config.appearance), radius: config.radius, menuId, slotIndex, subMenuId, subSlotIndex, reason: next.reason });
            applyHistoryEntry(next, `${__xT("Nop1QP90gbq")}${next.reason || __xT("03bpCU")}`);
        }
        let previewFrame = 0, revision = 0;
        function cancelPendingPreview() {
            if (previewFrame)
                window.cancelAnimationFrame?.(previewFrame);
            previewFrame = 0;
        }
        function save(message, { preview = true, live = false } = {}) {
            revision++;
            dependencies.cancelRadial();
            dependencies.saveRadialConfig(config);
            status.textContent = message || __xT("Uf-6hhB7zktSddbh-kyklLZTuS9T7TTQ3r0xga");
            if (!preview || !(visible('appearance') || visible('actions')))
                return;
            if (live && window.requestAnimationFrame) {
                if (!previewFrame)
                    previewFrame = window.requestAnimationFrame(() => { previewFrame = 0; renderPreviews(); });
            }
            else
                renderPreviews();
        }
        function page(id, title, subtitle) {
            const section = element('section', 'stcj-settings-page');
            section.dataset.stcjPage = id;
            section.hidden = true;
            section.id = `stcj-page-${id}`;
            section.append(element('h2', '', title), element('p', 'stcj-page-subtitle', subtitle));
            container.append(section);
            return section;
        }
        function card(parent, title, description, proOnly = false) {
            const box = element('section', `stcj-config-card${proOnly ? ' stcj-pro-only' : ''}`);
            if (title)
                box.append(element('h3', '', title));
            if (description)
                box.append(element('p', 'stcj-settings-note', description));
            parent.append(box);
            return box;
        }
        function button(parent, text, handler, className = '') {
            const b = element('button', className, text);
            b.type = 'button';
            b.addEventListener('click', handler);
            parent.append(b);
            return b;
        }
        function field(parent, label, { type = 'text', value, choices, min, max, step = 1, hint, onChange, live = false, disabled = false, aria = label, proOnly = false }) {
            const row = element('label', `stcj-setting-row${proOnly ? ' stcj-pro-only' : ''}`);
            const text = element('span', 'stcj-setting-copy');
            text.append(element('span', '', label));
            if (hint)
                text.append(element('small', '', hint));
            row.append(text);
            const control = element('span', 'stcj-setting-control');
            let input;
            if (choices) {
                input = element('select');
                for (const [v, title] of choices) {
                    const option = element('option', '', title);
                    option.value = v;
                    input.append(option);
                }
                input.value = String(value);
            }
            else {
                input = element('input');
                input.type = type;
                if (type === 'checkbox')
                    input.checked = !!value;
                else
                    input.value = value ?? '';
            }
            input.disabled = disabled;
            input.setAttribute('aria-label', aria);
            if (min != null) {
                input.min = min;
                input.max = max;
                input.step = step;
            }
            if (type === 'text')
                input.maxLength = 40;
            const output = type === 'range' || type === 'color' ? element('output', '', value) : null;
            input.addEventListener(live ? 'input' : 'change', () => {
                if (!input.checkValidity()) {
                    input.reportValidity();
                    return;
                }
                const v = type === 'checkbox' ? input.checked : ['range', 'number'].includes(type) ? Number(input.value) : input.value;
                if (output)
                    output.textContent = v;
                onChange(v, input);
            });
            control.append(input);
            if (output)
                control.append(output);
            row.append(control);
            parent.append(row);
            return input;
        }
        function mainMenu() { return config.menus.find(m => m.id === 'main') || config.menus[0]; }
        function currentMenu() { return config.menus.find(m => m.id === menuId) || mainMenu(); }
        function activeSubmenu() { return selectedChild(config, slotIndex); }
        function appearance(targetMenu = currentMenu()) { return normalizeRadialAppearance(targetMenu?.appearance || config.appearance); }
        function selectMenu(id, nextSlot = 0) {
            if (id === 'main') {
                menuId = 'main';
                subSlotIndex = -1;
            }
            else {
                const parent = /^parent:\d+$/.test(id) ? Number(id.slice(7)) : -1;
                const linked = selectedChild(config, parent);
                if (!linked)
                    return;
                slotIndex = parent;
                menuId = linked.id;
                subMenuId = linked.id;
                subSlotIndex = nextSlot;
            }
            renderEditor();
            renderAppearance();
            renderPreviews();
        }
        function toolbarLayouts() {
            return Array.from({ length: MAX_TOOLBARS }, (_, index) => dependencies.getButtonSettings(index));
        }
        function pickIcon(item, followLabel, onPick, title) {
            openIconPicker({
                host: dialog || container, current: item.iconId || '', appearance: appearance(mainMenu()), followLabel, title,
                iconUsage: id => iconUsage(config, id, dependencies.getSchemeLibrary()) + toolbarLayouts().flat().filter(b => b.iconId === id).length,
                saveIcons: list => dependencies.saveIconLibrary(list),
                onApply: id => { if (id !== (item.iconId || '') || item.iconPath)
                    onPick(id); },
                onIconDeleted: id => clearIconRefs(id),
            });
        }
        function iconRow(parent, item, followLabel, onPick) {
            const row = element('div', 'stcj-setting-row stcj-icon-row');
            const copyBox = element('span', 'stcj-setting-copy');
            copyBox.append(element('span', '', __xT("gQJrtw")));
            row.append(copyBox);
            const control = element('span', 'stcj-setting-control');
            const a = appearance(mainMenu());
            const current = item.iconPath ? __xT("82C1rG7RTbMXaP5QOJHiJsMk") : item.iconId ? (iconLabel(item.iconId) || item.iconId) : followLabel;
            const open = button(control, '', () => pickIcon(item, followLabel, onPick), 'stcj-mini-btn stcj-icon-pick-btn');
            const preview = element('span', 'stcj-icon-tile-preview is-small');
            preview.style.background = a.surface;
            preview.style.color = a.text;
            preview.style.borderColor = a.border;
            const icon = item.iconId || item.iconPath ? createSectorIcon({ iconId: item.iconId, iconPath: item.iconPath }) : null;
            if (icon)
                preview.append(icon);
            open.append(preview, element('span', '', __xT("35IoJlYNw3U")));
            open.title = `${__xT("w1mPXIZx")}${current}`;
            open.setAttribute('aria-label', `${__xT("nRL_YQQhWGanB0VqPrjRba")}${current}`);
            open.setAttribute('aria-haspopup', 'dialog');
            row.append(control);
            parent.append(row);
            return open;
        }
        function clearIconRefs(id) {
            toolbarLayouts().forEach((buttons, index) => {
                if (!buttons.some(b => b.iconId === id))
                    return;
                for (const b of buttons)
                    if (b.iconId === id)
                        delete b.iconId;
                dependencies.saveButtonSettings(buttons, index);
            });
            dependencies.refreshButtonLayout();
            const library = dependencies.getSchemeLibrary();
            if (stripIconFromLibrary(library, id))
                dependencies.saveSchemeLibrary(library).catch(error => { status.textContent = `${__xT("KTHrVKzftcI-byNjPbqKRHlGBNvFuQJh")}${error.message || error}`; });
            if (!iconUsage(config, id)) {
                renderEditor();
                renderPreviews();
                return;
            }
            change(__xT("QpNtEAVXQ6y8ZTGKyHV"), () => {
                const each = menus => { for (const m of menus || [])
                    for (const i of m.items || [])
                        if (i.iconId === id)
                            delete i.iconId; };
                each(config.menus);
                for (const s of config.schemes || [])
                    each(s.menus);
                if (config.appearance.centerIconId === id)
                    delete config.appearance.centerIconId;
            });
        }
        function stepSlot(delta) {
            centerSelected = false;
            slotIndex = ((slotIndex < 0 ? 0 : slotIndex) + delta + mainMenu().items.length) % mainMenu().items.length;
            subSlotIndex = -1;
            menuId = 'main';
            renderEditor();
            renderAppearance();
            renderPreviews();
        }
        function menuPicker(parent, aria = __xT("BCcy_wAE42c")) {
            const choices = [['main', __xT("v2uR-E2-d7q")], ...mainMenu().items.flatMap((item, i) => item.submenu ? [[`parent:${i}`, `${__xT("6sFHDw")}${i + 1}${__xT("QOqFP4ZCWYL0Pn0PN2z")}`]] : [])];
            return field(parent, __xT("BonwBCxzlIw"), { choices, value: menuId === 'main' ? 'main' : `parent:${slotIndex}`, aria, onChange: id => selectMenu(id, 0) });
        }
        function change(reason, mutate) {
            const before = { menus: copy(config.menus), appearance: copy(config.appearance), radius: config.radius };
            const previousRedo = redoStack.slice();
            recordSnapshot(reason);
            try {
                mutate();
            }
            catch (error) {
                Object.assign(config, before);
                historyStack.pop();
                redoStack.splice(0, redoStack.length, ...previousRedo);
                status.textContent = error.message;
                return;
            }
            pendingCount = null;
            save();
            renderEditor();
            renderAppearance();
        }
        function mutateSelected(reason, mutate) {
            change(reason, () => {
                const menu = subSlotIndex >= 0 ? ownChild(config, slotIndex) : mainMenu();
                if (subSlotIndex >= 0) {
                    menuId = menu.id;
                    subMenuId = menu.id;
                }
                mutate(menu.items[subSlotIndex >= 0 ? subSlotIndex : slotIndex], menu);
            });
        }
        function swapCanvas(from, to) {
            const menuOf = cell => cell.tier === 'sub' ? selectedChild(config, cell.parent) : mainMenu();
            const target = menuOf(to);
            if (!target || !menuOf(from) || to.index < 0 || to.index >= target.items.length)
                return;
            if (from.tier === to.tier && from.index === to.index && from.parent === to.parent)
                return;
            change(from.tier === to.tier ? __xT("iQ5Rh8l2_ZxxyM6F") : __xT("kNSOhfl2_ZxxyM6F"), () => {
                if (!swapCells(config, from, to, config.editorPrefs.linkChildren))
                    throw new Error(__xT("tq-zhL6xw_3dCBowRmcwT2_HhDA3MsmbINb8GrV5"));
                centerSelected = false;
                if (to.tier === 'sub') {
                    slotIndex = to.parent;
                    subSlotIndex = to.index;
                    menuId = subMenuId = selectedChild(config, to.parent).id;
                }
                else {
                    slotIndex = to.index;
                    subSlotIndex = -1;
                    menuId = 'main';
                    subMenuId = mainMenu().items[to.index]?.submenu || subMenuId;
                }
            });
            const focused = previews.find(p => p.canvas.closest('[data-stcj-page="actions"]'));
            focused?.canvas.querySelector(`[data-edit-tier="${to.tier}"][data-edit-index="${to.index}"]${to.tier === 'sub' ? `[data-edit-parent="${to.parent}"]` : ''}`)?.focus();
        }
        function setEditorPref(key, value, message) {
            config.editorPrefs = { ...config.editorPrefs, [key]: value };
            save(message);
        }
        function preview(parent, pageId) {
            const box = card(parent, __xT("gcuUDeCdFfBeky1P"), __xT("jNYdbKqqxF2n5Z00lAn6dGRTVDOwpASl-s89GcLiuBLc7Of51sWioGjCKxUS2soJbqYPuCcE-DdBlYiFDqfUlJUTt6pV5b-UHUd7Wtlrme1koNU97bTlIYr7AFOa_3_t9vfHK--_7eBm4sDbGMXrELS1NT_PUts_yoOGu6uHiiBCKcYsU6iElhiwZX83XQQLRG4HbhoN8feAocr7fYRd2XRpUdPVJCbnDc0f7gCi"));
            box.classList.add('stcj-preview-card');
            const canvasToolbar = element('div', 'stcj-canvas-toolbar');
            const zoomOutBtn = button(canvasToolbar, __xT("HAD"), () => { previewZoom = Math.max(75, previewZoom - 10); fitPreviews(); }, 'stcj-canvas-tool-btn');
            zoomOutBtn.setAttribute('aria-label', __xT("6ltf7hvm6NV"));
            const zoomResetBtn = button(canvasToolbar, '100%', () => { previewZoom = 100; fitPreviews(); }, 'stcj-canvas-zoom-label');
            zoomResetBtn.setAttribute('aria-label', __xT("yVJzSWkE5-O1sD3s"));
            const zoomInBtn = button(canvasToolbar, '+', () => { previewZoom = Math.min(130, previewZoom + 10); fitPreviews(); }, 'stcj-canvas-tool-btn');
            zoomInBtn.setAttribute('aria-label', __xT("Sc9Rzivm6NV"));
            const modeBar = element('div', 'stcj-canvas-modes');
            const linkBtn = button(modeBar, '', () => setEditorPref('linkChildren', !config.editorPrefs.linkChildren, config.editorPrefs.linkChildren ? __xT("h5LsIFkPmA3z51WPzvp1JEB9LFKaSEJFJJwtLh37UcROHUHAB2WeR30b") : __xT("sGF-5-HQBibwe9U3lh9mn09UuXwFdcd1puJ781_4YFYMuvoOR24NzU")), 'stcj-canvas-mode-btn');
            linkBtn.title = __xT("ZTaU9v6thAz0S2-hpjADR7l9Rq_HYBHMRAyGKUhq9I9YB7P990X3KBsroSpvh7hMYWBkU0ff5WFPBMTKZBZz4ky3RzMViRKowOGcekRWGNOphw");
            const viewSeg = element('div', 'stcj-canvas-segment');
            viewSeg.setAttribute('role', 'radiogroup');
            viewSeg.setAttribute('aria-label', __xT("iQ5RhOnboiRLU6Wb"));
            const viewBtns = [['focus', __xT("JpdFw-wwTOcUFD"), __xT("x1GnhiBC_K6YrHHLV7HrcrFOsGKY-U")], ['cascade', __xT("k2uR-ES8VND"), __xT("DXU06xBC_KFAV6Du6lME8w_rTvN1wa")]].map(([id, text, tip]) => {
                const b = button(viewSeg, text, () => setEditorPref('canvasView', id, `${__xT("zYHdz-Vcpo6YUa")}${text}`), 'stcj-canvas-mode-btn');
                b.dataset.canvasView = id;
                b.title = tip;
                b.setAttribute('role', 'radio');
                return b;
            });
            modeBar.append(viewSeg);
            box.append(modeBar);
            const canvas = element('div', 'stcj-preview-canvas stcj-edit-canvas');
            canvas.append(canvasToolbar);
            box.append(canvas);
            const indicator = element('div', 'stcj-canvas-indicator');
            box.append(indicator);
            const caption = element('p', 'stcj-preview-caption');
            box.append(caption);
            previews.push({ pageId, canvas, toolbar: canvasToolbar, caption, indicator, zoomResetBtn, linkBtn, viewBtns, dispose: null });
        }
        function fitPreview(p) {
            if (!p.wheel || !visible(p.pageId))
                return;
            const available = Math.min(p.canvas.clientWidth || 330, p.canvas.clientHeight || 315) - 24;
            const fit = Math.max(40, Math.min(available / 3.2, p.radius));
            const scale = Math.max(32, fit * previewZoom / 100) / p.radius;
            p.wheel.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)})`;
            p.zoomResetBtn.textContent = `${previewZoom}%`;
        }
        function fitPreviews() { previews.forEach(fitPreview); }
        function renderPreviews() {
            cancelPendingPreview();
            if (!visible('actions') && !visible('appearance'))
                return;
            const main = mainMenu(), sub = activeSubmenu(), mainA = appearance(main);
            for (const p of previews) {
                if (!visible(p.pageId))
                    continue;
                p.dispose?.();
                const { linkChildren, canvasView } = config.editorPrefs, cascadeView = canvasView === 'cascade';
                if (p.linkBtn) {
                    p.linkBtn.textContent = `${__xT("09qVW54cIPakqnrGo4IDwvtk")}${linkChildren ? __xT("Hkb4Rw") : __xT("OtljIU")}`;
                    p.linkBtn.setAttribute('aria-pressed', String(linkChildren));
                    p.linkBtn.classList.toggle('is-active', linkChildren);
                }
                p.viewBtns?.forEach(b => { const on = b.dataset.canvasView === canvasView; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', String(on)); });
                const radius = config.radius * mainA.scale / 100;
                const view = dependencies.createRadialView({
                    menu: main, appearance: resolveWheelAppearance(config, main, radius), radius,
                    selected: slotIndex, submenu: !cascadeView && sub?.items.length ? sub : null,
                    cascade: cascadeView ? main.items.map((_, i) => selectedChild(config, i)).map((m, i) => m && { parentIndex: i, menu: m, appearance: resolveWheelAppearance(config, m, radius) }).filter(Boolean) : null,
                    onCascadeChoose: (parent, i) => { centerSelected = false; slotIndex = parent; subSlotIndex = i; menuId = subMenuId = selectedChild(config, parent).id; pendingCount = null; renderEditor(); renderAppearance(); renderPreviews(); },
                    subAppearance: sub ? resolveWheelAppearance(config, sub, radius) : null,
                    subSelected: subSlotIndex, parentIndex: slotIndex, activeTier: subSlotIndex >= 0 ? 'sub' : 'main', preview: true,
                    onChoose: i => { centerSelected = false; slotIndex = i; subSlotIndex = -1; menuId = 'main'; subMenuId = main.items[i]?.submenu || null; pendingCount = null; renderEditor(); renderAppearance(); renderPreviews(); },
                    onSubChoose: i => { centerSelected = false; subSlotIndex = i; menuId = sub.id; subMenuId = sub.id; renderEditor(); renderAppearance(); renderPreviews(); },
                    onCenter: () => { centerSelected = true; slotIndex = -1; subSlotIndex = -1; menuId = 'main'; pendingCount = null; renderEditor(); renderAppearance(); renderPreviews(); },
                });
                Object.assign(view.element.style, { position: 'absolute', left: '50%', top: '50%' });
                p.wheel = view.element;
                p.radius = radius;
                fitPreview(p);
                p.canvas.replaceChildren(view.element, ...(p.toolbar ? [p.toolbar] : []));
                const centerNode = view.element.querySelector('.stcj-radial-center');
                if (centerNode) {
                    centerNode.classList.toggle('is-selected', centerSelected);
                    centerNode.title = __xT("bzZHEVi5nWM3q41QksOofcEf");
                }
                const editGroups = [['main', view.buttons, null], ['sub', view.subButtons, slotIndex], ...(view.cascadeGroups || []).map(g => ['sub', g.buttons, g.parentIndex])];
                for (const [tier, buttons, parent] of editGroups)
                    (buttons || []).forEach((b, i) => {
                        b.dataset.editTier = tier;
                        b.dataset.editIndex = String(i);
                        if (parent != null)
                            b.dataset.editParent = String(parent);
                        b.setAttribute('aria-keyshortcuts', 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown');
                        b.title += __xT("SfEnhP4cOIP2O33UCoBy2ko2QuPKXXePT15gThyXQ66RlU");
                    });
                p.dispose = bindCanvasSwap(p.canvas, swapCanvas, () => { status.textContent = __xT("E_ZEhNLSgglbr3FeUz-F8VJ4AkVCfw"); });
                p.indicator.textContent = slotIndex < 0 ? __xT("h8FK7mEEC8U_qAPRPExrZm4595jr9QGq3r0xga") : `${__xT("6sFHDw")}${slotIndex + 1}${__xT("DrXOtw")}${subSlotIndex >= 0 ? __xT("QOxvv_hrzyUqchyhkxT") + (subSlotIndex + 1) : ''}`;
                p.caption.textContent = `${__xT("Vhq7IdLn")}${main.items.length}${__xT("EQT5yanh")}${sub ? __xT("3BNP250cKoumrIc3FEpreU") + sub.items.length + __xT("cf0qQZv2qhQxyM6F") : ''}`;
            }
        }
        const triggerPage = page('triggers', __xT("WfmLmYVwflQa3w"), __xT("CR2kdTR7crrYq1XXRqFtHarYLN5ubcd1vrUsaNcmsrMYorJ_q05S0FNQkHxHOV8eno-Gfv2Ji7ACvU"));
        const triggerFields = [];
        function syncTriggers() {
            triggerFields.forEach(([input, key]) => {
                if (input.type === 'checkbox')
                    input.checked = config[key];
                else
                    input.value = config[key];
            });
        }
        function trigger(parent, label, key, options = {}) {
            const input = field(parent, label, { type: typeof config[key] === 'boolean' ? 'checkbox' : typeof config[key] === 'number' ? 'number' : 'text', ...options, value: config[key], onChange: v => {
                    config[key] = v;
                    save(undefined, { preview: false });
                    config[key] = dependencies.getRadialConfig()[key];
                } });
            triggerFields.push([input, key]);
            return input;
        }
        function buildTriggers() {
            const sharedCard = card(triggerPage, __xT("fUB_9FVwCR5aFw"), __xT("Rgiwn8oqq7CxoATRC5VgKGHoKoMa0_-sU_SsgzBP9DOiPvmTmm106pS-8SNDtHmfnfEsr881-djgUr_2s5fZiQs-DZAHCco5X6_INiphOzdYy16nZ9u"));
            trigger(sharedCard, __xT("oHyxTlRGHWfzOhPm"), 'enabled', { hint: __xT("KJzUqkKREYZv1-2VyUJ6OQZU3OkD5QE7qX3dfOJwlmZZUqFU") });
            for (const [label, key, min, max, proOnly] of [[__xT("oqP7_wBzUKKOeccnYiEohRPYKrEfXD"), 'deadZone', 16, 60, false], [__xT("R_BP4aBzUKR9OwuGYiEohRPYKrEfXD"), 'cancelDistance', 160, 500, false], [__xT("shXVoYuOy2vHC_6tJUccNFPtrGu"), 'submenuDelay', 200, 1500, true]])
                trigger(sharedCard, label, key, { min, max, proOnly });
            const deviceBar = element('div', 'stcj-device-tabs');
            deviceBar.setAttribute('role', 'tablist');
            deviceBar.setAttribute('aria-label', __xT("wMny2fxSymU"));
            triggerPage.append(deviceBar);
            const devicePanels = {};
            const coarse = !!window.matchMedia?.('(pointer: coarse)').matches;
            function showDevice(id) {
                for (const [key, panel] of Object.entries(devicePanels))
                    panel.hidden = key !== id;
                deviceBar.querySelectorAll('[data-device-tab]').forEach(b => { const on = b.dataset.deviceTab === id; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
            }
            for (const [id, text] of [['pc', __xT("LjvJi4_0Mrxr4nk9K-UZHcqBjy-kVMq4")], ['mobile', __xT("aYLTafhrnMhLBIHH-3L")]]) {
                const tab = button(deviceBar, text, () => showDevice(id), 'stcj-device-tab');
                tab.dataset.deviceTab = id;
                tab.setAttribute('role', 'tab');
                tab.setAttribute('aria-label', id === 'pc' ? __xT("8k547lYfAExrX5PI") : __xT("F3mEDvYfAExrX5PI"));
                tab.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = id === 'pc' ? 'mobile' : 'pc';
                    showDevice(next);
                    deviceBar.querySelector(`[data-device-tab="${next}"]`)?.focus();
                } });
                const panel = element('div', 'stcj-device-panel');
                panel.dataset.devicePanel = id;
                panel.setAttribute('role', 'tabpanel');
                devicePanels[id] = panel;
                triggerPage.append(panel);
            }
            devicePanels.pc.append(element('p', 'stcj-device-lead', __xT("unrpSejTUaz9pzGiQqbWhAyko2dLOGachrisNrgJ1aQ_BlvnRR2XApc3sM-RZ69xdhtSnLBjn2WRskZdIVyRAflEwZ9S4RHqpNtxgpa4EsF0QcUMLz_HDHYcBwyqX0Ba5i37XWHszXbkU_BwFxsWaK5JouxwEjwGJ2y8ya")));
            devicePanels.mobile.append(element('p', 'stcj-device-lead', __xT("6gc--Zm8p8gNGKsfeU3pmqJHSuo-HQSJyK7wa78UWRm10n6Q5YjztaVRmA1tX90usi129C6Mcj8enBWxBBwUpNCi5-l7Kw7sbhXy_RtR-_40Q1TuHH0j5HX4645IlUFtkS1GEV3YeNyBV8tV4rR6PiycamFvSH4H9noDkfvHMw81CGhcfXbnRfe1doAfTsE4L5u")));
            const keyCard = card(devicePanels.pc, __xT("i1mlYJhO"), __xT("0JuSF_CVGT03wMTQ5t3EEOw9KnBlItR6hOG6Eg4Rs4TdI-XS8PfjtujGdM_dqcY5t28wHSlN5jTlvRk1qrN2tZxlsCqn7DBmg3uX7M4fRKD28tWn"));
            trigger(keyCard, __xT("fUB_9BwAFQGM2w"), 'keyboardEnabled');
            const mods = [['alt', 'Alt'], ['ctrl', 'Ctrl'], ['shift', 'Shift'], ['altShift', 'Alt + Shift'], ['ctrlShift', 'Ctrl + Shift']];
            trigger(keyCard, __xT("kHhAnjFAX8_dpAHc"), 'keyModifier', { choices: mods, hint: __xT("z1IvUIoufPSZJEH1xREap44VPB1NS4eINKmg_v1eizhF3fv7Ras146bqQ3b33WvPyGIC3FXI") });
            const keyInput = trigger(keyCard, __xT("SxxfUe4g8v5CKf6taUccN6d1dXw"), 'key', { type: 'text', hint: __xT("uZu6gvr1YEa9lOVJBlKTqleja2pvbhPGxMs8RvRs") });
            keyInput.maxLength = 1;
            keyInput.pattern = '[a-zA-Z0-9]';
            const mouseCard = card(devicePanels.pc, __xT("ngtNLFJniHH"), __xT("jiBwxA7KcViz6573hcdD_a13d89WsZdhN0ZLATiPE8D"));
            trigger(mouseCard, __xT("cLWp62AM1q7kYqou"), 'mouseEnabled');
            trigger(mouseCard, __xT("wMny2JxD2OO"), 'mouseButton', { choices: [['2', __xT("LtYSIU")], ['1', __xT("6mMSIU")], ['3', __xT("UQtu3OoyfeD")], ['4', __xT("UQtu3Ooyf8D")]] });
            trigger(mouseCard, __xT("xuUYNuV-6N6M2w"), 'modifier', { choices: [...mods, ['none', __xT("2bsJJfEy1D3GZC0LUAz")]] });
            trigger(mouseCard, __xT("vvMoERIhkbkSrUXREXJRs1pR"), 'threshold', { min: 8, max: 100, proOnly: true });
            trigger(mouseCard, __xT("cLWp69vmZxVEyhWt"), 'mouseScope', { choices: [['chat', __xT("4nIrWaz5pCs5Qa")], ['page', __xT("Z_8uE2LzjYLSZHmbR3c")]] });
            const pcEditCard = card(devicePanels.pc, __xT("BCcy_9F32lz"), __xT("TLlkPy7CQiLzy8BK-ceFz9D3lSj5KMyVG4RHi73nqW9OlvgfQvglN81LXtbnfm4RKkGIywO0eDVMwAaWkbMkiRITAoBNbdUAMOL"));
            trigger(pcEditCard, __xT("Jh8FyvDF_oJjXmt9aTyKA0Mh_xc"), 'pcEditor', { hint: __xT("VcQA3DRvbi43AmAgbpfoUU69JmmDTsr5f6gFj6ODft8D5_-Oy-CRLOB9BvV6Bb6wDr9llYqlGdHXKobS") });
            trigger(pcEditCard, __xT("Jh8Zr-Z9qlTRl3t9aTyKA0Mh_xc"), 'pcComposer', { hint: __xT("zkLDOZ2q1p_pDgziglbuDaYi8ZrLTKxSjjZFH3HLu2AeSuOM4k4Rb1he"), proOnly: true });
            const touchCard = card(devicePanels.mobile, __xT("wM6f7FJniHH"), __xT("tS9GzSVggprClI7sE1tc1z_Aed_Hn8iqTF81hyd6kgjJI02STBD6WerVvnKmsEWbBWPn8-qKm9mOky0K-Z9IMK9QgyBV1p5mIN8YWL6_uzlcrtWn"));
            trigger(touchCard, __xT("uGkNJznkjsB"), 'touchMode', { choices: [['off', __xT("OtljIU")], ['longPress', __xT("KM2AcD")], ['multiTap', __xT("14pPOU")]] });
            for (const [label, key, min, max, proOnly] of [[__xT("yMH2UQiSc-xSrUXREXJHs1fR"), 'longPress', 300, 1500, true], [__xT("xMCv2OiHemO"), 'tapCount', 2, 4, true], [__xT("34yHEkR_Di9SrUXREXJHs1fR"), 'tapInterval', 150, 700, true]])
                trigger(touchCard, label, key, { min, max, proOnly });
            trigger(touchCard, __xT("lRMCh9vmZxVEyhWt"), 'touchScope', { choices: [['chat', __xT("4nIrWaz5pCs5Qa")], ['page', __xT("Z_8uE2LzjYLSZHmbR3c")]] });
            const touchEditCard = card(devicePanels.mobile, __xT("2mkNJ9JniHH"), __xT("O6lhrdHxABy2wduXA2BapvyHJeqQglnILO0RKeeuFOA-hnpAGZ7x2PYBTG_0h3jIH7bEv9XI"));
            trigger(touchEditCard, __xT("yz1pnDMmmX-kYqou"), 'touchTwoFinger', { hint: __xT("vBV_spsL6hBcqEX4VAQ4sLdtx8EWpGz2dx-onknQJQXwtgRmbGFw0NAjxuKUYcvTxlnN-5-Z9eiVigZPbPIox7D2CwNZ0xwSMQbY9BJ_Ca_uA4Xvyi9fz4tSOuDNPXvMKOjczFsXS0rdqw") });
            showDevice(coarse ? 'mobile' : 'pc');
        }
        const appearancePage = page('appearance', __xT("0wm5_FVw4Co74U"), __xT("xJ_ftlrBqln1pUxBZc41wH38xM_mlAszSpUkm6gNMkAq_L6n32bOoouD2l9SG9lDMdv1QWsCtOcZY1aTzqsiMlU5l8AmT95B6ab8RU"));
        let appearanceControls;
        function renderAppearance() {
            if (!visible('appearance'))
                return;
            if (!appearanceControls) {
                const layout = element('div', 'stcj-config-layout');
                appearancePage.append(layout);
                appearanceControls = element('div', 'stcj-config-controls');
                layout.append(appearanceControls);
                preview(layout, 'appearance');
            }
            appearanceControls.replaceChildren();
            let menu = currentMenu();
            const appearanceParentIndex = slotIndex;
            let target;
            function beginAppearanceEdit(reason) {
                if (menu.id !== menuId || (menu.id !== 'main' && (slotIndex !== appearanceParentIndex || activeSubmenu()?.id !== menu.id))) {
                    status.textContent = __xT("3TwNRKbJuakrsPyGb7tiEF7SXZsF4WvU6doagPmEWaa5BBa7ICOCsv1Y");
                    return false;
                }
                if (menu.id !== "main" && mainMenu().items.filter(i => i.submenu === menu.id).length > 1 && config.menus.length >= 17) {
                    status.textContent = __xT("tdUBY_SYNWYrsi6U50l9QU9AzWLvDHkAPTG2mQwxWaa5BBa7ICOCsv1Y");
                    return false;
                }
                recordSnapshot(reason);
                if (menu.id !== "main") {
                    menu = ownChild(config, slotIndex);
                    menuId = menu.id;
                    subMenuId = menu.id;
                }
                target = menu.id === "main" ? config.appearance : menu.appearance;
                return true;
            }
            const scope = card(appearanceControls, __xT("Cq6dOXKJuhGHZC0LR3c"));
            menuPicker(scope, __xT("RcOOmdA3-A_zOhPm"));
            themeSelect = field(scope, __xT("1RizShIheBqeVtaR"), { choices: [['host', __xT("xSaf3yp9aOV")], ['light', __xT("UwpB02452txjFD")], ['dark', __xT("I7lpfliheRH")]], value: config.panelTheme, onChange: v => { config.panelTheme = v; syncPanelThemeUI(); save(undefined, { preview: false }); } });
            if (menu.id !== 'main') {
                field(scope, __xT("G2z84Zv2qhHDArzT"), { type: 'checkbox', value: !!menu.appearance, hint: __xT("B8rK1bBhIL_CXNEENsdK8-lefsN4YD"), onChange: v => { if (!beginAppearanceEdit(__xT("F7xSYoFkqktnUEL8jZk_Ww")))
                        return; menu.appearance = v ? copy(config.appearance) : null; save(); renderAppearance(); renderEditor(); } });
                button(scope, __xT("npeoPqyAgh-BpQ3cbMU"), () => { if (!beginAppearanceEdit(__xT("npeoPqyAgh-BpQ3cbMU")))
                    return; menu.appearance = copy(config.appearance); save(); renderAppearance(); renderEditor(); });
            }
            target = menu.id === 'main' ? config.appearance : menu.appearance;
            const disabled = !target, a = appearance(menu);
            const palette = card(appearanceControls, __xT("_yV6t64242stiGN34zP8YpMRtiw"), disabled ? __xT("4HY3NZ7xf4a_7KrIHdz7TNtIc-0HA8jhKQ-2qurFent9BqYMGaE") : __xT("SMNdvox-oUHvwWGfQu9Hh9Ch0CReqnooe8tm3d_2AjvO7DLbiHO1KoX6OAtNPYEmMCXXP7mke7u"));
            const studioGrid = element('div', 'stcj-theme-studio');
            for (const [id, t] of Object.entries(RADIAL_THEMES)) {
                const swatchBtn = element('button', `stcj-theme-card${a.theme === id ? ' is-active' : ''}`);
                swatchBtn.type = 'button';
                swatchBtn.disabled = disabled;
                swatchBtn.dataset.themePreset = id;
                const dots = element('span', 'stcj-theme-dots');
                for (const color of [t.surface, t.highlight, t.accent, t.center]) {
                    const dot = element('i', 'stcj-theme-dot');
                    dot.style.background = color;
                    dots.append(dot);
                }
                swatchBtn.append(dots, element('strong', '', t.label));
                swatchBtn.addEventListener('click', () => {
                    if (!target)
                        return;
                    if (!beginAppearanceEdit(`${__xT("6ANupmzxwhTeR10lVpz")}${t.label}`))
                        return;
                    const preset = defaultRadialAppearance(id);
                    for (const key of ['theme', 'surface', 'highlight', 'text', 'border', 'accent', 'center'])
                        target[key] = preset[key];
                    save();
                    renderAppearance();
                    renderEditor();
                });
                studioGrid.append(swatchBtn);
            }
            palette.append(studioGrid);
            function styleField(parent, title, key, options = {}) {
                return field(parent, title, { ...options, disabled, value: a[key], onChange: (v, input) => {
                        if (!target || !beginAppearanceEdit(__xT("GCWrDAFmyxsDArzT")))
                            return;
                        target[key] = v;
                        Object.assign(target, normalizeRadialAppearance(target));
                        if (input.type !== 'checkbox')
                            input.value = target[key];
                        save(undefined, { live: true });
                    } });
            }
            function colorField(parent, title, key) {
                const value = a[key] || '#000000';
                const alpha = value.length === 9 ? Math.round(parseInt(value.slice(7), 16) / 255 * 100) : 100;
                const row = element('div', 'stcj-setting-row stcj-color-alpha-row stcj-pro-only');
                const copyBox = element('span', 'stcj-setting-copy');
                copyBox.append(element('span', '', title));
                row.append(copyBox);
                const control = element('span', 'stcj-setting-control');
                const colorInput = element('input');
                colorInput.type = 'color';
                colorInput.value = value.slice(0, 7);
                colorInput.disabled = disabled;
                colorInput.setAttribute('aria-label', title);
                const alphaInput = element('input');
                alphaInput.type = 'range';
                alphaInput.min = 0;
                alphaInput.max = 100;
                alphaInput.step = 1;
                alphaInput.value = alpha;
                alphaInput.disabled = disabled;
                alphaInput.setAttribute('aria-label', `${title}${__xT("50SayXeZ")}`);
                alphaInput.className = 'stcj-alpha-range';
                const output = element('output', '', `${alpha}%`);
                const commit = () => {
                    if (!target || !beginAppearanceEdit(__xT("GCWrDAFmyxkQpLzW")))
                        return;
                    const pct = Number(alphaInput.value);
                    output.textContent = `${pct}%`;
                    target[key] = pct >= 100 ? colorInput.value : colorInput.value + Math.round(pct / 100 * 255).toString(16).padStart(2, '0');
                    Object.assign(target, normalizeRadialAppearance(target));
                    save(undefined, { live: true });
                };
                colorInput.addEventListener('input', commit);
                alphaInput.addEventListener('input', commit);
                control.append(colorInput, alphaInput, output);
                row.append(control);
                parent.append(row);
                return colorInput;
            }
            field(palette, __xT("t5yDhexSymU"), { choices: Object.entries(RADIAL_THEMES).map(([id, t]) => [id, t.label]), value: a.theme, disabled, onChange: v => {
                    if (!beginAppearanceEdit(__xT("pH2Ln6hIvp2rX5PI")))
                        return;
                    const preset = defaultRadialAppearance(v);
                    for (const key of ['theme', 'surface', 'highlight', 'text', 'border', 'accent', 'center'])
                        target[key] = preset[key];
                    save();
                    renderAppearance();
                    renderEditor();
                } });
            styleField(palette, __xT("bMCk0Ubq-GD"), 'shape', { choices: [['ring', __xT("HoXH2JFLtQB")], ['petals', __xT("kv9Igf8AvQa")], ['solid', __xT("xMCZ-dFLtQB")]] });
            for (const [title, key] of [[__xT("cHXH21hfeRH"), 'surface'], [__xT("35dZfUJmeRH"), 'highlight'], [__xT("1gBufkdDZIq"), 'accent'], [__xT("cHXH2ffEUoU"), 'border'], [__xT("sH0Iz1lmeRH"), 'text'], [__xT("fn5dzAqMzNSQ1D"), 'center']])
                colorField(palette, title, key);
            const geometry = card(appearanceControls, __xT("haCwqYVwxQ9rva"));
            field(geometry, __xT("FQn0d-X3TbMSrUXREXJRs1pR"), { type: 'range', value: config.radius, min: 80, max: 200, live: true, onChange: v => { config.radius = v; config.cancelDistance = Math.max(config.cancelDistance, v + 40); save(undefined, { live: true }); } });
            for (const [title, key, min, max, proOnly] of [[__xT("z3qrVStTwcue0_NyH2_keU"), 'scale', 70, 130, false], [__xT("HcB5eaMepQse0_NyH2_keU"), 'innerRatio', 25, 65, true], [__xT("b21iXtA_sTse0_NyH2W1eU"), 'gap', 0, 16, true], [__xT("ohRsWMMp0E9tPXZCaIyTp8-aAwIwaYgNvMw"), 'corner', 0, 16, false], [__xT("iLDrE7ifRRBe0_NyH2W1eU"), 'rotation', -180, 180, true], [__xT("8CvVX4tndYtSrUXREXJRs1pR"), 'fontSize', 10, 20, false], [__xT("W6FIA1HE3jHtOItTPatWNS5t23u"), 'opacity', 45, 100, true], [__xT("xJuiGpYvwn9SrUXREXJRs1pR"), 'glow', 0, 30, true]]) {
                if (menu.id !== 'main' && ['rotation', 'scale', 'innerRatio'].includes(key))
                    continue;
                styleField(geometry, title, key, { type: 'range', min, max, live: true, proOnly });
            }
            button(geometry, __xT("yVJzSFNGSEzDArzT"), () => { if (!beginAppearanceEdit(__xT("yVJzSFNGSEzDArzT")))
                return; if (menu.id === 'main') {
                config.appearance = defaultRadialAppearance();
                menu.appearance = null;
            }
            else
                menu.appearance = defaultRadialAppearance(); save(); renderAppearance(); renderEditor(); });
        }
        const actionPage = page('actions', __xT("5yOZmYVwN7XVBa"), __xT("2T9NHmxQfup9L53BQuwnLnNL12J5AIH6_e1lhuZK05qKJrcU8sAYyO8WXnH18VuVk2lVaEWje7u"));
        let editor;
        const availableActions = () => dependencies.listShortcutActions().filter(action => action.type !== 'plugin' || dependencies.isShortcutActionAvailable(action));
        function renderCenterInspector() {
            const box = card(editor);
            box.dataset.centerInspector = 'true';
            const head = element('div', 'stcj-inspector-head');
            box.append(head);
            head.append(element('h3', '', __xT("rif8egRl")), element('span', 'stcj-direction-badge', __xT("bMCk0VXenHq")));
            box.append(element('p', 'stcj-settings-note', __xT("6GJS-h8rMjVOgiwhG-hCzf_1QH68z6v8dFvuSDGVHVxle7l2ZbtbuQiFhwcKDwEFF5cKnDMD93zuM320zcnhyCHLT7GJuPpCZsoQ1fscjIAovpOVFUtCP8pZL-zOVw")));
            iconRow(box, { iconId: config.appearance.centerIconId }, __xT("WvWxTrIpDBuwlBri"), iconId => change(iconId ? __xT("7wD4a8mAuP9EMVGKyHV") : __xT("gm5wrSdwGnxh90rw-oo6J4ES"), () => { if (iconId)
                config.appearance.centerIconId = iconId;
            else
                delete config.appearance.centerIconId; }));
            const symbolInput = field(box, __xT("pHKxTrIpDBuwlBri"), { value: config.appearance.centerSymbol, aria: __xT("gm5wrSdwVYhh90rw-oo6J4ES"), hint: __xT("kouZ5ayf2pw2IRYK20Bd68nPTsDBN55gjDBvmDeZijgVZLdtU-agET1P161F0NIr"), onChange: v => change(__xT("7wD4a8mAuP9EMl32Z3H"), () => { config.appearance.centerSymbol = [...String(v || '')].slice(0, 3).join('') || __xT("70H"); }) });
            symbolInput.maxLength = 6;
            button(box, __xT("qos2NMf03GH"), () => { centerSelected = false; renderEditor(); renderPreviews(); });
        }
        function renderEditor() {
            if (!visible('actions'))
                return;
            if (!editor) {
                const layout = element('div', 'stcj-config-layout stcj-actions-layout');
                actionPage.append(layout);
                preview(layout, 'actions');
                editor = element('div', 'stcj-config-controls');
                layout.append(editor);
            }
            editor.replaceChildren();
            if (slotIndex >= mainMenu().items.length)
                slotIndex = -1;
            const sub = activeSubmenu();
            if (!sub || subSlotIndex >= sub.items.length)
                subSlotIndex = -1;
            const toolbar = element('div', 'stcj-action-toolbar');
            editor.append(toolbar);
            button(toolbar, __xT("VuYbXBQ4-LO"), performUndo, 'stcj-mini-btn').disabled = !historyStack.length;
            button(toolbar, __xT("VBYbXQe95cD"), performRedo, 'stcj-mini-btn').disabled = !redoStack.length;
            const countBox = element('div', 'stcj-fixed-counts');
            toolbar.append(countBox);
            countBox.setAttribute('role', 'group');
            countBox.setAttribute('aria-label', __xT("a7v-ScpY0uirX54F"));
            for (const count of PRIMARY_COUNTS) {
                const b = button(countBox, `${count}${__xT("EQT5yanh")}`, () => {
                    if (count === mainMenu().items.length)
                        return;
                    if (count < mainMenu().items.length) {
                        pendingCount = count;
                        renderEditor();
                        return;
                    }
                    change(__xT("6LSayN9M5kQLkbuEuqtDvw"), () => resizePrimary(config, count));
                });
                b.setAttribute('aria-pressed', String(count === mainMenu().items.length));
            }
            if (!PRIMARY_COUNTS.includes(mainMenu().items.length))
                editor.append(element('p', 'stcj-settings-note', `${__xT("latu7lu_8kmcZU")}${mainMenu().items.length}${__xT("UnLVTudwmMR9L53BFcQbGUTuUWt3ii8bML2spVxjs0D0XFN_JH2syxjL_mtJPY4GlHoN8aooe7u")}`));
            if (pendingCount !== null) {
                const warning = card(editor, __xT("3tp9mj83dBJrX54F"), __xT("KR1zsflVJrF4-ZXXKMWi68rHlJbWcGjdjSv0pO5Cb9TH6Hj8Qp2pf7duA3rOxkYlGmzjSZ9vMCRCvU"));
                warning.dataset.resizeWarning = 'true';
                for (const text of affectedByShrink(config, pendingCount))
                    warning.append(element('p', '', text));
                button(warning, __xT("bCTMBLxuFHT"), () => change(__xT("voHGXN9M5kQLkbuEuqtDvw"), () => { resizePrimary(config, pendingCount); slotIndex = -1; subSlotIndex = -1; menuId = 'main'; }));
                button(warning, __xT("qos2NOxuFHT"), () => { pendingCount = null; renderEditor(); });
            }
            if (centerSelected) {
                renderCenterInspector();
                return;
            }
            const parent = mainMenu().items[slotIndex];
            if (!parent) {
                card(editor, __xT("bVw1nK72qhHkeJ0M"), __xT("vpd9yF3TWXotw5zKLM6YtPZ7cn5KueNcK7LY0FpDq4dFFtJ7iqxZ-2JsnLk74yeRfH5c4bXI"));
                return;
            }
            const isSub = subSlotIndex >= 0, menu = isSub ? sub : mainMenu(), index = isSub ? subSlotIndex : slotIndex, item = menu.items[index];
            const inspector = card(editor);
            inspector.dataset.slotInspector = 'true';
            const head = element('div', 'stcj-inspector-head');
            inspector.append(head);
            const typeName = actionTypeLabel(item);
            head.append(element('h3', '', isSub ? `${__xT("6sFHDw")}${slotIndex + 1}${__xT("LruWYg4cH5kSrX0hhGx7mQ-R")}${subSlotIndex + 1}${__xT("EQTl2SLn")}${typeName}` : `${__xT("6sFHDw")}${slotIndex + 1}${__xT("xRuCNa8x9B5cZU")}${typeName}`));
            head.append(element('span', 'stcj-direction-badge', isSub ? __xT("TCXhL4F2cvq") : formatDirectionBadge(slotIndex, mainMenu().items.length)));
            if (isSub)
                inspector.append(element('p', 'stcj-settings-note', __xT("YldcJ78hJTImxbBc-5DXTg2eiyGJZG-kKQwZ_z0eKpiWJctQGaE")));
            if (isSub)
                button(inspector, __xT("68ym2-TBN7XVBa"), () => { subSlotIndex = -1; menuId = 'main'; renderEditor(); renderAppearance(); renderPreviews(); });
            field(inspector, __xT("ymrXfJXg_2V"), { value: qrLabel(item), aria: __xT("ymrXfJXg_2V"), onChange: v => mutateSelected(__xT("GCWrDeCdFfBoYq0L"), selected => { selected.label = v || __xT("XEcUc9_x"); if (selected.action?.type === 'qr')
                    selected.qrCustomLabel = !!v; }) });
            field(inspector, __xT("vvkQCcbXB7H0kIDt6ri10w"), { type: 'checkbox', value: !!item.showLabel, aria: __xT("vvkQCcbXB7H0kIDt6ri10w"), onChange: v => mutateSelected(v ? __xT("ZoGE4eCdFfBoYq0L") : __xT("LLsCzeCdFfBoYq0L"), selected => { selected.showLabel = v; }) });
            field(inspector, __xT("vvkQCcbXB7H0kIDt1ZRHgU"), { type: 'checkbox', value: item.showIcon !== false, aria: __xT("vvkQCcbXB7H0kIDt1ZRHgU"), onChange: v => mutateSelected(v ? __xT("ZoGE4eCdFfWsYPrI") : __xT("LLsCzeCdFfWsYPrI"), selected => { selected.showIcon = v; }) });
            iconRow(inspector, item, __xT("LLnGZWbQCCBjBm3fl9ASba"), iconId => mutateSelected(iconId ? __xT("GCWrDeCdFfWsYPrI") : __xT("Ho0oWktkq-ZsYPrI"), selected => { delete selected.iconPath; if (iconId)
                selected.iconId = iconId;
            else
                delete selected.iconId; }));
            {
                const actions = availableActions();
                const type = item.submenu && !item.action ? 'empty' : actionTypeOf(item);
                const typeChoices = Object.entries(ACTION_TYPES).map(([id, t]) => [id, t.label]);
                if (!typeChoices.some(c => c[0] === type))
                    typeChoices.push([type, `${type}${__xT("n63hyKhfh3qnBmuEMeCSba")}`]);
                const chooseQr = action => mutateSelected(__xT("VkvBWvRGHW1HYP4O"), selected => {
                    const custom = selected.action?.type === 'qr' && selected.qrCustomLabel;
                    selected.action = { type: 'qr', id: action.id };
                    selected.qrCustomLabel = !!custom;
                    if (!custom)
                        selected.label = action.title;
                    selected.showLabel = true;
                });
                const typeField = field(inspector, __xT("ymrXf-JZPHu"), { value: type, choices: typeChoices, onChange: v => {
                        if (v === 'qr') {
                            typeField.value = type;
                            const picker = qrPicker(inspector, chooseQr);
                            typeField.closest('.stcj-setting-row')?.after(picker);
                            picker.open = true;
                            picker.addEventListener('toggle', () => { if (!picker.open)
                                picker.remove(); });
                            return;
                        }
                        mutateSelected(__xT("GCWrDeCdFf_esmZt"), selected => {
                            delete selected.qrCustomLabel;
                            const first = actions.find(a => a.type === v);
                            if (v !== 'empty' && !first)
                                throw new Error(__xT("gIDitLJK1LkBCCPH7mKEXtSWsCoQfC9EPCz9KJyX8WMRPD"));
                            const previous = actions.find(a => a.type === selected.action?.type && a.id === selected.action?.id);
                            delete selected.action;
                            if (first) {
                                selected.action = { type: first.type, id: first.id };
                                if (!selected.label || selected.label === __xT("XEcUc9_x") || selected.label === previous?.label)
                                    selected.label = first.label;
                                selected.showLabel = true;
                            }
                            else if (!selected.submenu)
                                selected.showLabel = false;
                        });
                    } });
                if (item.action?.type === 'qr')
                    qrPicker(inspector, chooseQr, item.action.id);
                else if (item.action) {
                    const choices = actions.filter(a => a.type === item.action.type).map(a => [`${a.type}:${a.id}`, a.label]), selected = `${item.action.type}:${item.action.id}`;
                    if (!choices.some(c => c[0] === selected))
                        choices.push([selected, __xT("Jv6oyfJvWby2qopkP2QqNsMk")]);
                    field(inspector, __xT("aHrxBB2-d7q"), { value: selected, choices, onChange: v => mutateSelected(__xT("GCWrDAIMS-bxyM6F"), selected => {
                            const [type, ...id] = v.split(':');
                            const previous = actions.find(a => a.type === selected.action?.type && a.id === selected.action?.id);
                            selected.action = { type, id: id.join(':') };
                            const next = actions.find(a => a.type === type && a.id === selected.action.id);
                            if (next && (!selected.label || selected.label === __xT("XEcUc9_x") || selected.label === previous?.label))
                                selected.label = next.label;
                        }) });
                    const target = toolbarTarget(item.action);
                    if (target !== undefined)
                        field(inspector, __xT("i2tt0CxzlIw"), {
                            value: target,
                            choices: [...Array.from({ length: MAX_TOOLBARS }, (_, i) => [String(i), __xT("6sFHDw") + (i + 1) + __xT("DrrvCD")]), ['all', __xT("LBhKy9-d")]],
                            onChange: v => mutateSelected(__xT("43UQArJzx-Z4Ji6tXlUuxhgC"), cell => {
                                cell.action.target = v === 'all' ? v : Number(v);
                            }),
                        });
                }
                if (item.submenu)
                    inspector.append(element('p', 'stcj-settings-note', item.action ? __xT("l2hpRPRhMBNeV_73JB4k0Xsgc4M_eG-bk5Xe4coKYBC8nGWTJ7sY16Wdl2U2yQ54RDhjDVQdA_JA4_cpZbBQkFNs5oDNgG8PZOSfNIrMrNsTKHU8RmLcuNT7czvoHx2UHC6dCLusz5MoEaSH7es") : __xT("PUznsCY202L9ewPD_ExfXkLWgFNTg6r9vtNWfLg3L8O8f-bk8PxwRfE-e5QqjYaTr7EKwPzYtbQV-OgfZjPGnb_83UGe1D")));
            }
            const tools = element('div', 'stcj-editor-tools');
            inspector.append(tools);
            button(tools, __xT("_vZNx_hrr0kYcn0PN2z"), () => { clipboardSlot = copy(item); renderEditor(); });
            button(tools, __xT("_vZox_hrQAxUr-0PN2z"), () => mutateSelected(__xT("r7MS_u2-d7q"), selected => { const next = copy(clipboardSlot); delete next.submenu; const linked = selected.submenu; Object.keys(selected).forEach(k => delete selected[k]); Object.assign(selected, next); if (linked)
                selected.submenu = linked; })).disabled = !clipboardSlot;
            if (isSub)
                button(tools, __xT("cz29qplZnqixyM6F"), () => change(__xT("xaRnQguIN7XVBa"), () => { const left = removeChild(config, slotIndex, subSlotIndex); subSlotIndex = -1; menuId = 'main'; if (!left)
                    subMenuId = config.menus.find(m => m.id !== 'main')?.id || null; }));
            else
                button(tools, __xT("pGQE4bNGSE2xyM6F"), () => mutateSelected(__xT("pGQE4bNGSE2xyM6F"), clearCell));
            const children = card(editor, __xT("stAxEMJw-bTY966o_C__q8Dt"));
            children.dataset.inlineSubwheel = 'true';
            if (sub)
                children.append(element('p', 'stcj-settings-note', `${sub.items.length}${__xT("SfXu8LS63SpoZaNprk6zXmQWFlkDz9DuM7SBbLZLkhr7Dw")}${mainMenu().items.filter(i => i.submenu === sub.id).length > 1 ? __xT("BIKAwqoVD8M7-a_vqmyK0qGsAA4LvloEQYGG-h4lxm5ao4SnOGMFgW5LuNtENU") : ''}`));
            const add = button(children, __xT("vqgT2kiNdc2nUEL8k1TPxa"), () => change(__xT("X3jJ_Zv2qhQxyM6F"), () => { const child = addChild(config, slotIndex); subSlotIndex = child.items.length - 1; menuId = child.id; subMenuId = child.id; }));
            add.disabled = !!sub && sub.items.length >= 12;
            if (!sub) {
                const archived = archivedChildren(config);
                if (archived.length) {
                    const archive = card(children, __xT("3mAkIeMXr-NgwFohwGC_q8Dt"), __xT("O1FC5RlF1QZOsI-SKF6omthgTwKpOVMKJCaShA3_NTc8sCE4qtLE19DQqNXqWMuvytbkH4-DiSq38fUyNkLNVU"));
                    archived.forEach(group => button(archive, `${__xT("FFd175OA4Q4YUa")}${group.label}${__xT("hBL")}${group.items.length}${__xT("EQ45uTPx")}`, () => change(__xT("J6SVZ24wLarTtp0PN2z"), () => { const child = addChild(config, slotIndex, group.id); subSlotIndex = -1; subMenuId = child.id; menuId = 'main'; })));
                }
            }
        }
        const schemePage = page('schemes', __xT("c6veNbVwivDjBD"), __xT("-zIGU-J7a1ZEeIXGx9NQT-85cHTgXOH8smI_oXIajuRsKhIxhXW8sRH7FxGk1ZBAcWxaewUFrrSDWMSQ3lbvJ65OwX98oWCDBTovv8QfXUuyjsTWPSQqDAt8xCT6xShONCeeVG18iT9SUYlP5RnBtiXkjZ5G7ujWHBDxM6XsEFmlLTsOXZKnNNQZC3zt1Z2NyQ7fycE16Bi2P7V4l3XPHw"));
        function buildSchemes() {
            const schemeKinds = {
                actions: { title: __xT("ymrXffxSymU"), save: __xT("5qRYBzcLpTGsrHcnV2OTt9YeI7z_LD"), empty: __xT("ivHqSHJcKEU56b33cikV5r-Pf2JI3PDnf_A-HxK5xd4lQDL6MlboGz7yDpGCcfEHNRrBKEyPe7u"), fallback: __xT("_sEJ0E2-d7q"),
                    describe: s => `${s.menus.length}${__xT("QOqOtlLUtAMLBUhnkxT")}${s.menus.find(m => m.id === 'main')?.items.length || 0}${__xT("xRuWq-wwhQrF3a")}`,
                    snapshot: name => ({ label: name, menus: copy(config.menus) }),
                    apply: s => { recordSnapshot(`${__xT("5pTMORrfmYweR10lVpz")}${s.label}`); config.menus = copy(s.menus); undo.clear(); menuId = 'main'; subMenuId = config.menus.find(m => m.id !== 'main')?.id || null; slotIndex = 0; subSlotIndex = -1; save(`${__xT("1lnwe4beVc7pUfBSbqe6AU")}${s.label}${__xT("1qu14TinR1hsqjsuammsmRaS")}`); renderEditor(); } },
                appearances: { title: __xT("BonwB8xSymU"), save: __xT("5qRYBzcLpTk7AgmoV2M2c3CGI7z_LD"), empty: __xT("cv7bU8__tfZe4A2TTNubu0g91Sj2P0kyIwrJuCumRXrbg_wYIUmvzViKgcqgKYMCSmyuD725D7RCvU"), fallback: __xT("_sEJ05F2nRV"),
                    describe: s => `${RADIAL_THEMES[s.appearance.theme]?.label || s.appearance.theme}${__xT("EQTl2SLn")}${s.radius}px`,
                    snapshot: name => ({ label: name, appearance: copy(config.appearance), radius: config.radius }),
                    apply: s => { recordSnapshot(`${__xT("5pTMOiKJuhseR10lVpz")}${s.label}`); config.appearance = copy(s.appearance); config.radius = s.radius; config.cancelDistance = Math.max(config.cancelDistance, config.radius + 40); save(`${__xT("1lnwe4be3zKWp8BSbqe6AU")}${s.label}${__xT("1qu14nt2G9dsqjsuammsmRaS")}`); renderAppearance(); } },
            };
            const schemeLists = {};
            function updateLibrary(mutate, message) {
                const library = dependencies.getSchemeLibrary();
                mutate(library);
                return dependencies.saveSchemeLibrary(library).then(() => { if (message)
                    status.textContent = message; }, error => { status.textContent = `${__xT("xGdi6NpPYe_hAFC9")}${error.message || error}`; });
            }
            for (const [kind, meta] of Object.entries(schemeKinds)) {
                const box = card(schemePage, meta.title, `${__xT("VBtTEMLn")}${SCHEME_LIMIT}${__xT("k2526XtDGxKWVUgeYc2lS_eT_QOvetwBa4mlMlRs")}`);
                let name = meta.fallback;
                const nameInput = field(box, __xT("tPQuJSqMulLHnw"), { value: name, onChange: v => { name = v || meta.fallback; } });
                const list = element('div', 'stcj-scheme-list');
                box.append(list);
                const add = button(box, meta.save, () => updateLibrary(lib => { if (lib[kind].length < SCHEME_LIMIT)
                    lib[kind].push({ id: newSchemeId(kind === 'actions' ? 'a' : 'p', lib[kind]), ...meta.snapshot(name) }); }, `${__xT("cr-6l-Rt")}${meta.title}${__xT("WDH")}${name}${__xT("WaH")}`));
                schemeLists[kind] = { list, add, nameInput };
            }
            function renderSchemes() {
                const library = dependencies.getSchemeLibrary(), state = dependencies.schemeLibraryStatus();
                for (const [kind, meta] of Object.entries(schemeKinds)) {
                    const { list, add } = schemeLists[kind], items = library[kind];
                    list.replaceChildren();
                    add.disabled = !state.loaded || items.length >= SCHEME_LIMIT;
                    if (!state.loaded) {
                        list.append(element('p', 'stcj-settings-note', state.error ? `${__xT("etYEUeXf07HDUsOwQfCRba")}${state.error}` : __xT("VCwoeQlPa9VZJ1PfjcUPmtlN")));
                        continue;
                    }
                    if (!items.length)
                        list.append(element('p', 'stcj-settings-note', meta.empty));
                    for (const scheme of items) {
                        const row = element('div', 'stcj-scheme-row');
                        const title = element('input', 'stcj-scheme-name');
                        title.value = scheme.label;
                        title.maxLength = 40;
                        title.setAttribute('aria-label', `${meta.title}${__xT("32fciU")}`);
                        title.addEventListener('change', () => { const v = title.value.trim().slice(0, 40); if (!v || v === scheme.label) {
                            title.value = scheme.label;
                            return;
                        } updateLibrary(lib => { const s = lib[kind].find(x => x.id === scheme.id); if (s)
                            s.label = v; }, __xT("Nop1QpXg9sa")); });
                        row.append(title, element('small', '', meta.describe(scheme)));
                        button(row, __xT("ekMD8U"), () => meta.apply(scheme));
                        button(row, __xT("gknbOU"), () => exportSchemes({ actions: kind === 'actions' ? [scheme] : [], appearances: kind === 'appearances' ? [scheme] : [] }, `stcj-${kind === 'actions' ? 'action' : 'appearance'}-${scheme.label}`));
                        button(row, __xT("Dk5BIa"), () => updateLibrary(lib => { lib[kind] = lib[kind].filter(s => s.id !== scheme.id); }, `${__xT("Nobb2UvN9xD")}${scheme.label}${__xT("WaH")}`));
                        list.append(row);
                    }
                }
            }
            const transfer = card(schemePage, __xT("rzi0_svrGuJrX5PI"), __xT("doXvtb0gBKz90-SO4k6sQZw8nu_TNWQDj9KiXWy8eeohoN0qN0nE_z5ieotpb-j72ozBsF1d_pcwW1Lx3R_T_PAp3q7dNcP89Qxo18pb4XkQCmLe1UmPhE0ntWoS29UHN2bo4Ar8"));
            const schemeJson = element('textarea', 'stcj-config-json');
            schemeJson.rows = 6;
            schemeJson.spellcheck = false;
            schemeJson.setAttribute('aria-label', __xT("EFlJP_hrxSW4BrXn-iT"));
            schemeJson.placeholder = __xT("UU2j_TGthhOX7Vt_z217TuYSE58hHz_PSMlFPAwVpVDETm_WRxmhX7g1FqSs6japiVofDTAk-eSO2SWAN2ysXuAg");
            const transferTools = element('div', 'stcj-editor-tools');
            const filePicker = element('input');
            filePicker.type = 'file';
            filePicker.accept = '.json,application/json';
            filePicker.hidden = true;
            transfer.append(schemeJson, transferTools, filePicker);
            function bundledIcons(raw) { const used = new Set(); visitIconRefs(raw, ref => { if (ref.get()?.startsWith('user:'))
                used.add(ref.get()); }); return getUserIcons().filter(i => used.has(`user:${i.id}`)); }
            function exportSchemes(library, fileName) {
                const data = schemeExport(library, []);
                data.icons = bundledIcons(data);
                const text = JSON.stringify(data, null, 2);
                schemeJson.value = text;
                try {
                    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
                    const link = element('a');
                    link.href = url;
                    link.download = `${fileName.replace(/[\\/:*?"<>|]+/g, '_')}.json`;
                    document.body.append(link);
                    link.click();
                    link.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                    status.textContent = __xT("OVnA3g2XP1q0QA03gq9fOMEu1WoViCjbML23Tl5UGjcmwbOtOoqaesfljUig19a7xQvlu73PU1O");
                }
                catch {
                    status.textContent = __xT("8tJo6Bod7eittDrpNc0i4khFMbLNnAPtPZNv7aMqzcFAY1PF");
                }
            }
            function importSchemes(text) {
                try {
                    if (text.length > 2000000)
                        throw new Error(__xT("fXpshPmrnbVpd5thuyDb3dkQoMJLgbr7yh69nD"));
                    const raw = JSON.parse(text);
                    const iconNote = mergeImportedIcons(raw);
                    const { library, added, skipped } = mergeSchemeLibrary(dependencies.getSchemeLibrary(), readSchemeImport(raw));
                    if (!added)
                        throw new Error(skipped ? `${__xT("c6veN8OywOocZU")}${SCHEME_LIMIT}${__xT("nx5IzM9eILc")}` : __xT("-i1BvrUIk4bdXRBnRo6vtWFOI7z_LD"));
                    dependencies.saveSchemeLibrary(library).then(() => { status.textContent = `${__xT("Nophzwh97fD")}${added}${__xT("nx5Iz8xSymU")}${skipped ? `${__xT("WBL")}${skipped}${__xT("Lr8VXGSh7pfl3moow5EM3Vrt")}` : ''}${iconNote}`; }, error => { status.textContent = `${__xT("xGdi6NpPYe_hAFC9")}${error.message || error}`; });
                }
                catch (error) {
                    status.textContent = `${__xT("6c7hzwh9gbq")}${error.message}`;
                }
            }
            button(transferTools, __xT("rzuE_ACIrw9rX5PI"), () => exportSchemes(dependencies.getSchemeLibrary(), 'stcj-radial-schemes'));
            button(transferTools, __xT("j-dYJ_TwU7Q83w"), () => filePicker.click());
            button(transferTools, __xT("j-dYJDECU7Q83w"), () => importSchemes(schemeJson.value));
            filePicker.addEventListener('change', async () => { const file = filePicker.files?.[0]; filePicker.value = ''; if (file)
                importSchemes(await file.text()); });
            const backup = card(schemePage, __xT("stAxEp-vxwMSrrtRwiJksqvR"), __xT("7jSUuywYGFTjLUvEsJ0rCkGz68r7IKYy1fC-kym2Aktt1zCgrOEHEd0N38VRZe9BaWxkn8XDosSxS_rA2-Tk5zgD3qVU4UYARAgksjx0oMfHbSCngxID_tPtnpTyLhMVqHT"));
            const json = element('textarea', 'stcj-config-json');
            json.rows = 8;
            json.setAttribute('aria-label', __xT("54yGIp-vxwMSrrtRwiJksqvR"));
            json.spellcheck = false;
            backup.append(json);
            const backupTools = element('div', 'stcj-editor-tools');
            backup.append(backupTools);
            button(backupTools, __xT("mqKtU-D-3lEYCe6tvwCGNDotUmu"), () => {
                const out = normalizeRadialConfig(config);
                delete out.schemes;
                const bundled = bundledIcons(out);
                if (bundled.length)
                    out.customIcons = bundled;
                json.value = JSON.stringify(out, null, 2);
                json.focus();
                json.select();
            });
            let includeTriggers = false;
            field(backup, __xT("6k-MEkifVFd_2Isuam7oQhHk"), { type: 'checkbox', value: false, hint: __xT("6tzHJKKOQZSYxB7a-AWl-iLRupaZIfKAOn60Dxwd4dYdM0Fn7JhDL5T_HOSENU"), onChange: v => { includeTriggers = v; } });
            button(backupTools, __xT("fppo88hrxSW4BrXn-iT"), () => {
                try {
                    if (json.value.length > 1000000)
                        throw new Error(__xT("k3cvAeoxQ5Fx4Dset4Dzo18KTT8hbXZ5"));
                    const raw = JSON.parse(json.value);
                    if (!raw || !Array.isArray(raw.menus) || raw.version !== RADIAL_CONFIG_VERSION)
                        throw new Error(__xT("CmDbe3aKmgnyNh7MA3W2gWzld0BhAta95ED4cj_XcEZzapBTqHAN-a"));
                    const iconNote = mergeImportedIcons(raw);
                    const next = normalizeRadialConfig(raw);
                    for (const key of includeTriggers ? Object.keys(next).filter(k => k !== 'schemes') : ['menus', 'appearance', 'radius', 'panelTheme'])
                        config[key] = next[key];
                    config.cancelDistance = Math.max(config.cancelDistance, config.radius + 40);
                    undo.clear();
                    menuId = 'main';
                    subMenuId = config.menus.find(m => m.id !== 'main')?.id || null;
                    slotIndex = 0;
                    subSlotIndex = 0;
                    syncTriggers();
                    syncPanelThemeUI();
                    save(`${__xT("aR9QIt2jS3bnRAwf11Uk7w")}${iconNote}`);
                    renderEditor();
                    renderAppearance();
                    if (Array.isArray(raw.schemes) && raw.schemes.length) {
                        const { library, added } = mergeSchemeLibrary(dependencies.getSchemeLibrary(), readSchemeImport({ schemes: raw.schemes }));
                        if (added)
                            dependencies.saveSchemeLibrary(library).then(() => { status.textContent = `${__xT("Y7km_HXw1ly5E_nJxdxghB7kwY7ExWrANA--W8WLZEFa1A9B3uaRXv-Eb1u")}${added}${__xT("EQ4vEOPx")}`; }, () => { });
                    }
                }
                catch (error) {
                    status.textContent = `${__xT("6c7hzwh9gbq")}${error.message}`;
                }
            });
            return renderSchemes;
        }
        function visitIconRefs(raw, visit) {
            const item = i => { if (i && typeof i === 'object')
                visit({ get: () => i.iconId, set: v => { i.iconId = v; } }); };
            const menus = list => { for (const m of Array.isArray(list) ? list : [])
                (Array.isArray(m?.items) ? m.items : []).forEach(item); };
            const appearanceRef = a => { if (a && typeof a === 'object')
                visit({ get: () => a.centerIconId, set: v => { a.centerIconId = v; } }); };
            menus(raw.menus);
            appearanceRef(raw.appearance);
            for (const s of Array.isArray(raw.schemes) ? raw.schemes : []) {
                menus(s?.menus);
                appearanceRef(s?.appearance);
            }
            for (const s of Array.isArray(raw.actions) ? raw.actions : [])
                menus(s?.menus);
            for (const s of Array.isArray(raw.appearances) ? raw.appearances : [])
                appearanceRef(s?.appearance);
        }
        function mergeImportedIcons(raw) {
            const source = Array.isArray(raw.customIcons) ? raw.customIcons : Array.isArray(raw.icons) ? raw.icons : [];
            const incoming = source.map(normalizeUserIcon).filter(Boolean);
            if (!incoming.length)
                return '';
            const list = getUserIcons().slice(), remap = new Map();
            let added = 0;
            for (const icon of incoming) {
                const same = list.find(i => i.d === icon.d && i.viewBox === icon.viewBox && i.mode === icon.mode);
                if (same) {
                    if (same.id !== icon.id)
                        remap.set(`user:${icon.id}`, `user:${same.id}`);
                    continue;
                }
                const id = list.some(i => i.id === icon.id) ? newIconId(list) : icon.id;
                if (id !== icon.id)
                    remap.set(`user:${icon.id}`, `user:${id}`);
                list.push({ ...icon, id });
                added++;
            }
            visitIconRefs(raw, ref => { if (remap.has(ref.get()))
                ref.set(remap.get(ref.get())); });
            if (!added)
                return '';
            dependencies.saveIconLibrary(list).then(() => { status.textContent = `${__xT("6k-MEeJ6ApYfaOmHdGdP1t-R")}${added}${__xT("QOqOtAVXQ6y8ZTGKyHV")}`; }, error => { status.textContent = `${__xT("J8kX_oIW0Ow6Vt0ESOosdrEzSd2_6aMXRCB")}${error.message || error}${__xT("m_AGnkssitS08SlJJAcKR4YbVGi2OGDC")}`; });
            return `${__xT("MFhN6jCyYe_hAn9_")}${added}${__xT("QOqOtAVXQ6y8ZTGKyHV")}`;
        }
        const about = page('about', __xT("iA2wtrgA6hUNXODDkML"), __xT("mWKnXjV_BUq3Qm_R36O3wcVKksYqaPsFoOga_d8HrEhFhVBYXM715FBw56k-Nb4RKefzEzmaJco5FG9yWBcXk3ACPlNuITnHYisveI1-m5L1eB4tmzqCUG6OC2vecWpSKMyy1KGDPU1dqw"));
        function buildAbout() {
            const notes = card(about, __xT("F2m2DHlb715YR63G"), __xT("ujuDBaKoIUsUPnKQirrolNOb6GAhaIQx3ToG2wQIOMH3_Mvr4LhI0NXP5iL8v4Nyo1abWgAiYjepNEnr5c__JqEysum5fgZ6AlE_UPEQHPyzvRgMFLaW64eXwwPVxutlQGL7zhDeCTM-WPa-bm5G9O_js8Ez_3yYPJ65FD0qI0jrS-BKg2imjR6J_VsSAhKSbdyxzje5YmqcZE6WV369rN7Aw_6zj8YRdDNPkdGgSjxKBD"));
            notes.append(element('p', '', __xT("fqYvv0Ld0mJVw873aB4k0XU7IgdEAVLTfAQiAMb6HlnToNbtqrdk0om5IoBgKD493-OtYJtGexLevcL4G5LUcbpOZgjQNy1tc-_bE0NS4fWqFFewZ8Nlneer9q-NohoRUOEgulZlDNvGIXbk7es")));
            const credits = card(about, __xT("P49btvh3IrksqDaiZo7u3BDU"), __xT("57P3KATVXAKMURnEc5JCauulMZVo8gb6ETeSe2EINKFjzfJEvFzPJATQaFCkBH5ZDkXjAiVdyW1xcHGpaVnZLQ5Ba1OtcHjF_0NV-W2eeIeLuNnlOuMB_trd0-WIH6nfqHT"));
            credits.append(element('p', '', __xT("nQ2jfA_ERSo9r-O5VOWulnveGYDDctIAz_uI-VBwpL4Oi1ehRErt1zeRjZSjsaNRBjhzZjSiHTd2Z7RK86n7k3WUtnAsqE7kwNYWq0Ki5xmfo33AApBawQ2WFnwtv2t1cfCyb2w7XMNx6hsKoFWHV-5sziWplp0tGWcx7qJr4hUQQSSsVlLLnnPMXIqw3e6YdaAREs98lu0C3o5-qRIfirsEakGhXRk4WE_dqJ-ebtwCPxRVjFFxQ9ZfVpFLGKZX6AB1EpvIuAodeOKS1iR883H24Wd6VnmiEmNmaMAdz61Ag-XqoHrU7C4cMNvGIjprZtdBZoDZBn-EO25LwP7w_gUuYbBxwlREqcMGs_g1vWUzgngdzyqHa2qI_ARhpmXMtE4-0BG_MaW8ZZ-mLY4Fa29BhbGCKeJ0fU5YRgLrFYyNMH44le79MEhDF6U")));
            for (const [name, href] of [[__xT("eYuPxPv0511Z4jBeWKDZHp24ImuAc9uZ"), 'https://github.com/SoftBlack42/StarPie'], [__xT("TzlPt3pGC-yRgepbghr6hRPYEtUCfw"), 'https://github.com/qianzhuowo/ST-Chat-Jumper'], [__xT("l5ioEpdknpb5-G3oQdcQqTgi"), 'https://github.com/qiyuebuyuan1993/ST-Chat-Jumper/releases/tag/v4.5.1']]) {
                const link = element('a', '', name);
                link.href = href;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                credits.append(link, document.createTextNode(__xT("EQTl2SLn")));
            }
            card(about, __xT("ymrXfwxnVsw"), __xT("FH5_BK5-BKmO178KGpEyzOwxOapzNf2GDLGVtUhq9_mIdMKKDpWaBMq1HjnXaoeVj8Uy594dCbLmDgcQhRvjzoQn3USdTFy98mmvjnQLezAcKuut3QZP3ucuVre1NlUQC2vfzAr8"));
            const favorites = card(about, __xT("hkUGofADqRR-58BzrbUA9a"));
            field(favorites, __xT("8oVCzrkE5-MrXyWb"), { value: dependencies.loadFavoritesPreviewMode(), choices: [['swipe_default', __xT("1guMBxvm6NV")], ['swipe_html', __xT("aOfkv32r1dhLByDCaJU")], ['star_main', __xT("zAIl9TKlxNTwfw")]], onChange: v => dependencies.saveFavoritesPreviewMode(v) });
        }
        if (!status.parentNode)
            container.append(status);
        const observer = window.ResizeObserver ? new ResizeObserver(fitPreviews) : null;
        let refreshSchemes, librariesLoaded = false;
        const offIcons = dependencies.onIconLibraryChange?.(() => { if (mounted) {
            renderPreviews();
            renderEditor();
        } });
        const offSchemes = dependencies.onSchemeLibraryChange(() => { if (visible('schemes'))
            refreshSchemes?.(); });
        function loadLibraries() {
            if (librariesLoaded)
                return;
            librariesLoaded = true;
            void dependencies.loadSchemeLibrary();
            void (dependencies.loadIconLibrary?.() || Promise.resolve()).then(async () => {
                if (!mounted)
                    return;
                const state = dependencies.iconLibraryStatus?.() || { error: '' };
                if (state.error) {
                    status.textContent = `${__xT("kDXUB7wIfL2seyEgK2MA87X-ns7Zpw")}${state.error}${__xT("2aUWYwS6j-9h9Ja3_dcofcEf")}`;
                    return;
                }
                const initialRevision = revision;
                const draft = { menus: copy(config.menus), schemes: copy(config.schemes) };
                const { icons, moved } = migrateInlinePaths(draft, getUserIcons());
                if (!moved)
                    return;
                try {
                    await dependencies.saveIconLibrary(icons);
                    if (!mounted || initialRevision !== revision)
                        return;
                    config.menus = draft.menus;
                    config.schemes = draft.schemes;
                    save(`${__xT("crwOYdLn")}${moved}${__xT("k2d4SM4AmX0nriKMr4ZgDE_n0zMkp7m3kRIKMdTM")}`);
                    renderEditor();
                }
                catch (error) {
                    status.textContent = `${__xT("82C1rkxhVAHVJvo9OJHiJltk")}${error.message || error}${__xT("j0vmXtQhWGpkrRHfWuRN0w")}`;
                }
            });
        }
        function pausePreviews() {
            cancelPendingPreview();
            observer?.disconnect();
            previews.forEach(p => { p.dispose?.(); p.dispose = null; });
        }
        function activate(id) {
            if (!mounted)
                return;
            pausePreviews();
            if (!activePage && id)
                Object.assign(config, dependencies.getRadialConfig());
            activePage = id;
            if (visible('triggers')) {
                if (!triggerFields.length)
                    buildTriggers();
                else
                    syncTriggers();
            }
            if (visible('about') && !about.querySelector('.stcj-config-card'))
                buildAbout();
            if (visible('schemes')) {
                refreshSchemes ??= buildSchemes();
                refreshSchemes();
            }
            if (visible('actions') || visible('appearance')) {
                renderEditor();
                renderAppearance();
                renderPreviews();
                previews.forEach(p => { if (visible(p.pageId))
                    observer?.observe(p.canvas); });
            }
            if (visible('actions') || visible('appearance') || visible('schemes') || visible('toolbar'))
                loadLibraries();
        }
        detachObserver = () => { mounted = false; pausePreviews(); offIcons?.(); offSchemes(); };
        activate.panelSlots = () => {
            const slots = [], stamp = revision;
            function slot(item, i, j = -1) {
                const title = __xT("6sFHDw") + (i + 1) + __xT("DrXOtw") + (j < 0 ? "" : __xT("cf-ACNzLnquke-9_") + (j + 1)) + __xT("EQTl2SLn") + (item.label || __xT("XEcUc9_x"));
                slots.push({ title, used: !!(item.action || item.submenu || item.iconId || item.iconPath || (item.label && item.label !== __xT("XEcUc9_x"))), put(panel) {
                        if (!mounted || stamp !== revision)
                            return false;
                        change(__xT("X3jJ_t-Ks8HZrvHC"), () => {
                            const cell = j < 0 ? mainMenu().items[i] : ownChild(config, i).items[j];
                            clearCell(cell);
                            Object.assign(cell, { label: panel.label, showIcon: true, showLabel: true, action: { type: "plugin", id: panel.id } });
                        });
                        return revision !== stamp;
                    } });
            }
            mainMenu().items.forEach((item, i) => {
                slot(item, i);
                selectedChild(config, i)?.items.forEach((child, j) => slot(child, i, j));
            });
            return slots;
        };
        return { activate, pickIcon };
    }
    return { mountRadialSettings, destroyRadialSettings };
}
