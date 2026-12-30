import { T as __xT } from "./textTable.js?v=4.5.1";
import * as constants from "./constants.js?v=4.5.1";
export const requiredServices = [
    "captureWindowScroll",
    "clamp",
    "commitEditor",
    "computeBestMatchForTextarea",
    "executeChatJump",
    "getCurrentFloor",
    "getChatContainer",
    "getChatScrollElement",
    "getCurrentChatId",
    "getHostContext",
    "getHostEventTypes",
    "getLastMessageId",
    "getMessageElement",
    "getRawMessageTextFromContext",
    "getSelectionContextInElement",
    "getSelectionInfo",
    "isSelectionCurrent",
    "locateUniqueSelection",
    "listenChatSurface",
    "log",
    "openEditor",
    "restoreWindowScrollStable",
    "scrollMessageInChat",
    "setIcon",
    "setPinMode",
    "sleep",
    "toastError",
    "toastInfo",
    "toastWarn",
    "trySlashChatJump",
    "waitForDom",
    "waitForMessageElement"
];
export function createFeature({ state, dependencies }) {
    function isElementVisible(el) {
        if (!el)
            return false;
        try {
            return !!(el.offsetParent || el.getClientRects().length);
        }
        catch {
            return false;
        }
    }
    function updateQuickEditButton(root) {
        const editing = isElementVisible(document.querySelector(constants.QUICK_EDIT.EDIT_TEXTAREA_SELECTOR));
        for (const btn of root.querySelectorAll('.stcj-btn[data-action="quickEdit"]')) {
            dependencies.setIcon(btn, editing ? 'check' : 'pencil');
            btn.classList.toggle('stcj-editing', editing);
            btn.title = editing ? __xT("LcQqEOk5kjBjBxczTqjSba") : __xT("TVaDO9iTaYvkDRmWo__XAmLOX1o03n4DJe-nM_es8Wwi1m4nCP9lboWw0pCKUb3qd7z");
        }
    }
    function getMessageTextContainer(mesEl) {
        if (!mesEl)
            return null;
        for (const sel of constants.QUICK_EDIT.TEXT_CONTAINER_SELECTORS) {
            const el = mesEl.querySelector(sel);
            if (el)
                return el;
        }
        return mesEl;
    }
    function ensureQuickEditMirror(textarea) {
        if (state.editing.quickEditMirror && state.editing.quickEditMirror.isConnected)
            return state.editing.quickEditMirror;
        const div = document.createElement('div');
        div.style.cssText = `
      position: absolute;
      visibility: hidden;
      pointer-events: none;
      box-sizing: border-box;
      left: -9999px;
      top: -9999px;
      white-space: pre-wrap;
      word-wrap: break-word;
      word-break: break-word;
      overflow-wrap: break-word;
    `;
        document.body.appendChild(div);
        state.editing.quickEditMirror = div;
        return div;
    }
    function scrollTextareaToSelection(textarea, rangeStart, rangeEnd) {
        try {
            const mirror = ensureQuickEditMirror(textarea);
            const style = getComputedStyle(textarea);
            const text = String(textarea.value || '');
            const fallbackStart = Number.isFinite(textarea.selectionStart) ? textarea.selectionStart : 0;
            const fallbackEnd = Number.isFinite(textarea.selectionEnd) ? textarea.selectionEnd : fallbackStart;
            const start = dependencies.clamp(Number.isFinite(rangeStart) ? rangeStart : fallbackStart, 0, text.length);
            const end = dependencies.clamp(Number.isFinite(rangeEnd) ? rangeEnd : fallbackEnd, start, text.length);
            const anchor = end > start ? Math.floor((start + end) / 2) : end;
            const lineHeight = parseFloat(style.lineHeight);
            const fallbackLineHeight = Number.isFinite(lineHeight)
                ? lineHeight
                : (parseFloat(style.fontSize) || 16) * 1.4;
            mirror.style.width = `${textarea.clientWidth}px`;
            mirror.style.padding = `${style.paddingTop} ${style.paddingRight} ${style.paddingBottom} ${style.paddingLeft}`;
            mirror.style.font = style.font;
            mirror.style.fontSize = style.fontSize;
            mirror.style.fontFamily = style.fontFamily;
            mirror.style.fontWeight = style.fontWeight;
            mirror.style.lineHeight = style.lineHeight;
            mirror.style.letterSpacing = style.letterSpacing;
            mirror.style.textTransform = style.textTransform;
            mirror.style.textIndent = style.textIndent;
            mirror.style.tabSize = style.tabSize;
            mirror.textContent = '';
            mirror.append(document.createTextNode(text.substring(0, anchor)));
            const marker = document.createElement('span');
            marker.textContent = text[anchor] || __xT("h-H");
            marker.style.display = 'inline-block';
            marker.style.width = '1px';
            marker.style.height = `${fallbackLineHeight}px`;
            mirror.append(marker);
            const caretY = marker.offsetTop;
            let target = caretY - textarea.clientHeight * constants.QUICK_EDIT.EDITOR_SCROLL_ALIGNMENT_RATIO;
            const max = Math.max(0, textarea.scrollHeight - textarea.clientHeight);
            target = dependencies.clamp(target + fallbackLineHeight / 2, 0, max);
            textarea.scrollTop = target;
        }
        catch (e) {
            dependencies.log('scrollTextareaToSelection failed', e);
        }
    }
    function scrollMessageToComfortPosition(mesEl) {
        const scrollEl = dependencies.getChatScrollElement();
        if (!mesEl || !scrollEl)
            return;
        try {
            const vp = scrollEl.getBoundingClientRect();
            const rect = mesEl.getBoundingClientRect();
            const delta = rect.top - vp.top;
            const nextTop = scrollEl.scrollTop + delta - constants.QUICK_EDIT.SCROLL_INTO_VIEW_OFFSET;
            scrollEl.scrollTo({ top: Math.max(0, nextTop), behavior: 'auto' });
        }
        catch {
        }
    }
    async function replaceSelectionPunctuation(info, patterns, replacement) {
        const ctx = dependencies.getHostContext();
        if (!info || !dependencies.isSelectionCurrent(info) || getCurrentEditTextarea()) {
            throw new Error(__xT("x75SvbPCAx4TO0J01hiIbZGfAkHNnAPtPYvx7bn3PsGWXOKN"));
        }
        const { mesId, selectionCtx, source: { message, text, swipe } } = info;
        function replaceIn(raw) {
            const ranges = dependencies.locateUniqueSelection(raw, selectionCtx, patterns);
            if (!ranges)
                throw new Error(__xT("GhJz50SQovoIYRGE_emj8pwPZyTPgt8segQe1Ke2ihI_BLhw5cmEOGB36NkDaQu_v2Tc9sqWTb2hLEs_AcJwSdRDb96e1D"));
            let result = '', cursor = 0;
            for (const range of ranges) {
                result += raw.slice(cursor, range.start) + replacement;
                cursor = range.end;
            }
            return result + raw.slice(cursor);
        }
        const next = replaceIn(text);
        if (next === text)
            return;
        const display = message.extra?.display_text;
        const nextDisplay = display ? (display === text ? next : replaceIn(display)) : null;
        if (typeof ctx.saveChat !== 'function' || typeof ctx.updateMessageBlock !== 'function')
            throw new Error(__xT("PtwHGR9MXAx5gM4t9GCe0XBN"));
        const swipes = message.swipes;
        if (swipes?.length && (!Number.isInteger(swipe) || swipes[swipe] !== text))
            throw new Error(__xT("sxsf6elBx8coPimVpIEtBwro1CyUvNpIY0q"));
        if (nextDisplay !== null)
            message.extra.display_text = nextDisplay;
        message.mes = next;
        if (swipes?.length)
            swipes[swipe] = next;
        const events = dependencies.getHostEventTypes(ctx);
        async function emit(type) {
            if (type && ctx.eventSource?.emit)
                await ctx.eventSource.emit(type, mesId);
            if (dependencies.getCurrentChatId() !== info.source.chatId ||
                dependencies.getHostContext()?.chat?.[mesId] !== message || message.swipe_id !== swipe) {
                throw new Error(__xT("MtAKFDC5Zz_qQ0w0m4s0r5dZrAOylKAKpUlQvC5Shb2Sma9MGaE"));
            }
        }
        await emit(events.MESSAGE_EDITED);
        ctx.updateMessageBlock(mesId, message);
        await emit(events.MESSAGE_UPDATED);
        await ctx.saveChat();
    }
    function getCurrentEditTextarea() {
        const el = document.querySelector(constants.QUICK_EDIT.EDIT_TEXTAREA_SELECTOR);
        return el && isElementVisible(el) ? el : null;
    }
    function getEditingMessageElement() {
        const textarea = getCurrentEditTextarea();
        return textarea?.closest?.('#chat .mes[mesid]') || null;
    }
    async function waitForEditTextarea(mesEl, timeoutMs) {
        const eventTypes = dependencies.getHostEventTypes();
        return dependencies.waitForDom({ root: mesEl || dependencies.getChatContainer(), timeoutMs, events: [eventTypes.MESSAGE_UPDATED], find: () => {
                const current = getCurrentEditTextarea();
                if (current)
                    return current;
                const inner = mesEl?.querySelector?.('textarea');
                return inner && isElementVisible(inner) ? inner : null;
            } });
    }
    async function openMessageEdit(mesId) { return dependencies.openEditor(mesId); }
    function clickMessageDoneButton(mesEl) { return dependencies.commitEditor(mesEl); }
    function detachQuickEditOutsideListener() {
        try {
            state.editing.quickEditState?.detachOutside?.();
        }
        catch {
        }
        if (state.editing.quickEditState)
            state.editing.quickEditState.detachOutside = null;
    }
    function clearQuickEditState() {
        detachQuickEditOutsideListener();
        try {
            state.editing.quickEditState?.detachMonitor?.();
        }
        catch { }
        state.editing.quickEditState = null;
        const root = document.getElementById(constants.ROOT_ID);
        if (root)
            updateQuickEditButton(root);
    }
    function attachQuickEditMonitor(mesEl) {
        if (!state.editing.quickEditState)
            return;
        const editState = state.editing.quickEditState;
        const ctx = dependencies.getHostContext();
        const eventTypes = dependencies.getHostEventTypes(ctx);
        const events = [eventTypes.MESSAGE_UPDATED, eventTypes.MESSAGE_DELETED, eventTypes.CHAT_CHANGED].filter(Boolean);
        const check = () => { if (state.editing.quickEditState === editState && !getCurrentEditTextarea())
            clearQuickEditState(); };
        const observer = window.MutationObserver ? new MutationObserver(check) : null;
        observer?.observe(mesEl || dependencies.getChatContainer(), { childList: true, subtree: true });
        events.forEach((event) => ctx?.eventSource?.on?.(event, check));
        let detached = false;
        editState.detachMonitor = () => {
            if (detached)
                return;
            detached = true;
            observer?.disconnect();
            events.forEach((event) => ctx?.eventSource?.removeListener?.(event, check));
        };
    }
    function waitForEditorClosed(mesEl, timeoutMs = 2000) {
        if (!getCurrentEditTextarea())
            return Promise.resolve(true);
        return new Promise((resolve) => {
            const ctx = dependencies.getHostContext();
            const eventTypes = dependencies.getHostEventTypes(ctx);
            const events = [eventTypes.MESSAGE_UPDATED, eventTypes.MESSAGE_DELETED, eventTypes.CHAT_CHANGED].filter(Boolean);
            let settled = false;
            const observer = window.MutationObserver ? new MutationObserver(check) : null;
            let timer = null;
            function finish(closed) {
                if (settled)
                    return;
                settled = true;
                clearTimeout(timer);
                observer?.disconnect();
                events.forEach((event) => ctx?.eventSource?.removeListener?.(event, check));
                resolve(closed);
            }
            function check() { if (!getCurrentEditTextarea())
                finish(true); }
            observer?.observe(mesEl || dependencies.getChatContainer(), { childList: true, subtree: true });
            events.forEach((event) => ctx?.eventSource?.on?.(event, check));
            timer = setTimeout(() => finish(!getCurrentEditTextarea()), timeoutMs);
            check();
        });
    }
    function attachQuickEditOutsideListener() {
        if (!state.editing.quickEditState)
            return;
        detachQuickEditOutsideListener();
        const onPointerDown = ({ target }) => {
            if (!state.editing.quickEditState)
                return;
            const root = document.getElementById(constants.ROOT_ID);
            if (root?.contains(target) || target.closest?.('#stcj-radial'))
                return;
            const mesEl = document.querySelector(`#chat .mes[mesid="${state.editing.quickEditState.mesId}"]`);
            if (mesEl && mesEl.contains(target))
                return;
            const ta = getCurrentEditTextarea();
            if (ta && ta.contains(target))
                return;
            void quickEditSave();
        };
        state.editing.quickEditState.detachOutside = dependencies.listenChatSurface('pointerdown', onPointerDown, true);
    }
    async function quickEditOpen(capturedSelection) {
        if (state.editing.quickEditBusy)
            return false;
        state.editing.quickEditBusy = true;
        try {
            if (state.favorites.pinMode) {
                dependencies.toastWarn(__xT("Ad1ADQ0F1EsVmUY9O6ZHH4s_Z9EbMB0yvxB5-Npd_JiDMohQ6m7Fgf57gGSENU"));
                dependencies.setPinMode(false);
            }
            const scrollEl = dependencies.getChatScrollElement();
            const scrollTop = scrollEl ? scrollEl.scrollTop : null;
            const winPos = dependencies.captureWindowScroll();
            const chatId = dependencies.getCurrentChatId();
            const selectionInfo = capturedSelection === undefined ? dependencies.getSelectionInfo() : capturedSelection;
            const targetMesId = selectionInfo?.mesId ?? dependencies.getCurrentFloor().id;
            if (targetMesId == null) {
                dependencies.toastWarn(__xT("JeiLUqqw0vTFbJjR2KnTraXS0zu"));
                return false;
            }
            await dependencies.trySlashChatJump(targetMesId);
            dependencies.restoreWindowScrollStable(winPos);
            const mesEl = await dependencies.waitForMessageElement(targetMesId, 2000);
            if (!mesEl) {
                dependencies.toastWarn(__xT("41t02Yvl24m0-QvNBYwZ9Ohhix0ZhWva5QWPvbIOSNIQeUYZqWlcujawyC61tBnEdvqcsa"));
                return false;
            }
            let selectionCtx = null;
            if (selectionInfo?.mesId === targetMesId)
                selectionCtx = selectionInfo.selectionCtx;
            if (!selectionCtx && capturedSelection === undefined) {
                const textContainer = getMessageTextContainer(mesEl);
                selectionCtx = textContainer ? dependencies.getSelectionContextInElement(textContainer, { win: window, doc: document }) : null;
            }
            if (chatId !== dependencies.getCurrentChatId())
                return false;
            if (!await openMessageEdit(targetMesId)) {
                dependencies.toastWarn(__xT("nOQ9IaDpmtnkILCTSY9mRmC0lmBEOGRn"));
                return false;
            }
            const textarea = await waitForEditTextarea(mesEl, 5000);
            if (!textarea) {
                dependencies.toastWarn(__xT("3ta5e5dhGI4fc2o869xSCgxZD6XtpK6ctsWbpvwtmh17Dw"));
                return false;
            }
            dependencies.scrollMessageInChat(mesEl, 'start', 'auto');
            dependencies.restoreWindowScrollStable(winPos);
            await dependencies.sleep(32);
            dependencies.scrollMessageInChat(mesEl, 'start', 'auto');
            dependencies.restoreWindowScrollStable(winPos);
            if (selectionCtx?.selectedText?.trim()) {
                const raw = textarea.value;
                const ctxRaw = dependencies.getRawMessageTextFromContext(targetMesId);
                const match = dependencies.computeBestMatchForTextarea(raw, ctxRaw, selectionCtx);
                textarea.focus();
                if (match) {
                    textarea.setSelectionRange(match.start, match.end);
                    scrollTextareaToSelection(textarea, match.start, match.end);
                }
                else {
                    scrollTextareaToSelection(textarea);
                    dependencies.toastInfo(__xT("f-4hgvIxmL19Si27viz9FDqM1PGP5RheVfI4TnPH2-_9OJwlEFyKLk6Nz2CwAHKz82VaYe362GKYvX6GJ2VCN5IfMUk2Ze24P-L1XWsQJeFrbLgiHqkyJ9fICbrYtEb6mF--fbpTXzfBHaefjrVOsfWqm-tJnwTKeQas55oco42Wzw"));
                }
            }
            else {
                textarea.focus();
                scrollTextareaToSelection(textarea);
            }
            state.editing.quickEditState = {
                mesId: targetMesId,
                scrollTop,
                scrollEl,
                selectionCtx,
                detachOutside: null,
                detachMonitor: null,
                chatId: dependencies.getCurrentChatId(),
            };
            attachQuickEditOutsideListener();
            attachQuickEditMonitor(mesEl);
            const root = document.getElementById(constants.ROOT_ID);
            if (root)
                updateQuickEditButton(root);
            return true;
        }
        finally {
            state.editing.quickEditBusy = false;
        }
    }
    async function quickEditSave() {
        if (state.editing.quickEditBusy)
            return false;
        const existingEditor = getCurrentEditTextarea();
        if (!state.editing.quickEditState && !existingEditor)
            return false;
        state.editing.quickEditBusy = true;
        try {
            const editState = state.editing.quickEditState;
            if (editState?.chatId && editState.chatId !== dependencies.getCurrentChatId()) {
                clearQuickEditState();
                return false;
            }
            const mesEl = (editState ? dependencies.getMessageElement(editState.mesId) : null) || getEditingMessageElement();
            if (!mesEl) {
                clearQuickEditState();
                return false;
            }
            const scrollEl = editState?.scrollEl || dependencies.getChatScrollElement();
            const restoreTop = editState?.scrollTop;
            const editorClosed = waitForEditorClosed(mesEl, 2000);
            if (!clickMessageDoneButton(mesEl)) {
                clearQuickEditState();
                return false;
            }
            await editorClosed;
            clearQuickEditState();
            if (scrollEl && typeof restoreTop === 'number' && Number.isFinite(restoreTop)) {
                try {
                    scrollEl.scrollTo({ top: restoreTop, behavior: 'auto' });
                }
                catch {
                    scrollEl.scrollTop = restoreTop;
                }
            }
            return true;
        }
        finally {
            state.editing.quickEditBusy = false;
        }
    }
    async function handleQuickEditAction(selectionInfo) {
        if (getCurrentEditTextarea()) {
            return quickEditSave();
        }
        return quickEditOpen(selectionInfo);
    }
    function getSelectedMessageIdForDelete(selection = dependencies.getSelectionInfo()) {
        if (selection && Number.isInteger(selection.mesId)) {
            return selection.mesId;
        }
        return dependencies.getLastMessageId();
    }
    function getNativeSwipeDeletionIndex(ctx, targetMesId) {
        const message = ctx?.chat?.[targetMesId];
        const selectedSwipe = Number(message?.swipe_id);
        const swipes = Array.isArray(message?.swipes) ? message.swipes : [];
        const confirmationEnabled = !!ctx?.powerUserSettings?.confirm_message_delete;
        const isLatestMessage = targetMesId === ctx.chat.length - 1;
        const validSwipe = Number.isInteger(selectedSwipe) && selectedSwipe >= 0 && selectedSwipe < swipes.length;
        return confirmationEnabled && isLatestMessage && !message?.is_user && swipes.length > 1 && validSwipe
            ? selectedSwipe
            : undefined;
    }
    async function requestNativeMessageDelete(selectionInfo) {
        if (state.editing.quickDeleteBusy)
            return false;
        if (getCurrentEditTextarea()) {
            dependencies.toastWarn(__xT("0j6xtvJ6IjpOoRrqymNEYlxjdTXtpasFDvXad44CKZ37Dw"));
            return false;
        }
        const ctx = dependencies.getHostContext();
        const targetMesId = getSelectedMessageIdForDelete(selectionInfo);
        if (!Array.isArray(ctx?.chat) || !ctx.chat[targetMesId]) {
            dependencies.toastWarn(__xT("JeiLUqqw0vTLClpB2KnTraXS0zu"));
            return false;
        }
        state.editing.quickDeleteBusy = true;
        try {
            let mesEl = dependencies.getMessageElement(targetMesId);
            if (!mesEl) {
                const chatId = dependencies.getCurrentChatId();
                const targetMessage = ctx.chat[targetMesId];
                await dependencies.executeChatJump(targetMesId);
                mesEl = await dependencies.waitForMessageElement(targetMesId, 2000);
                if (chatId !== dependencies.getCurrentChatId() || dependencies.getHostContext()?.chat?.[targetMesId] !== targetMessage)
                    return false;
            }
            if (!mesEl) {
                dependencies.toastWarn(__xT("GC87xKoMHyLq8Y97zxKWaXnffLyEIoD0Ux0XLVN_9CDHMuFU"));
                return false;
            }
            if (typeof ctx.deleteMessage === 'function') {
                const swipeDeletionIndex = getNativeSwipeDeletionIndex(ctx, targetMesId);
                await ctx.deleteMessage(targetMesId, swipeDeletionIndex, true);
                return true;
            }
            if (!await dependencies.openEditor(targetMesId))
                return false;
            const deleteButton = mesEl.querySelector('.mes_edit_delete');
            if (!(deleteButton instanceof HTMLElement)) {
                dependencies.toastWarn(__xT("1NZbBvyvOHpnY2zgAOieEFv5v4p1lLYxa5hrIsBM4ruxcQhUHoYGSBoIztkENU"));
                return false;
            }
            deleteButton.click();
            return true;
        }
        catch (error) {
            dependencies.log(__xT("kHWvfN7dBws5AAVD"), error);
            dependencies.toastError(__xT("t3dJCs23dLB5c4HzttY5coYy3TdtpK6ctsWbpvwtmh17Dw"));
            return false;
        }
        finally {
            state.editing.quickDeleteBusy = false;
        }
    }
    return { replaceSelectionPunctuation, isElementVisible, updateQuickEditButton, getMessageTextContainer, ensureQuickEditMirror, scrollTextareaToSelection, scrollMessageToComfortPosition, getCurrentEditTextarea, getEditingMessageElement, waitForEditTextarea, openMessageEdit, clickMessageDoneButton, detachQuickEditOutsideListener, clearQuickEditState, attachQuickEditMonitor, waitForEditorClosed, attachQuickEditOutsideListener, quickEditOpen, quickEditSave, handleQuickEditAction, getSelectedMessageIdForDelete, getNativeSwipeDeletionIndex, requestNativeMessageDelete };
}
