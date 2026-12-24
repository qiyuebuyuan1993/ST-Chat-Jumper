import { T as __xT } from "./textTable.js?v=4.4.2";
import * as constants from "./constants.js?v=4.4.2";
export const requiredServices = [
    "log",
    "toastInfo",
    "toastError"
];
export function createFeature({ state, dependencies, hostImports }) {
    function getHostContext() {
        try {
            return window.SillyTavern?.getContext?.() || null;
        }
        catch {
            return null;
        }
    }
    async function showHostDialog(type, text, initialValue = '') {
        const ctx = getHostContext();
        try {
            if (typeof ctx?.callGenericPopup === 'function' && ctx?.POPUP_TYPE?.[type] != null) {
                const content = document.createElement('div');
                content.style.whiteSpace = 'pre-wrap';
                content.textContent = text;
                const result = await ctx.callGenericPopup(content, ctx.POPUP_TYPE[type], initialValue);
                return type === 'INPUT'
                    ? (typeof result === 'string' ? result : null)
                    : (result === true || result === (ctx.POPUP_RESULT?.AFFIRMATIVE ?? 1));
            }
            if (window.__TAURITAVERN__)
                throw new Error(__xT("0ekIhCTjTEMkNtr8tVMdM4WR1R56AV9FNkmGVU"));
            return type === 'INPUT' ? window.prompt(text, initialValue) : window.confirm(text);
        }
        catch (error) {
            dependencies.log(__xT("1HZeQO8Gwhc5AAVD"), error);
            dependencies.toastError(__xT("dx61nG7dPHLeBl_5tHFGJLPeJ5f1a6kbhA1xRvkeE8D"));
            return type === 'INPUT' ? null : false;
        }
    }
    function isHostManagedChatView() {
        return window.__TAURITAVERN__?.api?.chatSurface?.isManagedOwnershipRequired?.() === true;
    }
    function getHostEventTypes(ctx = getHostContext()) {
        return { ...(ctx?.event_types || {}), ...(ctx?.eventTypes || {}) };
    }
    function getCurrentChatId(ctx = getHostContext()) {
        try {
            const id = ctx?.getCurrentChatId?.() ?? ctx?.chatId ?? ctx?.chat_id ?? ctx?.activeChatId ?? ctx?.active_chat_id;
            return id == null ? null : String(id);
        }
        catch {
            return null;
        }
    }
    function getChatContainer() { return document.getElementById('chat'); }
    function isScrollableElement(el, requireOverflowContent = true) {
        if (!el)
            return false;
        try {
            const style = getComputedStyle(el);
            const canScroll = /(auto|scroll|overlay)/.test(style.overflowY);
            return canScroll && (!requireOverflowContent || el.scrollHeight > el.clientHeight + 1);
        }
        catch {
            return false;
        }
    }
    function writeHostStyle(el, property, value) {
        if (!el?.style)
            return;
        let properties = state.host.hostStyleWrites.get(el);
        if (!properties)
            state.host.hostStyleWrites.set(el, properties = new Map());
        if (!properties.has(property))
            properties.set(property, el.style.getPropertyValue(property));
        el.style.setProperty(property, value);
    }
    function restoreHostStyles() {
        state.host.hostStyleWrites.forEach((properties, el) => properties.forEach((value, property) => value ? el.style.setProperty(property, value) : el.style.removeProperty(property)));
        state.host.hostStyleWrites.clear();
    }
    function getChatScrollElement() {
        const chat = getChatContainer();
        if (!chat)
            return null;
        let scrollEl = isScrollableElement(chat, true) ? chat : null;
        if (!scrollEl) {
            for (let node = chat.parentElement; node && node !== document.body; node = node.parentElement) {
                if (isScrollableElement(node, true)) {
                    scrollEl = node;
                    break;
                }
            }
        }
        scrollEl ||= isScrollableElement(chat, false) ? chat : null;
        scrollEl ||= chat;
        writeHostStyle(scrollEl, 'overscroll-behavior', 'contain');
        return scrollEl;
    }
    function getMessageElement(mesId) { return getChatContainer()?.querySelector?.(`.mes[mesid="${mesId}"]`) || null; }
    function waitForDom({ root = getChatContainer(), find, timeoutMs = 2000, events = [] }) {
        const found = find?.();
        if (found)
            return Promise.resolve(found);
        return new Promise((resolve) => {
            let settled = false, observer = null, timer = null;
            const ctx = getHostContext();
            const finish = (value) => {
                if (settled)
                    return;
                settled = true;
                clearTimeout(timer);
                observer?.disconnect();
                events.forEach((event) => ctx?.eventSource?.removeListener?.(event, check));
                resolve(value || null);
            };
            const check = () => { const value = find?.(); if (value)
                finish(value); };
            if (root && window.MutationObserver) {
                observer = new MutationObserver(check);
                observer.observe(root, { childList: true, subtree: true });
            }
            events.filter(Boolean).forEach((event) => ctx?.eventSource?.on?.(event, check));
            timer = setTimeout(() => finish(find?.()), timeoutMs);
        });
    }
    function nativeRightArrow(index) {
        const chat = getChatContainer();
        if (!chat)
            return null;
        const selector = '.mes.last_mes[mesid="' + index + '"]';
        const tail = chat.lastElementChild;
        const row = tail?.matches(selector) ? tail : chat.querySelector(':scope > ' + selector);
        return row?.querySelector(':scope > .swipeRightBlock > .swipe_right, :scope > .swipe_right') ?? null;
    }
    let flipping = false;
    async function swipeLatest(direction, confirmOnly = false) {
        if (flipping)
            return false;
        const ctx = getHostContext();
        const message = ctx?.chat?.at(-1);
        const right = direction === hostImports.SWIPE_DIRECTION.RIGHT;
        const count = Array.isArray(message?.swipes) ? message.swipes.length : 0;
        const current = message?.swipe_id;
        const identity = getCurrentChatId(ctx);
        const originalText = message?.mes;
        if (!message || (!right && direction !== hostImports.SWIPE_DIRECTION.LEFT))
            return false;
        const busy = c => {
            const generating = typeof c.isGenerating === 'function' ? c.isGenerating() : c.isGenerating;
            const swipe = typeof c.swipe?.state === 'function' ? c.swipe.state() : c.swipe?.state;
            return hostImports.isGenerating?.() === true || generating === true || (swipe ?? 'none') !== 'none';
        };
        if (busy(ctx)) {
            dependencies.toastInfo(__xT("TkwXUUDEsQJatblWPA3TKeMO7OHocmRn"));
            return false;
        }
        const valid = Number.isInteger(current) && current >= 0 && current < count;
        const first = message.swipes == null && current == null && typeof originalText === 'string' && originalText.trim().length > 0;
        const atEnd = right && (first || (valid && current === count - 1));
        if (atEnd && (message.is_user || message.is_system))
            return false;
        if (confirmOnly && !atEnd) {
            dependencies.toastInfo(__xT("YlVmn0jKYgTz1-OVdgqRmnZ2nOUTfqpYp2wq6Xm-3eNq3USpGaE"));
            return false;
        }
        if (!atEnd && (!valid || count < 2)) {
            dependencies.toastInfo(__xT("zxc062B2gNCDyoED9zUsPgQwDC74YD"));
            return false;
        }
        flipping = true;
        try {
            if (confirmOnly && !await showHostDialog('CONFIRM', __xT("pJ_wF5iE6iMOTMcXUD5LW2ijcduo4BD5t90V3iyU7S2vNpG_fmFgAIbC5pi7BQObkjqGo53LkIU")))
                return false;
            if (atEnd && !confirmOnly)
                await Promise.resolve();
            const live = getHostContext();
            if (state.lifecycle.instanceDestroyed || live?.chat?.at(-1) !== message || getCurrentChatId(live) !== identity ||
                (atEnd && (message.mes !== originalText || message.is_user || message.is_system)) ||
                message.swipe_id !== current || (message.swipes?.length ?? 0) !== count || busy(live))
                return false;
            if (atEnd) {
                const arrow = nativeRightArrow(live.chat.length - 1);
                if (arrow) {
                    if (!arrow.isConnected || arrow.matches(':disabled, [disabled], [aria-disabled="true"]') || arrow.closest('[inert]'))
                        return false;
                    arrow.click();
                    return true;
                }
            }
            if (typeof live.swipe?.to !== 'function') {
                dependencies.toastInfo(__xT("T8Rgh5scYVFYVvBgkHAZtsx8MJ_4YD"));
                return false;
            }
            const options = atEnd ? {} : { forceSwipeId: right ? current + 1 : (current + count - 1) % count };
            await live.swipe.to(null, direction, options);
            return true;
        }
        finally {
            flipping = false;
        }
    }
    async function openEditor(mesId) {
        try {
            await hostImports.messageEdit(mesId);
            return true;
        }
        catch (e) {
            dependencies.log(__xT("4H4m8qAYEtCadYhhv0n53Y2QD9hKAYJFe1i44w"), e);
            return false;
        }
    }
    function commitEditor(mesEl) {
        const done = mesEl?.querySelector?.(constants.QUICK_EDIT.DONE_BUTTON_SELECTOR);
        if (done && typeof done.click === 'function') {
            done.click();
            return true;
        }
        return false;
    }
    function suppressHostJumpFlash(duration = 2200) {
        const chat = getChatContainer();
        if (!chat)
            return;
        chat.classList.add('stcj-suppress-host-flash');
        if (state.host.hostFlashSuppressTimer)
            clearTimeout(state.host.hostFlashSuppressTimer);
        state.host.hostFlashSuppressTimer = setTimeout(() => {
            chat.classList.remove('stcj-suppress-host-flash');
            chat.querySelectorAll('.mes.flash.animated').forEach((el) => {
                el.classList.remove('flash', 'animated');
                el.style.removeProperty('--animation-duration');
            });
            state.host.hostFlashSuppressTimer = null;
        }, duration);
    }
    async function executeChatJump(mesId) {
        const ctx = getHostContext();
        if (!Number.isSafeInteger(mesId) || mesId < 0)
            return false;
        suppressHostJumpFlash();
        try {
            if (typeof ctx?.executeSlashCommandsWithOptions === 'function') {
                await ctx.executeSlashCommandsWithOptions(`/chat-jump ${mesId}`, { handleParserErrors: false });
                return true;
            }
        }
        catch (e) {
            dependencies.log(__xT("-cTjdwyfXp-9IpWC9SUe8kSEsEmdE9MahW-ywhij_HE1lDHKYFGLceEbTyfWNIrW"), e);
        }
        try {
            const cmd = ctx?.SlashCommandParser?.commands?.['chat-jump'] || window.SillyTavern?.SlashCommandParser?.commands?.['chat-jump'];
            if (cmd?.callback) {
                await cmd.callback({}, String(mesId));
                return true;
            }
        }
        catch (e) {
            dependencies.log(__xT("3H4eRDyfXp-9IpWC9SUe8kSEsEmdE9MahW-5sEs_t8vJQM0sf4CF2u-6YJbUJKmb"), e);
        }
        return false;
    }
    function invalidateChatIndex() { state.host.currentChatIndex = null; state.host.currentChatIndexKey = null; }
    return { getHostContext, showHostDialog, isHostManagedChatView, getHostEventTypes, getCurrentChatId, getChatContainer, isScrollableElement, writeHostStyle, restoreHostStyles, getChatScrollElement, getMessageElement, waitForDom, swipeLatest, openEditor, commitEditor, suppressHostJumpFlash, executeChatJump, invalidateChatIndex };
}
