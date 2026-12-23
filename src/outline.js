import { T as __xT } from "./textTable.js?v=4.3.3";
import * as constants from "./constants.js?v=4.3.3";
export const requiredServices = [
    'applyFavoritesRegexPipeline',
    'applySillyTavernMessageFormatting',
    'buildFavoriteRenderableHtml',
    'getCurrentMessageSnapshot',
    'getHostContext',
    'getHostEventTypes',
    'jumpToMessage',
    'getOutlinePageSize',
    'getOutlineTheme',
    'normalizeFavoriteText',
    'saveOutlinePageSize',
    'saveOutlineTheme',
    'saveSettings',
    'updateOutlineToggleButton',
    'watchCurrentFloor',
];
const PANEL_ID = 'stcj-outline';
const PREVIEW_ID = 'stcj-outline-preview';
const EXCERPT_LENGTH = 16;
const PREVIEW_GROUP_LIMIT = 4;
const HOVER_OPEN_MS = 220;
const HOVER_CLOSE_MS = 260;
const REASONING_BLOCK = /<(think|thinking|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi;
export function resolveBubbleGroup(chat, mesId, limit = PREVIEW_GROUP_LIMIT) {
    if (!Array.isArray(chat) || !chat[mesId])
        return [];
    let start = mesId;
    while (start > 0 && !chat[start]?.is_user)
        start--;
    if (!chat[start]?.is_user)
        start = mesId;
    let end = mesId;
    while (end + 1 < chat.length && !chat[end + 1]?.is_user)
        end++;
    if (end - start + 1 > limit) {
        start = Math.min(Math.max(start, mesId - 1), end - limit + 1);
        end = start + limit - 1;
    }
    const ids = [];
    for (let id = start; id <= end; id++)
        ids.push(id);
    return ids;
}
export function outlinePageCount(total, size) {
    return size > 0 ? Math.max(1, Math.ceil(total / size)) : 1;
}
export function outlinePageOf(index, size) {
    return size > 0 && index >= 0 ? Math.floor(index / size) + 1 : 1;
}
export function createFeature({ state, dependencies }) {
    const panel = () => state.outline.element;
    const previewElement = () => document.getElementById(PREVIEW_ID);
    const chatArray = () => {
        const chat = dependencies.getHostContext()?.chat;
        return Array.isArray(chat) ? chat : [];
    };
    function messageText(message) {
        return String(dependencies.getCurrentMessageSnapshot(message).text || '');
    }
    function excerptOf(message) {
        const text = dependencies.normalizeFavoriteText(messageText(message).replace(REASONING_BLOCK, ' '))
            .replace(/[*_`#>~|]+/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        const chars = Array.from(text);
        return chars.length > EXCERPT_LENGTH ? chars.slice(0, EXCERPT_LENGTH).join('') + __xT("jAH") : text;
    }
    function buildPanel() {
        const root = document.createElement('aside');
        root.id = PANEL_ID;
        root.className = 'stcj-outline';
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-label', __xT("Mz6w7TS28tz"));
        root.innerHTML = `${__xT("FFB3TPJOnAKEk4mlT4NAZahEyvj8FhgzfNzrpTAOmoutL73HzMfN0N674khrOIzf1hSkQZWbZ0GcyBFKTmiCwLMu-sALQOwGwMnD6svp-7ZAyilPs2Vq9OTWPDtpRGuAIAAUPKFA2qm2snRM_gsKLSdUvBC7nvmBXufasvWa4kkx_CrXHskLozhz2nZR19NSZKNAgFpFhitMhMVc41g4Qbyzrl_kC9IQ8Bzp0z_-i3SX8kV5FE9WcfMnlgxHq6n4EbPrWTWVJcmudb7K")}${constants.ICONS.outline}${__xT("9dDY5fPFxvka5xg4DGt3-eqXVFvYhCvCRcqniqIz2zQmCrx-9_Q27RWTH5cy-f1nttqLYh09V4y5auVZtD8XzaFrqGlOcY208lJm46thqWkimhB07gNNboyW88Tg6rFcwUKaSkWOZEJ-pzA0b_8G0fKf3pI7x_BiSgWRqOvYn2xPX-3cfpIGM4HIEWMtQHl733JCa2QFQYSqJuYP8t5bYs3_GtDpAKgcXgK2RgCfrW-Ue3bl2cNpysIy47Qm-lEtwa0eoyapQfnlksn6RCeFih1EHn6_HOA05DbPZD3kdnbTYwPJebuYULnNBgegB9FbmiKT1A5tpItWInJHCzSZAz95JpSyN138doHypFUF5iph_gG4aN2ocZRXhL54HksWJHLuth-eCbAc82zv9eNFOlrhNJZnBwClhCI_fpr8oSUUjv-_57J-pUI_vJgee3zuMcWwJkpUyBu3atQ1SQScv-JJBAGvRZbWoett3zREaZK4Za8gTQ8hjZPCXf7lQfY23XMw71qcTQqa1FZVvVtHWm5AWlmOJDwkXxpjT7VHPhdkZSNqHe4WRdnzc39AGMJ4L4__6EDEfaHv3ON3KRjNO0-AcReXcfl5cKE0dLyCcpf6qC0v-EIXDZjM2G0Xf4om0LQhLWCC-mlV8VpSx1-aatyMO9oU1rs4q-0OoA1KWNcu8ubCZ-C3Hec1mg21RliPk3u0wimGSe5nXw")}${constants.ICONS.crosshair}${__xT("b0b2DdAbTRLrelD5r_LEqoA-RxM7o9xOTPWBPQOOn00qdLxnrcUIlf4KLQ3fxNLJvcyRnbvbW2lEII0lhYBKJonfAms2XVHw35U90Red-o0Js10vA_jPCK9gTcrmjG-GiPspTjSwHfYoVmXD7TW8tnLHlq8jMoMvm25kUVlwL8r10hLqmCCyNXJE9JypNIy24C3aqRego-PmAkC1UcLLnoqr7VbDffZV4afIBNh_q0zIFJRgzMK69ZzkI9pkk5DdX9YUBcdb1mcYa1a9YQ8B7rQ11OxGjlzqnUTdxUsGyxNG_ReAXssy5Ms2")}${constants.ICONS.close}</button>
      </header>
      <label class="stcj-outline-search">${constants.ICONS.search}${__xT("-1mSZBm0nx6H1tiS9gZbLDj7tvat2x4yr_RJ_ySXzj0mq1pud7TjJW4_zglGd1ygaZwDv_e-Lww0-q-0XBFVGq4W-tLZlDdRlepPuPPHy9_eMZoC1Xxrh-X1NjmezbsQK0zWXzg0WBvnvF_Am12nDE8D8Jxm9M2dQeJKBUEEtGSYs2yHgIjf1aJNWBEB1t0029Mzui9PFqc8LrsqaUOfgzW6aVsNtw8KW7mzcXYuZ9JBxWBBkTNs-d316P7j7eGWqI13zWbyjXk_FRe3T5muiYqZJ7-0NKAdg_YNqJ3BvVHZduI_AJCleAmko_B4GQDPT8mZMia2AKsZnoXkOeyMadERk1TL_E-ZYPpWe7d35cgK5L4D8AvaYlNmQ17MKpVSJELpMs7xR-ZbfpmP3wHxvFYX2N1Bu1yqgwm4_ikiehvpShnkAHWOCswgqUt0UYd8Q5MrTHTDLKoetsn2fzKFQmnnMZul82ckjUlJVEPPkea4R1dq1eUsyq9Yz6UPDb5O4V4X8vh2hJXmW9AcCTD06n5YK-dmApHRPVIP0SHOVgxksQjE_7W-C2eMjNGtGtURBOvh_RRwsytBE0g7s_F0LT-I9jujMAkw50Zfg95uc6RRTz5qxMIhPbtW7qe_4OUy9ONmtyZdVezC7_ZM9Wy0-XV9VuPG8tAJ2XDSs3cswnjST9zRqeTCiuz-29y7i8EQTWNWGkSn2PUVQ-HKZXnAJnpXe6hVrgqGl3TVta_9qBMuK0UOaIng4L7aTTIk_lPv32hT4kYW7JnGGkCTt3Wo_6pCV-_SZIu7mvV_-DkOnTN57j5zKd1DwIABIpgDBn1h585NXCmdXHQuNawbkbLCucpuwn4KIVXvfpGGjw8xKuU6Jti0C7IN4ZBh")}${constants.ICONS.fastBackward}${__xT("hT9vfh15O0tB0bYLpHP0lJkD3P6IaEqaxV-czPBSkLZmL6U7T1O1PK3v1Hx1O9x9PFVmL4AanlSSxPYZ_jqrL0Zq7aetZv2QtdSsCrgn2trJHK-ywggEZESpronPwb367DON0B3Ztgqke5Rf1GbNGrrOZ6CuB88nv3rkvqSulnGsqNIS0dPiCAU32ZVjon-qYB0sZtBqlusfKzfOuqynCiDNPDohuqlq__GWMWeiHfivIACWgRdTNeFcp5K2EtmKoxasyZiVTHwhoDgMd5MqgZDVF85zximebt4TNcC9krsVRaWi")}${constants.ICONS.chevronLeft}${__xT("XoH_jLm4m5bwhVYYtzw9a8HOFPWawJZ2jh6diJRuIHp6i2q74G9o_eEjXceYuOi1wF3cAF013Z4zzVkTzRaB5nekIyqwjioFGEXlkB00A84AMgOsRR8SucNFssZxIrEJhhLXwBqmYL6EMWtyeuYhjoaY3eQphSlw7jWHhT8l_ffJF4uwtY0VF1u2BhL7RBcJLUTjO3Fk-FYlteu9yPsji36Ae-AqsimaUFFxSsqe5NCQDbcBxKLTro3EbEt846Lp_hj7P_9K1m9nzuVvPOsB8_sqDwUUnjzIKIZDsMn0frzDbX6H1ZG0FOq-guUWOc49BlnsokrH7UJBfKaNk_FnrsRX6WWyR7JCpDQvxX_plhyqpxq7UyGcEk4VZsKWIPJaLdCM_ZxUmnFu_zg-Pe-ZShCcCgP550m51E_xeOpQTDi1BHf5zY_vxx9MzQJbl9tGOwT-nCXdEDyqtl5MtSbxN7c83CVuy3pK1LFzI7YUQguTCsHh6Ku7G0QDqpFJb2bTZ7bBnW_mhq8s4pSu8blEozor0JwlZ4oATuCtHG3liS-iPpHu2rC1A8v6tPWjK3UZlNIj2uMIwtGZnvR2WG_9RP0Q_LVzd5vrP8626Qyb01bz9MgwM-oakjkpEzlczT1Gtj2Z9d2pEtUyuAzi3s3gozAbo42WYpzCkp5Ax4AHlDRA8DI3IScYyITsWZtq41xoCFT1AkmmPAfc6QcJ9Xzyz4VaBRpVhoHoq-zphaEt3JOgApUR2ffHQmJP59I0PxrwcvQO0_18I7pmSaSwXrK1cKuffC7upr9QK-FwX0eQiNkt9ri68TF7AD")}${constants.ICONS.chevronRight}${__xT("LF1r6g4_GnFROuVqQetXMuJcY0Yap_ur_pvW8Xib7H2iX5vxYsni4_kW-QSOifMX5e8tIQnmFZC_YE4IvhDdYQ2PwEfLOOAkExyJf-JSiYXtgf4WvKD8GboeGbYsh14wYrCbSAk5B8SgtDI2NtFUUbDDgGsVh8wOX8mQwPahcdTaC1mOqag70s2IpRsrI04VQ5im3cL3DdenFFrDWW9-d34luFx6bkUREwDVHibqoWUjv_9P99NN6kTvG0_iyVAGEEyYUhUIJx1D229TWdlD-uPsZ7bHdPRr-1m2Ee3_EMdH6U")}${constants.ICONS.fastForward}${__xT("zLkSsUCdXgPwYXvxoqVgb6LwYXa8XAuLak7XPY4y14oa5K43G8LaJ7ReExH_pJcsRawXAG5FEU9vawoznHufiaw93NOdnq-SxIqTBWnwmAIZyTEoNnfkkpJqDbBOb5zuIrduWD_zCXCsLQcPiUkj_qa46F2Bbpxw4j33hTYoTaubCYAyc8qCR_RzRZ_LC3YfF61FPJ5eGvvdA-glMMmARuW307p8hfJUUqtdl2J_dE6Qygh3jc5X5mnI6vjyWaRM2NSTpD5u")}${constants.OUTLINE_PAGE_SIZES.map(size => `<option value="${size}">${size ? `${size}${__xT("nx5PgL5yEVU")}` : __xT("5iqUc-JK")}</option>`).join('')}${__xT("6V9SfQg5nyoc0K9LFzbflgbDS06kalwarLwOzKcS2TirLFc7vZRfPbZvkH1GOJF9DYV5LF_aSCSCxPQZZRfsL9ZqGUEVZBkQvM4dCr1n2tXNHb-y-5gJZEbps3DbwPg6qaOI0_rZigf5e5_f1Gb2GryOW0CMBcfnhorIvqiulnkUq-CS9SPRCVV3sWVoonAqgE9lZZsqsqsqK78OiEYRCtwN1Jp3HtywHmxuDCLFoeZ4IVlWyRd8NeFc64KgEiGKixaxyZiVFHwpoD1Md5M5gZTVD_d1xigeR24AdxHqedvwRaWi")}`;
        root.addEventListener('click', onPanelClick);
        root.addEventListener('keydown', onKeydown);
        root.addEventListener('pointerover', onPanelPointerOver);
        root.addEventListener('pointerout', onPanelPointerOut);
        const input = root.querySelector('.stcj-outline-search input');
        input.value = state.outline.filter;
        input.addEventListener('input', () => {
            state.outline.filter = input.value;
            state.outline.matches = computeMatches();
            goToPage(1);
        });
        const pageInput = root.querySelector('.stcj-outline-page-jump input');
        pageInput.addEventListener('change', () => goToPage(Math.round(Number(pageInput.value)) || state.outline.page));
        pageInput.addEventListener('keydown', event => { if (event.key === 'Enter')
            pageInput.blur(); });
        const sizeSelect = root.querySelector('.stcj-outline-page-size');
        sizeSelect.value = String(dependencies.getOutlinePageSize());
        sizeSelect.addEventListener('change', () => {
            const firstId = Number(root.querySelector('.stcj-outline-row')?.dataset.mesid);
            dependencies.saveOutlinePageSize(Number(sizeSelect.value));
            goToPage(pageContaining(firstId) ?? 1);
        });
        root.querySelector('.stcj-outline-list').addEventListener('scroll', () => {
            if (state.outline.preview && !state.outline.preview.pinned)
                closePreview();
            else
                positionPreview();
        }, { passive: true });
        for (const type of ['mousedown', 'touchstart'])
            root.addEventListener(type, e => e.stopPropagation(), { passive: true });
        attachPanelDrag(root);
        attachPanelResize(root);
        return root;
    }
    function applyTheme() {
        const light = dependencies.getOutlineTheme() === 'light';
        panel()?.classList.toggle('stcj-theme-light', light);
        previewElement()?.classList.toggle('stcj-theme-light', light);
        const btn = panel()?.querySelector('[data-outline-action="theme"]');
        if (!btn)
            return;
        btn.innerHTML = light ? constants.ICONS.moon : constants.ICONS.sun;
        btn.title = light ? __xT("6ANupq5AGylUl7KGA3z") : __xT("6ANupq5ARwCUl7KGA3z");
    }
    function toggleTheme() {
        dependencies.saveOutlineTheme(dependencies.getOutlineTheme() === 'light' ? 'dark' : 'light');
        applyTheme();
    }
    function visibleViewport() {
        const vv = window.visualViewport;
        return vv
            ? { left: vv.offsetLeft, top: vv.offsetTop, width: vv.width, height: vv.height }
            : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    }
    const MARGIN = 8;
    function panelGeometry(width, height) {
        const vp = visibleViewport();
        const s = state.layout.settings;
        const topBar = document.getElementById('top-settings-holder')?.getBoundingClientRect().bottom || 0;
        const defaultTop = Math.max(vp.top, topBar) + MARGIN;
        const maxW = Math.max(120, vp.width - MARGIN * 2);
        const maxH = Math.max(120, vp.height - MARGIN * 2);
        const w = Math.min(maxW, Math.max(constants.OUTLINE_MIN_W, width ?? s.outlineW ?? constants.OUTLINE_DEFAULT_W));
        const h = Math.min(maxH, Math.max(constants.OUTLINE_MIN_H, height ?? s.outlineH ?? vp.top + vp.height - MARGIN - defaultTop));
        const freeX = Math.max(0, maxW - w);
        const freeY = Math.max(0, maxH - h);
        const left = vp.left + MARGIN + (s.outlineRx ?? 0) * freeX;
        const top = typeof s.outlineRy === 'number'
            ? vp.top + MARGIN + s.outlineRy * freeY
            : Math.min(defaultTop, vp.top + MARGIN + freeY);
        return { vp, w, h, left, top, freeX, freeY };
    }
    function layoutPanel() {
        const root = panel();
        if (!root)
            return;
        const { w, h, left, top } = panelGeometry();
        Object.assign(root.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
        positionPreview();
    }
    function storePosition(left, top, w, h) {
        const { vp, freeX, freeY } = panelGeometry(w, h);
        const s = state.layout.settings;
        s.outlineRx = freeX > 0 ? Math.min(1, Math.max(0, (left - vp.left - MARGIN) / freeX)) : 0;
        s.outlineRy = freeY > 0 ? Math.min(1, Math.max(0, (top - vp.top - MARGIN) / freeY)) : 0;
    }
    function trackPointer(handle, { canStart, move, end }) {
        let gesture = null;
        handle.addEventListener('pointerdown', event => {
            if (event.pointerType === 'mouse' && event.button !== 0)
                return;
            if (!canStart(event))
                return;
            const rect = panel().getBoundingClientRect();
            gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, rect, moved: false };
            try {
                handle.setPointerCapture(event.pointerId);
            }
            catch { }
            event.preventDefault();
        });
        handle.addEventListener('pointermove', event => {
            if (gesture?.id !== event.pointerId)
                return;
            const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
            if (!gesture.moved && Math.hypot(dx, dy) < 3)
                return;
            if (!gesture.moved) {
                gesture.moved = true;
                closePreview();
            }
            move(gesture.rect, dx, dy);
            event.preventDefault();
        });
        const finish = event => {
            if (gesture?.id !== event.pointerId)
                return;
            try {
                handle.releasePointerCapture(event.pointerId);
            }
            catch { }
            const moved = gesture.moved;
            gesture = null;
            if (moved && event.type === 'pointerup') {
                end();
                dependencies.saveSettings();
            }
            layoutPanel();
        };
        handle.addEventListener('pointerup', finish);
        handle.addEventListener('pointercancel', finish);
    }
    function attachPanelDrag(root) {
        const header = root.querySelector('.stcj-outline-header');
        trackPointer(header, {
            canStart: event => !(event.target instanceof Element && event.target.closest('button')),
            move: (rect, dx, dy) => {
                const { vp } = panelGeometry(rect.width, rect.height);
                const left = Math.min(Math.max(rect.left + dx, vp.left + MARGIN), vp.left + vp.width - MARGIN - rect.width);
                const top = Math.min(Math.max(rect.top + dy, vp.top + MARGIN), vp.top + vp.height - MARGIN - rect.height);
                root.style.left = `${left}px`;
                root.style.top = `${top}px`;
            },
            end: () => {
                const rect = root.getBoundingClientRect();
                storePosition(rect.left, rect.top, rect.width, rect.height);
            },
        });
    }
    function attachPanelResize(root) {
        trackPointer(root.querySelector('.stcj-outline-resize'), {
            canStart: () => true,
            move: (rect, dx, dy) => {
                const vp = visibleViewport();
                const w = Math.min(Math.max(constants.OUTLINE_MIN_W, rect.width + dx), vp.left + vp.width - MARGIN - rect.left);
                const h = Math.min(Math.max(constants.OUTLINE_MIN_H, rect.height + dy), vp.top + vp.height - MARGIN - rect.top);
                root.style.width = `${w}px`;
                root.style.height = `${h}px`;
            },
            end: () => {
                const rect = root.getBoundingClientRect();
                state.layout.settings.outlineW = Math.round(rect.width);
                state.layout.settings.outlineH = Math.round(rect.height);
                storePosition(rect.left, rect.top, rect.width, rect.height);
            },
        });
    }
    function computeMatches() {
        const query = state.outline.filter.trim().toLowerCase().replace(/^#/, '');
        const ids = [];
        chatArray().forEach((message, id) => {
            if (!message)
                return;
            if (!query || String(id) === query
                || messageText(message).toLowerCase().includes(query)
                || String(message.name || '').toLowerCase().includes(query))
                ids.push(id);
        });
        return ids;
    }
    function pageContaining(id) {
        const index = Number.isInteger(id) ? state.outline.matches.indexOf(id) : -1;
        return index < 0 ? null : outlinePageOf(index, dependencies.getOutlinePageSize());
    }
    function goToPage(page) {
        closePreview();
        state.outline.page = page;
        renderRows();
        const list = panel()?.querySelector('.stcj-outline-list');
        if (list)
            list.scrollTop = 0;
    }
    function renderRows() {
        const root = panel();
        if (!root)
            return;
        const list = root.querySelector('.stcj-outline-list');
        const scrollTop = list.scrollTop;
        const chat = chatArray();
        const size = dependencies.getOutlinePageSize();
        const matches = state.outline.matches;
        const pages = outlinePageCount(matches.length, size);
        const page = Math.min(Math.max(1, state.outline.page || 1), pages);
        state.outline.page = page;
        const ids = size > 0 ? matches.slice((page - 1) * size, page * size) : matches;
        const fragment = document.createDocumentFragment();
        ids.forEach(id => {
            const message = chat[id];
            if (!message)
                return;
            const row = document.createElement('div');
            row.className = `stcj-outline-row ${message.is_user ? 'is-user' : 'is-char'}${message.is_system ? ' is-hidden-message' : ''}`;
            row.dataset.mesid = String(id);
            row.setAttribute('role', 'listitem');
            const jump = document.createElement('button');
            jump.type = 'button';
            jump.className = 'stcj-outline-jump';
            jump.dataset.outlineAction = 'jump';
            jump.title = `${__xT("QelvBAuEOm3cZU")}${id}${__xT("xR8CND8x9B5cZU")}${message.name || ''}`;
            const floor = document.createElement('span');
            floor.className = 'stcj-outline-floor';
            floor.textContent = `#${id}`;
            const who = document.createElement('span');
            who.className = 'stcj-outline-who';
            who.textContent = message.is_user ? __xT("HRD") : Array.from(String(message.name || 'AI'))[0];
            who.title = String(message.name || '');
            const text = document.createElement('span');
            text.className = 'stcj-outline-text';
            text.textContent = excerptOf(message) || __xT("LtyjJQDoO2m-Ua");
            jump.append(floor, who, text);
            const peek = document.createElement('button');
            peek.type = 'button';
            peek.className = 'stcj-outline-peek';
            peek.dataset.outlineAction = 'peek';
            peek.title = __xT("meQXH612FY1sjOPDAVzJakrdce0X9WzW2YSGoa");
            peek.setAttribute('aria-label', `${__xT("sgj2BOkc7fD")}${id}${__xT("3BJcU-92TcXvX5zWzEx39D")}`);
            peek.innerHTML = constants.ICONS.eye;
            row.append(jump, peek);
            fragment.append(row);
        });
        list.replaceChildren(fragment);
        root.querySelector('.stcj-outline-count').textContent = `${__xT("O2kHDw")}${chat.length}${__xT("DrrkKw")}`;
        root.querySelector('.stcj-outline-empty').hidden = matches.length > 0;
        renderPager(root, page, pages);
        list.scrollTop = scrollTop;
        markCurrent(state.outline.floor, false);
    }
    function renderPager(root, page, pages) {
        const pager = root.querySelector('.stcj-outline-pager');
        pager.querySelector('[data-outline-action="page-first"]').disabled = page <= 1;
        pager.querySelector('[data-outline-action="page-prev"]').disabled = page <= 1;
        pager.querySelector('[data-outline-action="page-next"]').disabled = page >= pages;
        pager.querySelector('[data-outline-action="page-last"]').disabled = page >= pages;
        const input = pager.querySelector('.stcj-outline-page-jump input');
        input.max = String(pages);
        input.value = String(page);
        input.disabled = pages <= 1;
        pager.querySelector('.stcj-outline-page-total').textContent = `/ ${pages}`;
    }
    function rowElement(id) { return panel()?.querySelector(`.stcj-outline-row[data-mesid="${id}"]`) || null; }
    function scrollRowIntoList(row) {
        const list = panel()?.querySelector('.stcj-outline-list');
        if (!row || !list)
            return;
        const top = row.offsetTop - list.offsetTop;
        if (top < list.scrollTop || top + row.offsetHeight > list.scrollTop + list.clientHeight) {
            list.scrollTop = Math.max(0, top - (list.clientHeight - row.offsetHeight) / 2);
        }
    }
    function markCurrent(id, follow = true) {
        const root = panel();
        if (!root)
            return;
        root.querySelector('.stcj-outline-row.is-current')?.classList.remove('is-current');
        const row = Number.isInteger(id) ? rowElement(id) : null;
        row?.classList.add('is-current');
        if (follow)
            scrollRowIntoList(row);
    }
    function scheduleRebuild() {
        if (state.outline.rebuildRaf)
            return;
        state.outline.rebuildRaf = requestAnimationFrame(() => {
            state.outline.rebuildRaf = null;
            closePreview();
            state.outline.matches = computeMatches();
            renderRows();
        });
    }
    function locateCurrent() {
        const id = state.outline.floor;
        if (!Number.isInteger(id))
            return;
        if (pageContaining(id) === null && state.outline.filter) {
            state.outline.filter = '';
            panel().querySelector('.stcj-outline-search input').value = '';
            state.outline.matches = computeMatches();
        }
        const page = pageContaining(id);
        if (page === null)
            return;
        if (page !== state.outline.page)
            goToPage(page);
        markCurrent(id);
    }
    function attachHostEvents() {
        const ctx = dependencies.getHostContext();
        const types = dependencies.getHostEventTypes(ctx);
        const events = [...new Set([
                types.CHAT_CHANGED, types.MESSAGE_RECEIVED, types.MESSAGE_SENT, types.MESSAGE_EDITED,
                types.MESSAGE_UPDATED, types.MESSAGE_DELETED, types.MESSAGE_SWIPED,
            ].filter(Boolean))];
        events.forEach(event => ctx?.eventSource?.on?.(event, scheduleRebuild));
        return () => events.forEach(event => ctx?.eventSource?.removeListener?.(event, scheduleRebuild));
    }
    function isOutlineOpen() { return !!panel(); }
    function openOutline() {
        if (panel())
            return;
        const root = buildPanel();
        state.outline.element = root;
        document.body.append(root);
        applyTheme();
        layoutPanel();
        window.addEventListener('resize', layoutPanel, { passive: true });
        window.visualViewport?.addEventListener('resize', layoutPanel, { passive: true });
        window.visualViewport?.addEventListener('scroll', layoutPanel, { passive: true });
        state.outline.matches = computeMatches();
        state.outline.page = 1;
        state.outline.detachEvents = attachHostEvents();
        let first = true;
        state.outline.detachFloor = dependencies.watchCurrentFloor(floor => {
            state.outline.floor = floor.id;
            if (first) {
                first = false;
                state.outline.page = pageContaining(floor.id) ?? 1;
                renderRows();
            }
            markCurrent(floor.id);
        });
        dependencies.updateOutlineToggleButton(true);
    }
    function closeOutline() {
        if (!panel())
            return;
        closePreview();
        window.removeEventListener('resize', layoutPanel);
        window.visualViewport?.removeEventListener('resize', layoutPanel);
        window.visualViewport?.removeEventListener('scroll', layoutPanel);
        state.outline.detachFloor?.();
        state.outline.detachEvents?.();
        state.outline.detachFloor = state.outline.detachEvents = null;
        if (state.outline.rebuildRaf)
            cancelAnimationFrame(state.outline.rebuildRaf);
        state.outline.rebuildRaf = null;
        panel().remove();
        state.outline.element = null;
        state.outline.floor = null;
        state.outline.matches = [];
        dependencies.updateOutlineToggleButton(false);
    }
    function toggleOutline() { isOutlineOpen() ? closeOutline() : openOutline(); }
    async function jumpTo(id) {
        closePreview();
        await dependencies.jumpToMessage(id, 'start');
    }
    function onPanelClick(event) {
        const target = event.target instanceof Element ? event.target.closest('[data-outline-action]') : null;
        if (!target)
            return;
        const action = target.dataset.outlineAction;
        if (action === 'close')
            return closeOutline();
        if (action === 'locate')
            return locateCurrent();
        if (action === 'theme')
            return toggleTheme();
        if (action.startsWith('page-')) {
            const pages = outlinePageCount(state.outline.matches.length, dependencies.getOutlinePageSize());
            const page = { 'page-first': 1, 'page-prev': state.outline.page - 1, 'page-next': state.outline.page + 1, 'page-last': pages }[action];
            if (page)
                goToPage(Math.min(Math.max(1, page), pages));
            return;
        }
        const id = Number(target.closest('.stcj-outline-row')?.dataset.mesid);
        if (!Number.isInteger(id))
            return;
        if (action === 'jump')
            return void jumpTo(id);
        if (action === 'peek') {
            const current = state.outline.preview;
            if (current?.id === id && current.pinned)
                closePreview();
            else
                openPreview(id, true);
        }
    }
    function onKeydown(event) {
        if (event.key !== 'Escape')
            return;
        event.stopPropagation();
        if (state.outline.preview)
            closePreview();
        else
            closeOutline();
    }
    function onPanelPointerOver(event) {
        if (event.pointerType !== 'mouse')
            return;
        const peek = event.target instanceof Element ? event.target.closest('.stcj-outline-peek') : null;
        if (peek) {
            const id = Number(peek.closest('.stcj-outline-row')?.dataset.mesid);
            clearPreviewTimer();
            if (state.outline.preview?.pinned || state.outline.preview?.id === id)
                return;
            state.outline.previewTimer = setTimeout(() => openPreview(id, false), HOVER_OPEN_MS);
            return;
        }
        const row = event.target instanceof Element ? event.target.closest('.stcj-outline-row') : null;
        if (row && Number(row.dataset.mesid) === state.outline.preview?.id)
            clearPreviewTimer();
    }
    function onPanelPointerOut(event) {
        if (event.pointerType !== 'mouse' || state.outline.preview?.pinned)
            return;
        const leaving = event.target instanceof Element ? event.target.closest('.stcj-outline-row') : null;
        const entering = event.relatedTarget instanceof Element ? event.relatedTarget.closest('.stcj-outline-row') : null;
        if (leaving && leaving !== entering)
            scheduleHoverClose();
    }
    function clearPreviewTimer() {
        clearTimeout(state.outline.previewTimer);
        state.outline.previewTimer = null;
    }
    function scheduleHoverClose() {
        clearPreviewTimer();
        state.outline.previewTimer = setTimeout(() => { if (!state.outline.preview?.pinned)
            closePreview(); }, HOVER_CLOSE_MS);
    }
    function buildPreviewElement() {
        const el = document.createElement('div');
        el.id = PREVIEW_ID;
        el.className = 'stcj-outline-preview';
        el.setAttribute('role', 'dialog');
        el.addEventListener('pointerenter', clearPreviewTimer);
        el.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse' && !state.outline.preview?.pinned)
            scheduleHoverClose(); });
        el.addEventListener('keydown', onKeydown);
        el.addEventListener('click', event => {
            const target = event.target instanceof Element ? event.target.closest('[data-outline-action], .stcj-outline-bubble') : null;
            if (!target)
                return;
            if (target.dataset.outlineAction === 'close-preview')
                return closePreview();
            const id = Number(target.dataset.mesid);
            if (Number.isInteger(id))
                void jumpTo(id);
        });
        for (const type of ['mousedown', 'touchstart'])
            el.addEventListener(type, e => e.stopPropagation(), { passive: true });
        el.classList.toggle('stcj-theme-light', dependencies.getOutlineTheme() === 'light');
        document.body.append(el);
        return el;
    }
    function openPreview(id, pinned) {
        clearPreviewTimer();
        const chat = chatArray();
        const ids = resolveBubbleGroup(chat, id);
        if (!ids.length || !panel())
            return;
        const seq = (state.outline.previewSeq = (state.outline.previewSeq || 0) + 1);
        state.outline.preview = { id, pinned, seq };
        panel().querySelectorAll('.stcj-outline-row.is-previewing').forEach(row => row.classList.remove('is-previewing'));
        rowElement(id)?.classList.add('is-previewing');
        const el = previewElement() || buildPreviewElement();
        el.classList.toggle('is-pinned', !!pinned);
        el.setAttribute('aria-label', `${__xT("6sFHDw")}${ids[0]}${__xT("H-H")}${ids[ids.length - 1]}${__xT("cf9k6dlcerFbp1aT")}`);
        const header = document.createElement('div');
        header.className = 'stcj-outline-preview-header';
        const title = document.createElement('span');
        title.textContent = ids.length > 1 ? `#${ids[0]}${__xT("nxdAdToy7_D")}${ids[ids.length - 1]}${__xT("cf-ACNzLa16gE1y0")}` : `#${ids[0]}`;
        const hint = document.createElement('small');
        hint.textContent = __xT("xkwe_dlcer6IOIDF");
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'stcj-outline-icon-btn';
        close.dataset.outlineAction = 'close-preview';
        close.title = __xT("R3AZ3ivm6NV");
        close.innerHTML = constants.ICONS.close;
        header.append(title, hint, close);
        const stack = document.createElement('div');
        stack.className = 'stcj-outline-bubbles';
        const bodies = ids.map(mesId => {
            const message = chat[mesId];
            const bubble = document.createElement('div');
            bubble.className = `stcj-outline-bubble ${message.is_user ? 'is-user' : 'is-char'}${mesId === id ? ' is-focus' : ''}`;
            bubble.dataset.mesid = String(mesId);
            bubble.title = `${__xT("QelvBAuEOm3cZU")}${mesId}${__xT("DrrOtU")}`;
            const meta = document.createElement('div');
            meta.className = 'stcj-outline-bubble-meta';
            const name = document.createElement('b');
            name.textContent = String(message.name || (message.is_user ? 'User' : 'AI'));
            const floor = document.createElement('span');
            floor.textContent = `#${mesId}`;
            meta.append(name, floor);
            const body = document.createElement('div');
            body.className = 'stcj-outline-bubble-body mes_text';
            body.textContent = excerptOf(message);
            bubble.append(meta, body);
            stack.append(bubble);
            return { mesId, message, body };
        });
        el.replaceChildren(header, stack);
        positionPreview();
        bodies.forEach(({ mesId, message, body }) => void renderBubbleBody(mesId, message, body, seq));
    }
    async function renderBubbleBody(mesId, message, body, seq) {
        try {
            const raw = messageText(message);
            const text = String(await dependencies.applyFavoritesRegexPipeline(raw, message.is_user ? 1 : 2) || raw);
            if (state.outline.preview?.seq !== seq)
                return;
            const formatted = dependencies.applySillyTavernMessageFormatting(text, message.name, !!message.is_user, mesId);
            const tpl = document.createElement('template');
            tpl.innerHTML = dependencies.buildFavoriteRenderableHtml(text, formatted);
            tpl.content.querySelectorAll('style, link, iframe, script, object, embed').forEach(node => node.remove());
            body.replaceChildren(tpl.content);
            positionPreview();
        }
        catch (error) {
            console.warn('[STCJ] outline preview render failed', error);
        }
    }
    function positionPreview() {
        const el = previewElement();
        const preview = state.outline.preview;
        const root = panel();
        if (!el || !preview || !root)
            return;
        const panelRect = root.getBoundingClientRect();
        const vp = visibleViewport();
        const margin = 8;
        const width = Math.min(380, vp.width - margin * 2);
        const spaceRight = vp.left + vp.width - margin - panelRect.right - margin;
        const spaceLeft = panelRect.left - margin - vp.left - margin;
        const onRight = spaceRight >= spaceLeft;
        const left = onRight ? panelRect.right + margin : panelRect.left - margin - width;
        const fitsBeside = (onRight ? spaceRight : spaceLeft) >= width;
        el.style.width = `${width}px`;
        el.style.maxHeight = `${Math.round(fitsBeside ? Math.min(560, vp.height * 0.7) : vp.height * 0.58)}px`;
        el.classList.toggle('is-sheet', !fitsBeside);
        if (!fitsBeside) {
            el.style.left = `${vp.left + Math.max(margin, (vp.width - width) / 2)}px`;
            el.style.top = `${vp.top + vp.height - margin - el.offsetHeight}px`;
            return;
        }
        el.style.left = `${left}px`;
        const rowRect = rowElement(preview.id)?.getBoundingClientRect();
        const top = (rowRect ? rowRect.top : panelRect.top) - 12;
        el.style.top = `${Math.max(vp.top + margin, Math.min(top, vp.top + vp.height - el.offsetHeight - margin))}px`;
    }
    function closePreview() {
        clearPreviewTimer();
        if (!state.outline.preview)
            return;
        state.outline.preview = null;
        panel()?.querySelectorAll('.stcj-outline-row.is-previewing').forEach(row => row.classList.remove('is-previewing'));
        previewElement()?.remove();
    }
    function destroyOutline() {
        closeOutline();
        clearPreviewTimer();
        previewElement()?.remove();
        state.outline.filter = '';
    }
    return { isOutlineOpen, openOutline, closeOutline, toggleOutline, destroyOutline };
}
