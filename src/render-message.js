import { T as __xT } from "./textTable.js?v=4.5.1";
import { EXT_SETTINGS_KEY } from "./constants.js?v=4.5.1";
export function navigationRenderEnabled(ctx) {
    return ctx?.extensionSettings?.[EXT_SETTINGS_KEY]?.renderOnNavigation === true;
}
const fragment = /^(?:<!--[\s\S]*?-->\s*)*<(?:style|link|meta|svg|iframe|canvas|img|video|audio|picture|div|section|main|article|header|footer|nav|aside|p|span|button|input|textarea|select|label|ul|ol|li|table|thead|tbody|tr|td|th|form|figure|figcaption|details|summary|dialog|h[1-6])\b/i;
function intersects(node, viewport) {
    const r = node.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > Math.max(0, viewport.top) && r.top < Math.min(innerHeight, viewport.bottom)
        && r.right > Math.max(0, viewport.left) && r.left < Math.min(innerWidth, viewport.right);
}
export function withinHelperDepth(chat, id, render) {
    if (!chat[id] || (render.depth_ignore_hidden && chat[id].is_system))
        return false;
    if (!render.depth)
        return true;
    if (!render.depth_ignore_hidden)
        return id >= chat.length - render.depth;
    let remaining = render.depth;
    for (let i = chat.length - 1; i > id; i--)
        if (!chat[i]?.is_system && --remaining <= 0)
            return false;
    return true;
}
export async function renderMessageBlocks(ctx, selection, notify, navigation = null) {
    const chat = document.querySelector('#chat');
    if (!chat || !ctx?.chat?.length)
        return notify(__xT("1EpJ8t6_Ey0iElgcY8T"));
    const settings = ctx.extensionSettings;
    const helper = settings?.tavern_helper?.render ?? { enabled: true, depth: 0 };
    const xb = settings?.LittleWhiteBox;
    if (window.__TAURITAVERN__?.api?.chatSurface?.isManagedOwnershipRequired?.()) {
        return notify(__xT("CEz6h4w3yF-vEsO8jYZqmdsodxDHgNd4xTnCjHfPUMOvpqrI6szGwHrhesqxXcIIACLcsa"));
    }
    const canHelper = helper.enabled && window.TavernHelper && typeof ctx.eventSource?.emit === 'function';
    const canXb = xb?.enabled && xb.renderEnabled !== false && typeof window.renderHtmlInIframe === 'function';
    if (!canHelper && !canXb)
        return notify(__xT("UmZjGSha2Vms9jJ_InLOhhPvNkLp2TPTQl3K-bfmRLhuEQi2gAagY2UZNA3vUjIr"));
    let useXb = canXb;
    if (canHelper && canXb) {
        if (navigation)
            return;
        const choice = window.prompt(__xT("8hNvfuR1FekfYxPNDQQ-HLn9SYq2wFRB2VZ_F4hNux_hDwsruF3h45XKwkXiebI40MT7SAcsZLUMpOsGFe5VDgk3m0KdWYjs2jYmGcDH"), '1');
        if (!['1', '2'].includes(choice))
            return;
        useXb = choice === '2';
    }
    const viewport = chat.getBoundingClientRect();
    const rows = navigation ? navigation.rows : selection ? [selection.mesEl] : chat.querySelectorAll('.mes[mesid]');
    const jobs = [];
    let limited = 0;
    for (const row of rows) {
        if (!selection && !intersects(row, viewport))
            continue;
        const id = Number(row.getAttribute('mesid'));
        if (!ctx.chat[id] || row.querySelector('.mes_edit_textarea'))
            continue;
        if ((navigation || !useXb) && row.querySelector('.mes_text iframe, .TH-streaming iframe'))
            continue;
        const blocks = [];
        for (const code of row.querySelectorAll('.mes_text pre > code')) {
            const pre = code.parentElement;
            if (pre.closest('.TH-render')?.querySelector('iframe') || pre.previousElementSibling?.querySelector('iframe.xiaobaix-iframe'))
                continue;
            if (!selection && !navigation && !intersects(pre, viewport)) {
                if (!useXb || !pre.hasAttribute('data-xb-render') || getComputedStyle(pre).display !== 'none' || code.closest('.mes') !== row)
                    continue;
            }
            if (navigation && (code.closest('.mes') !== row || pre.dataset.xiaobaixBound || pre.closest('.TH-render, .xiaobaix-iframe-wrapper')))
                continue;
            const html = code.textContent.trim();
            if (navigation && !/^(?:<!--[\s\S]*?-->\s*)*<(?:!doctype|html\b|head\b|body\b|script\b)/i.test(html) && !fragment.test(html))
                continue;
            if (useXb ? /<!doctype|<html\b|<script\b/i.test(html) || fragment.test(html) : /html>|<head>|<body/.test(html))
                blocks.push(code);
        }
        if (!blocks.length)
            continue;
        if (!useXb && !withinHelperDepth(ctx.chat, id, helper)) {
            limited++;
            continue;
        }
        jobs.push({ row, id, blocks });
        if (navigation && useXb && xb.maxRenderedMessages > 0 && jobs.length >= xb.maxRenderedMessages)
            break;
    }
    let failed = 0;
    for (const { row, id, blocks } of jobs) {
        if (navigation) {
            await new Promise(resolve => requestAnimationFrame(resolve));
            if (!navigation.current())
                return;
            if (useXb ? !xb.enabled || xb.renderEnabled === false : !helper.enabled || !withinHelperDepth(ctx.chat, id, helper))
                return;
            if (!intersects(row, chat.getBoundingClientRect()) || row.querySelector('.mes_edit_textarea, .mes_text iframe, .TH-streaming iframe'))
                continue;
        }
        if (!row.isConnected || Number(row.getAttribute('mesid')) !== id)
            continue;
        try {
            if (!useXb)
                await ctx.eventSource.emit('TH_REQUEST_RENDER_MESSAGE', id);
            else
                for (const code of blocks) {
                    if (!row.contains(code) || (navigation && !navigation.current()))
                        continue;
                    const pre = code.parentElement;
                    if (!window.renderHtmlInIframe(code.textContent, pre.parentNode, pre))
                        failed++;
                }
        }
        catch (error) {
            console.warn('[STCJ] Render request failed', id, error);
            failed++;
        }
    }
    if (failed)
        notify(__xT("oJFFQ7G-WbKUorYJGeMsVxnfzQo7VacJE8L87LS_TCkeEEFU"));
    else if (limited)
        notify(`${limited}${__xT("JpENyOJbVZjfE4qHTw-riLB84qZGJcPyawPzaOKSdSozW3PcbUewEL6szb2ib7cuJ1H")}`);
    else if (!jobs.length)
        notify(__xT("IZBeDX24XHa0ntjhjHpTWe4YOro18sd5QwwlZLMKE8D"));
}
