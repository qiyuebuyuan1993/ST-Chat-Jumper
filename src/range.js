import { T as __xT } from "./textTable.js?v=4.5.1";
import { navigationRenderEnabled, renderMessageBlocks } from "./render-message.js?v=4.5.1";
import * as constants from "./constants.js?v=4.5.1";
export const requiredServices = [
    "captureViewportAnchor",
    "captureWindowScroll",
    "formatRangePagingModeLabel",
    "getChatContainer",
    "getChatScrollElement",
    "getCurrentChatId",
    "getCurrentEditTextarea",
    "getHostContext",
    "getMessageElement",
    "getReadingMessage",
    "getRangeContext",
    "getRangePagingMode",
    "getRangeStep",
    "isHostManagedChatView",
    "jumpToMessage",
    "log",
    "restoreViewportAnchor",
    "restoreWindowScrollStable",
    "scrollMessageInChat",
    "showHostDialog",
    "sleep",
    "toastError",
    "toastInfo",
    "toastSuccess",
    "toastWarn",
    "waitForMessageElement"
];
export function createFeature({ state, dependencies }) {
    let pendingRender;
    function cancelNavigationRender() {
        clearTimeout(pendingRender);
        pendingRender = null;
    }
    function scheduleNavigationRender(targetId) {
        cancelNavigationRender();
        const ctx = dependencies.getHostContext();
        if (!ctx?.chat?.length || !navigationRenderEnabled(ctx) || dependencies.isHostManagedChatView())
            return;
        const range = state.range.activeRange;
        const seq = state.range.rangeOperationSeq;
        const chatId = dependencies.getCurrentChatId(ctx);
        const anchor = targetId == null ? dependencies.getReadingMessage() : dependencies.getMessageElement(targetId);
        if (!anchor?.isConnected)
            return;
        const center = Number(anchor.getAttribute('mesid'));
        if (!Number.isSafeInteger(center) || !ctx.chat[center])
            return;
        const candidates = [center, center + 1, center - 1]
            .filter(id => ctx.chat[id] && (!range || (id >= range.start && id <= range.end)))
            .map(id => ({ id, row: id === center ? anchor : dependencies.getMessageElement(id),
            message: ctx.chat[id], text: ctx.chat[id].mes, swipe: ctx.chat[id].swipe_id }))
            .filter(item => item.row?.isConnected);
        const current = () => {
            if (timer !== pendingRender || state.lifecycle.instanceDestroyed || state.range.rangeBusy ||
                range !== state.range.activeRange || seq !== state.range.rangeOperationSeq || document.hidden)
                return false;
            const live = dependencies.getHostContext();
            return navigationRenderEnabled(live) && dependencies.getCurrentChatId(live) === chatId &&
                candidates.every(({ id, row, message, text, swipe }) => row.isConnected &&
                    live?.chat?.[id] === message && message.mes === text && message.swipe_id === swipe &&
                    Number(row.getAttribute('mesid')) === id);
        };
        const timer = setTimeout(() => {
            if (!current())
                return;
            const rows = candidates.map(item => item.row);
            renderMessageBlocks(dependencies.getHostContext(), null, () => { }, { rows, current })
                .catch(error => dependencies.log('Navigation render failed', error));
        }, 120);
        pendingRender = timer;
    }
    function formatRangeText(range) {
        if (!range)
            return '-';
        return `${range.start}-${range.end}`;
    }
    function updateRangeButtons(root) {
        for (const bar of root.querySelectorAll('.stcj-bar'))
            updateBarRange(bar);
    }
    function updateBarRange(root) {
        const rangeBtn = root.querySelector('.stcj-btn[data-action="showRange"]');
        const resetBtn = root.querySelector('.stcj-btn[data-action="resetRange"]');
        const editBtn = root.querySelector('.stcj-range-chip-main[data-action="editRange"]');
        const rangePrevBtn = root.querySelector('.stcj-btn[data-action="rangePrev"]');
        const rangeNextBtn = root.querySelector('.stcj-btn[data-action="rangeNext"]');
        const rangeStack = root.querySelector('.stcj-range-stack');
        const rangeChip = root.querySelector('.stcj-range-chip');
        const rangeLabel = root.querySelector('.stcj-range-chip-label');
        const rangeValue = root.querySelector('.stcj-range-chip-value');
        const isActive = !!state.range.activeRange;
        const currentText = formatRangeText(state.range.activeRange);
        root.classList.toggle('stcj-range-active', isActive);
        if (rangeChip) {
            rangeChip.classList.toggle('stcj-show', isActive);
            rangeChip.setAttribute('aria-hidden', isActive ? 'false' : 'true');
            rangeChip.classList.toggle('stcj-disabled', !isActive);
        }
        if (rangeStack) {
            rangeStack.classList.toggle('stcj-show', isActive);
            rangeStack.classList.toggle('stcj-hidden', !isActive);
            rangeStack.setAttribute('aria-hidden', isActive ? 'false' : 'true');
        }
        if (rangeValue)
            rangeValue.textContent = currentText;
        if (rangeBtn) {
            rangeBtn.title = isActive
                ? `${__xT("Ea8M71lGBLeobzHLV7QV-Yifc2IZpw")}${currentText}${__xT("huL")}` : __xT("9joteymcrdK0l9yHWtV3jplNovKkLqOWVQGQudrc0Z490D");
            rangeBtn.classList.toggle('stcj-hidden', isActive);
        }
        if (resetBtn) {
            resetBtn.classList.toggle('stcj-hidden', !isActive);
            resetBtn.classList.toggle('stcj-disabled', !isActive);
            resetBtn.title = isActive
                ? `${__xT("AL8ksHrebKPj5n_L5r5n82y0CMBvRkJh")}${currentText}${__xT("huL")}` : __xT("sxx4EwL16QPBkIppvzcpycfPBxT");
        }
        if (editBtn) {
            editBtn.classList.toggle('stcj-disabled', !isActive);
            editBtn.title = isActive ? `${__xT("7wD4at6w10SXcODOU-z")}${currentText}${__xT("huL")}` : __xT("aAN9hiE_BJSRyOy4lm1AMzIYw3pqga");
        }
        if (rangeLabel) {
            rangeLabel.title = isActive ? `${__xT("7wD4at6w10SXcODOU-z")}${currentText}${__xT("huL")}` : __xT("aAN9hiE_BJSRyOy4lm1AMzIYw3pqga");
        }
        if (rangePrevBtn) {
            const atStart = !isActive || (state.range.activeRange && state.range.activeRange.start <= 0);
            rangePrevBtn.classList.toggle('stcj-disabled', !!atStart);
            rangePrevBtn.title = isActive
                ? (atStart ? __xT("DQGq5K2xIpNWJ0yymsb51wso") : __xT("OsYo_p8MDEDEyBUc"))
                : __xT("aLXi_VnboiOEyBUc");
        }
        if (rangeNextBtn) {
            let atEnd = !isActive;
            if (isActive) {
                try {
                    const ctx = window.SillyTavern?.getContext?.();
                    const maxId = Array.isArray(ctx?.chat) ? ctx.chat.length - 1 : state.range.activeRange.end;
                    atEnd = state.range.activeRange.end >= maxId;
                }
                catch {
                    atEnd = false;
                }
            }
            rangeNextBtn.classList.toggle('stcj-disabled', !!atEnd);
            rangeNextBtn.title = isActive
                ? (atEnd ? __xT("DQGq5K2xIpLMJ0yymsb51wso") : __xT("OsycB-8MDEDEyBUc"))
                : __xT("aLXi_VnboiOEyBUc");
        }
    }
    function setActiveRange(range) {
        state.range.activeRange = range;
        const root = document.getElementById(constants.ROOT_ID);
        if (root)
            updateRangeButtons(root);
    }
    function parseRangeInput(raw, maxId) {
        if (typeof raw !== 'string')
            return null;
        const trimmed = raw.trim().replace(/\s+/g, '');
        const singleMatch = trimmed.match(/^(\d+)$/);
        if (singleMatch) {
            const target = Number(singleMatch[1]);
            if (!Number.isInteger(target) || target < 0 || target > maxId)
                return null;
            const ctx = dependencies.getRangeContext();
            const start = Math.max(0, target - ctx);
            const end = Math.min(maxId, target + ctx);
            return { start, end, jumpTo: target };
        }
        const rangeMatch = trimmed.match(/^(\d+)-(\d+)$/);
        if (!rangeMatch)
            return null;
        const start = Number(rangeMatch[1]);
        const end = Number(rangeMatch[2]);
        if (!Number.isInteger(start) || !Number.isInteger(end))
            return null;
        if (start < 0 || start > end || end > maxId)
            return null;
        return { start, end };
    }
    async function showRangePrompt(maxId) {
        const ctxN = dependencies.getRangeContext();
        const totalFloors = maxId + 1;
        let tip = `${__xT("O2kHDw")}${totalFloors}${__xT("xR8CNFxnPq5RZU")}${maxId}${__xT("huL")}`;
        if (state.range.activeRange) {
            tip += `${__xT("P9hjh6_dtZsElYC9")}${state.range.activeRange.start}-${state.range.activeRange.end}`;
        }
        tip += `${__xT("m9ZL8ycYVCo_aBNxk1NPGky0iJ7QO3BI")}${ctxN}${__xT("D_c0IqBvBLeob0z3YiXuhR5Y41eNXD")}`;
        const defaultValue = state.range.activeRange
            ? `${state.range.activeRange.start}-${state.range.activeRange.end}`
            : `${Math.max(0, maxId)}`;
        if (dependencies.isHostManagedChatView())
            tip += __xT("f0TOCe6vZiBQ8IoF5e283IW-QlgxXXWHXDVwgn3igNWAmP2cgS8LGDXnrVFkPWeNARR02xwyYF015YDCKDHVMVEXzZyS_9GjPhh8RU");
        const value = await dependencies.showHostDialog('INPUT', tip, defaultValue);
        if (typeof value !== 'string')
            return null;
        return value.trim();
    }
    async function showFloorRangeImpl(rawInput = null) {
        const ctx = window.SillyTavern?.getContext?.();
        const chat = Array.isArray(ctx?.chat) ? ctx.chat.slice() : null;
        const chatId = dependencies.getCurrentChatId(ctx);
        const operationSeq = ++state.range.rangeOperationSeq;
        const chatEl = dependencies.getChatContainer();
        if (!chat || !chatEl || chat.length === 0) {
            dependencies.toastWarn(__xT("JWoUntzwYxUjlCyTuaZE4YC1QlpoolaHVjZkplRs"));
            return false;
        }
        const maxId = chat.length - 1;
        const input = typeof rawInput === 'string' ? rawInput.trim() : await showRangePrompt(maxId);
        if (!input) {
            if (typeof rawInput !== 'string') {
                dependencies.toastInfo(__xT("NopV2x2h-iD"));
            }
            return false;
        }
        const range = parseRangeInput(input, maxId);
        if (!range) {
            dependencies.toastError(`${__xT("LaRZhPOhaKJ5HOrChdPvtjPY4resXD")}${maxId}${__xT("l1F4xY3bJX_M8Iizg8n2PZGU3Km_oSTHsmhrUDPo-iYI3uFU")}`);
            return false;
        }
        if (chatId !== dependencies.getCurrentChatId() || operationSeq !== state.range.rangeOperationSeq)
            return false;
        if (dependencies.isHostManagedChatView()) {
            if (typeof range.jumpTo === 'number')
                return dependencies.jumpToMessage(range.jumpTo, 'start');
            dependencies.toastWarn(__xT("PZUuu1Y9nK6WctsuHI58PEH3iH2fdo_ebF3_4YrPe-ybOicjN_FP1SxXWveibQ7BSjJTgJzpowBwApYtgEFv2panAnR5eWGeIbfmg9fv0HX4OpayZ9u"));
            return false;
        }
        if (typeof ctx.addOneMessage !== 'function') {
            dependencies.toastError(__xT("2L2xrgRC1ecYJcYTMIwwazSfw6saS7Gw8lNIjjnCZ5GPKkzbIRSrUkm629wrcvQM_ow1ftb2sjICvU"));
            return false;
        }
        if (chatId !== dependencies.getCurrentChatId() || operationSeq !== state.range.rangeOperationSeq)
            return false;
        chatEl.replaceChildren();
        for (let i = range.start; i <= range.end; i++) {
            await ctx.addOneMessage(chat[i], { forceId: i, scroll: false, showSwipes: false });
        }
        if (chatId !== dependencies.getCurrentChatId() || operationSeq !== state.range.rangeOperationSeq)
            return false;
        ctx.swipe?.refresh?.();
        setActiveRange(range);
        if (typeof range.jumpTo === 'number') {
            await dependencies.sleep(50);
            const targetEl = await dependencies.waitForMessageElement(range.jumpTo, 2000);
            if (targetEl) {
                const winPos = dependencies.captureWindowScroll();
                dependencies.scrollMessageInChat(targetEl, 'start', 'auto');
                dependencies.restoreWindowScrollStable(winPos);
                await dependencies.sleep(50);
                dependencies.scrollMessageInChat(targetEl, 'start', 'auto');
                dependencies.restoreWindowScrollStable(winPos);
            }
            else {
                dependencies.getChatScrollElement()?.scrollTo?.({ top: 0, behavior: 'auto' });
            }
            dependencies.toastSuccess(`${__xT("EcTI2AQmCqz2ln9_")}${range.jumpTo}${__xT("3BJcUNa5nmsgeRDwf0CRba")}${range.start}-${range.end}${__xT("huL")}`);
        }
        else {
            dependencies.getChatScrollElement()?.scrollTo?.({ top: 0, behavior: 'auto' });
            dependencies.toastSuccess(`${__xT("1l6tyStApoRWVjDwf0CRba")}${range.start}-${range.end}`);
        }
        return true;
    }
    async function restoreDefaultRangeView() {
        if (!state.range.activeRange) {
            dependencies.toastInfo(__xT("T8RghYuJv57ganyCzJXjc3vGLQN4YD"));
            return true;
        }
        const previousRange = state.range.activeRange ? { ...state.range.activeRange } : null;
        try {
            const ctx = window.SillyTavern?.getContext?.();
            const maxId = Array.isArray(ctx?.chat) && ctx.chat.length > 0 ? ctx.chat.length - 1 : null;
            if (typeof maxId === 'number' && state.range.activeRange.start <= 0 && state.range.activeRange.end >= maxId) {
                setActiveRange(null);
                dependencies.toastSuccess(__xT("x-vupWmJtrLwXKHH8ou"));
                return true;
            }
        }
        catch {
        }
        try {
            setActiveRange(null);
            if (typeof window.SillyTavern?.reloadCurrentChat === 'function') {
                await window.SillyTavern.reloadCurrentChat();
            }
            else if (typeof window.SillyTavern?.getContext === 'function') {
                const ctx = window.SillyTavern?.getContext?.();
                if (typeof ctx?.reloadCurrentChat === 'function') {
                    await ctx.reloadCurrentChat();
                }
                else {
                    dependencies.toastError(__xT("Q_l5hTvg0zkZvz8BV3UOBD1u6AzMG9-8zprXyX9ME8D"));
                    return false;
                }
            }
            else {
                dependencies.toastError(__xT("Q_l5hTvg0zkZvz8BV3UOBD1u6AzMG9-8zprXyX9ME8D"));
                if (previousRange)
                    setActiveRange(previousRange);
                return false;
            }
            dependencies.toastSuccess(__xT("DXJsUZHmxN9wrmltpj1xKoiB0zu"));
            return true;
        }
        catch (e) {
            if (previousRange)
                setActiveRange(previousRange);
            dependencies.log(__xT("Ve64XFZqALIie_d6kz1SU5Y626s"), e);
            dependencies.toastError(__xT("MoXmcBISH3N_Ey1gwR5fr3Yy3TdtpK6ctsWbpvwtmh17Dw"));
            return false;
        }
    }
    async function shiftFloorRangeImpl(direction) {
        if (dependencies.isHostManagedChatView()) {
            dependencies.toastWarn(__xT("ypeGw-4mYbXr5HL-2u1HYhOaMiETLmmeiePzUyrszaToVSETD9SKaNzMgnKlKyHtJ1H"));
            return false;
        }
        if (!state.range.activeRange) {
            dependencies.toastWarn(__xT("e5Ukk1HZ7vAWuwjDgDC6bhva6SxwVoRn"));
            return false;
        }
        const ctx = window.SillyTavern?.getContext?.();
        const chat = Array.isArray(ctx?.chat) ? ctx.chat.slice() : null;
        const chatId = dependencies.getCurrentChatId(ctx);
        const operationSeq = ++state.range.rangeOperationSeq;
        const chatEl = dependencies.getChatContainer();
        if (!chat || !chatEl || chat.length === 0) {
            dependencies.toastWarn(__xT("MAn08GVrd0kXZBmmY8T"));
            return false;
        }
        const maxId = chat.length - 1;
        const step = Math.max(1, dependencies.getRangeStep());
        const rangeSize = state.range.activeRange.end - state.range.activeRange.start + 1;
        const pagingMode = dependencies.getRangePagingMode();
        let newStart, newEnd;
        if (direction === 'next') {
            if (state.range.activeRange.end >= maxId) {
                dependencies.toastInfo(__xT("DXLj5fDTH2MVOKbETMf2YBxO0zu"));
                return false;
            }
            if (pagingMode === 'shift') {
                newStart = Math.min(state.range.activeRange.start + step, maxId);
                newEnd = Math.min(newStart + rangeSize - 1, maxId);
                newStart = Math.max(0, newEnd - rangeSize + 1);
            }
            else {
                newStart = state.range.activeRange.start;
                newEnd = Math.min(state.range.activeRange.end + step, maxId);
            }
        }
        else {
            if (state.range.activeRange.start <= 0) {
                dependencies.toastInfo(__xT("DXLj5fDTH2KfOKbETMf2YBxO0zu"));
                return false;
            }
            if (pagingMode === 'shift') {
                newEnd = Math.max(state.range.activeRange.end - step, 0);
                newStart = Math.max(newEnd - rangeSize + 1, 0);
                newEnd = Math.min(maxId, newStart + rangeSize - 1);
            }
            else {
                newStart = Math.max(state.range.activeRange.start - step, 0);
                newEnd = state.range.activeRange.end;
            }
        }
        if (newStart === state.range.activeRange.start && newEnd === state.range.activeRange.end) {
            dependencies.toastInfo(__xT("stAxEMX3cifSJmwFbGm0qH7I"));
            return false;
        }
        if (typeof ctx.addOneMessage !== 'function') {
            dependencies.toastError(__xT("2L2xrgRC1ecYJcYTMIwwazSfw6saS7Gw8lNIjjnCZ5GPKkzbIRSrUkm629wrcvQM6HA5m2b2sjICvU"));
            return false;
        }
        const anchorState = dependencies.captureViewportAnchor();
        const winPos = dependencies.captureWindowScroll();
        if (chatId !== dependencies.getCurrentChatId() || operationSeq !== state.range.rangeOperationSeq)
            return false;
        chatEl.replaceChildren();
        for (let i = newStart; i <= newEnd; i++) {
            await ctx.addOneMessage(chat[i], { forceId: i, scroll: false, showSwipes: false });
        }
        const range = { start: newStart, end: newEnd };
        if (chatId !== dependencies.getCurrentChatId() || operationSeq !== state.range.rangeOperationSeq)
            return false;
        ctx.swipe?.refresh?.();
        setActiveRange(range);
        if (anchorState) {
            const anchorStillVisible = anchorState.mesId >= newStart && anchorState.mesId <= newEnd;
            if (anchorStillVisible) {
                await dependencies.waitForMessageElement(anchorState.mesId, 1000);
                dependencies.restoreViewportAnchor(anchorState);
                dependencies.restoreWindowScrollStable(winPos);
                await dependencies.sleep(32);
                dependencies.restoreViewportAnchor(anchorState);
                dependencies.restoreWindowScrollStable(winPos);
            }
            else {
                const fallbackId = direction === 'next' ? newStart : newEnd;
                const fallbackEl = await dependencies.waitForMessageElement(fallbackId, 1000);
                if (fallbackEl) {
                    dependencies.scrollMessageInChat(fallbackEl, 'start', 'auto');
                    dependencies.restoreWindowScrollStable(winPos);
                }
                else {
                    const se = dependencies.getChatScrollElement();
                    if (se) {
                        se.scrollTo?.({ top: direction === 'next' ? 0 : se.scrollHeight, behavior: 'auto' });
                        dependencies.restoreWindowScrollStable(winPos);
                    }
                }
            }
        }
        dependencies.toastSuccess(`${__xT("Ec4p_p-Kou1YbYC9")}${newStart}-${newEnd}${__xT("hBL")}${dependencies.formatRangePagingModeLabel(pagingMode)}${__xT("EuXpeLPx")}`);
        return true;
    }
    async function runRangeTransaction(operation) {
        if (state.range.rangeBusy) {
            dependencies.toastInfo(__xT("T8bdx-j2Yr9Qi-mUYz8tpWFr-zv8hTbIKNw"));
            return false;
        }
        const ctx = dependencies.getHostContext();
        const swipeState = ctx?.swipe?.state?.();
        if (state.editing.quickEditState || dependencies.getCurrentEditTextarea()) {
            dependencies.toastWarn(__xT("Xj9hNlRodgpIfjUzu5RtyTFjguusFv8IVKGLqW1jGfnqJxFqGaE"));
            return false;
        }
        if (swipeState && swipeState !== 'none') {
            dependencies.toastWarn(__xT("Ql_bE8cZ79ubAGUNsXSm_YkUHbIeU3SCfWbO5PhnjaRYk9wfqv8ZUD"));
            return false;
        }
        state.range.rangeBusy = true;
        try {
            const result = await operation();
            if (result && state.range.activeRange)
                scheduleNavigationRender(state.range.activeRange.jumpTo);
            return result;
        }
        finally {
            state.range.rangeBusy = false;
        }
    }
    function showFloorRange(rawInput = null) { return runRangeTransaction(() => showFloorRangeImpl(rawInput)); }
    function shiftFloorRange(direction) { return runRangeTransaction(() => shiftFloorRangeImpl(direction)); }
    return { cancelNavigationRender, scheduleNavigationRender, formatRangeText, updateRangeButtons, setActiveRange, parseRangeInput, showRangePrompt, showFloorRangeImpl, restoreDefaultRangeView, shiftFloorRangeImpl, runRangeTransaction, showFloorRange, shiftFloorRange };
}
