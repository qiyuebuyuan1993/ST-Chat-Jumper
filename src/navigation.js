import { T as __xT } from "./textTable.js?v=4.5.1";
import { measureReadingFloor } from "./visible-floor.js?v=4.5.1";
import * as constants from "./constants.js?v=4.5.1";
export const requiredServices = [
    "clamp",
    "executeChatJump",
    "getChatContainer",
    "getChatScrollElement",
    "getCurrentChatId",
    "getHostContext",
    "getHostEventTypes",
    "getMessageElement",
    "log",
    "swipeLatest", "scheduleNavigationRender",
    "toastInfo",
    "toastWarn",
    "waitForDom"
];
export function createFeature({ state, dependencies, hostImports }) {
    function captureWindowScroll() {
        try {
            const se = document.scrollingElement || document.documentElement;
            return {
                x: (typeof window.scrollX === 'number' ? window.scrollX : se.scrollLeft) || 0,
                y: (typeof window.scrollY === 'number' ? window.scrollY : se.scrollTop) || 0,
            };
        }
        catch {
            return { x: 0, y: 0 };
        }
    }
    function restoreWindowScroll(pos) {
        if (!pos)
            return;
        try {
            const se = document.scrollingElement || document.documentElement;
            const curX = (typeof window.scrollX === 'number' ? window.scrollX : se.scrollLeft) || 0;
            const curY = (typeof window.scrollY === 'number' ? window.scrollY : se.scrollTop) || 0;
            if (curX === pos.x && curY === pos.y)
                return;
            window.scrollTo({ left: pos.x, top: pos.y, behavior: 'auto' });
        }
        catch {
        }
    }
    function restoreWindowScrollStable(pos) {
        restoreWindowScroll(pos);
        try {
            requestAnimationFrame(() => restoreWindowScroll(pos));
        }
        catch {
        }
        try {
            setTimeout(() => restoreWindowScroll(pos), 80);
        }
        catch {
        }
    }
    function scrollMessageInChat(mesEl, block, behavior = 'instant', alignment = null) {
        const scrollEl = alignment?.scroll ?? dependencies.getChatScrollElement();
        if (!mesEl || !scrollEl)
            return false;
        try {
            const vp = alignment?.vp ?? scrollEl.getBoundingClientRect();
            const rect = alignment?.box ?? mesEl.getBoundingClientRect();
            const edge = block === 'end' ? 'bottom' : 'top';
            let targetTop = scrollEl.scrollTop + (rect[edge] - vp[edge]) / (alignment?.vp.scale || 1);
            const max = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
            targetTop = dependencies.clamp(targetTop, 0, max);
            if (typeof scrollEl.scrollTo === 'function') {
                scrollEl.scrollTo({ top: targetTop, behavior: behavior === 'auto' ? 'instant' : behavior });
            }
            else {
                scrollEl.scrollTop = targetTop;
            }
            return true;
        }
        catch (e) {
            dependencies.log('scrollMessageInChat failed', e);
            return false;
        }
    }
    function getLastMessageId() {
        try {
            const ctx = window.SillyTavern?.getContext?.();
            if (ctx?.chat && Array.isArray(ctx.chat) && ctx.chat.length > 0) {
                return ctx.chat.length - 1;
            }
        }
        catch {
        }
        const lastMes = document.querySelector('#chat .mes.last_mes[mesid]');
        if (lastMes) {
            const id = parseInt(lastMes.getAttribute('mesid') || '', 10);
            if (!Number.isNaN(id))
                return id;
        }
        const nodes = document.querySelectorAll('#chat .mes[mesid]');
        if (nodes.length > 0) {
            const last = nodes[nodes.length - 1];
            const id = parseInt(last.getAttribute('mesid') || '', 10);
            if (!Number.isNaN(id))
                return id;
        }
        return 0;
    }
    function getLatestMessageElement() {
        const lastMes = document.querySelector('#chat .mes.last_mes[mesid]');
        if (lastMes)
            return lastMes;
        const nodes = document.querySelectorAll('#chat .mes[mesid]');
        return nodes.length ? nodes[nodes.length - 1] : null;
    }
    function triggerElementClick(el) {
        if (!el)
            return false;
        try {
            if (typeof el.click === 'function') {
                el.click();
                return true;
            }
            el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
            return true;
        }
        catch (e) {
            dependencies.log(__xT("lRO4_B8TGBL5AAVD"), e);
            return false;
        }
    }
    async function quickFlipLatestMessagePage(direction = 'right') {
        const isLeft = direction === 'left';
        if (!isLeft && direction !== 'right' && direction !== 'reroll')
            return false;
        const pageDirectionText = isLeft ? __xT("Q3MsPa") : __xT("QoMsPa");
        const ctx = dependencies.getHostContext();
        if (!ctx?.chat?.length) {
            dependencies.toastWarn(__xT("vkktYS9QhoXfkpcQaZf_AU"));
            return false;
        }
        if (isLeft && typeof ctx?.swipe?.to !== 'function') {
            dependencies.toastWarn(__xT("T8Rgh5scYVFYVvBgkHAQCHx8MJ_4YD"));
            return false;
        }
        const identity = dependencies.getCurrentChatId(ctx);
        try {
            if (!await dependencies.swipeLatest(isLeft ? hostImports.SWIPE_DIRECTION.LEFT : hostImports.SWIPE_DIRECTION.RIGHT, direction === 'reroll'))
                return false;
            if (identity !== dependencies.getCurrentChatId())
                return false;
            dependencies.scheduleNavigationRender(ctx.chat.length - 1);
            return true;
        }
        catch (e) {
            dependencies.log(__xT("gvo4Hji2zIL"), e);
            dependencies.toastInfo(`${__xT("6QlOy9F-izniV9u-sEfSLa")}${pageDirectionText}${__xT("O5j827Ju-iD")}`);
            return false;
        }
    }
    function getAnchorMessageElement() {
        const chat = dependencies.getChatContainer();
        if (!chat)
            return null;
        const scrollEl = dependencies.getChatScrollElement();
        if (!scrollEl)
            return getLatestMessageElement();
        const vpRect = scrollEl.getBoundingClientRect();
        const vpTop = Number.isFinite(vpRect.top) ? vpRect.top : 0;
        const vpBottom = Number.isFinite(vpRect.bottom) && vpRect.bottom > vpTop
            ? vpRect.bottom
            : window.innerHeight || document.documentElement.clientHeight || 0;
        const probeY = dependencies.clamp(vpTop + 2, 0, Math.max(0, (window.innerHeight || vpBottom) - 1));
        const probeX = dependencies.clamp(vpRect.left + Math.min(Math.max(vpRect.width / 2, 8), Math.max(8, vpRect.width - 8)), 0, Math.max(0, window.innerWidth - 1));
        try {
            const hit = document.elementsFromPoint(probeX, probeY)
                .map((el) => el.closest?.('#chat .mes[mesid]'))
                .find((el) => el && chat.contains(el));
            if (hit)
                return hit;
        }
        catch {
        }
        const nodes = chat.querySelectorAll?.('.mes[mesid]') || [];
        if (!nodes.length)
            return null;
        let covering = null;
        let coveringTop = -Infinity;
        let firstBelow = null;
        let firstBelowTop = Infinity;
        for (const el of nodes) {
            const rect = el.getBoundingClientRect();
            if (rect.bottom <= vpTop || rect.top >= vpBottom)
                continue;
            if (rect.top <= probeY && rect.bottom >= probeY && rect.top > coveringTop) {
                covering = el;
                coveringTop = rect.top;
            }
            else if (rect.top > probeY && rect.top < firstBelowTop) {
                firstBelow = el;
                firstBelowTop = rect.top;
            }
        }
        if (covering || firstBelow)
            return covering || firstBelow;
        for (const id of state.navigation.visibleMessageIds) {
            const el = dependencies.getMessageElement(id);
            if (el?.isConnected)
                return el;
        }
        return nodes[0];
    }
    function resetMessageVisibilityObservers() {
        try {
            state.navigation.messageVisibilityObserver?.disconnect();
        }
        catch { }
        state.navigation.messageVisibilityObserver = null;
        try {
            state.navigation.messageDomObserver?.disconnect();
        }
        catch { }
        state.navigation.messageDomObserver = null;
        state.navigation.visibleMessageIds.clear();
    }
    function scheduleMessageVisibilityObserverReset() {
        try {
            resetMessageVisibilityObservers();
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    try {
                        ensureMessageVisibilityObservers();
                    }
                    catch (error) {
                        console.warn('[STCJ] visibility-observer', { stage: 'ensure', error });
                    }
                });
            });
        }
        catch (error) {
            console.warn('[STCJ] visibility-observer', { stage: 'schedule', error });
        }
    }
    function ensureMessageVisibilityObservers() {
        const chat = dependencies.getChatContainer();
        if (!chat || state.navigation.messageDomObserver || typeof window.IntersectionObserver !== 'function')
            return;
        state.navigation.messageVisibilityObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
            const id = parseInt(entry.target.getAttribute('mesid') || '', 10);
            if (!Number.isNaN(id))
                entry.isIntersecting ? state.navigation.visibleMessageIds.add(id) : state.navigation.visibleMessageIds.delete(id);
        }), { root: dependencies.getChatScrollElement(), threshold: 0.01 });
        const observe = (root) => {
            if (!state.navigation.messageVisibilityObserver)
                return;
            if (root.matches?.('.mes[mesid]'))
                state.navigation.messageVisibilityObserver.observe(root);
            root.querySelectorAll?.('.mes[mesid]').forEach((el) => state.navigation.messageVisibilityObserver?.observe(el));
        };
        observe(chat);
        if (typeof window.MutationObserver === 'function') {
            state.navigation.messageDomObserver = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => node.nodeType === 1 && observe(node))));
            state.navigation.messageDomObserver.observe(chat, { childList: true, subtree: true });
        }
    }
    function measureCurrent(explicitRow) {
        return measureReadingFloor(dependencies.getChatContainer(), dependencies.getChatScrollElement(), explicitRow);
    }
    function getReadingMessage() { return measureCurrent()?.row ?? null; }
    function alignCurrentMessage(block, explicitRow) {
        const target = measureCurrent(explicitRow);
        return target ? scrollMessageInChat(target.row, block, 'auto', target) : false;
    }
    function getAnchorMesId() {
        const el = getAnchorMessageElement() ||
            document.querySelector('#chat .mes.last_mes[mesid]') ||
            document.querySelector('#chat .mes[mesid]');
        if (!el)
            return 0;
        const id = parseInt(el.getAttribute('mesid') || '', 10);
        return Number.isNaN(id) ? 0 : id;
    }
    function getCurrentFloor() {
        const ctx = dependencies.getHostContext();
        const total = Array.isArray(ctx?.chat) ? ctx.chat.length : 0;
        return { id: total ? measureCurrent()?.id ?? null : null, total };
    }
    function emitCurrentFloor() {
        const nav = state.navigation;
        const next = getCurrentFloor();
        if (nav.currentFloor && nav.currentFloor.id === next.id && nav.currentFloor.total === next.total)
            return;
        nav.currentFloor = next;
        for (const listener of [...nav.floorListeners]) {
            try {
                listener(next);
            }
            catch (error) {
                console.warn('[STCJ] current-floor listener failed', error);
            }
        }
    }
    function startCurrentFloorWatch() {
        const nav = state.navigation;
        const schedule = () => {
            if (nav.floorRaf)
                return;
            nav.floorRaf = requestAnimationFrame(() => { nav.floorRaf = null; emitCurrentFloor(); });
        };
        const onScroll = (event) => {
            const target = event.target;
            const chat = dependencies.getChatContainer();
            if (target === document || target === chat || target?.contains?.(chat))
                schedule();
        };
        const chat = dependencies.getChatContainer();
        const resize = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(schedule) : null;
        const observeMessages = (node) => {
            if (!resize || node?.nodeType !== 1)
                return;
            if (node.matches?.('.mes[mesid]'))
                resize.observe(node);
            node.querySelectorAll?.('.mes[mesid]').forEach((el) => resize.observe(el));
        };
        const mutation = chat && typeof window.MutationObserver === 'function'
            ? new window.MutationObserver((records) => {
                for (const record of records) {
                    record.addedNodes.forEach(observeMessages);
                    record.removedNodes.forEach((node) => node.nodeType === 1 && node.matches?.('.mes[mesid]') && resize?.unobserve(node));
                }
                schedule();
            })
            : null;
        mutation?.observe(chat, { childList: true, subtree: true });
        observeMessages(chat);
        if (chat)
            resize?.observe(chat);
        const visual = window.visualViewport;
        visual?.addEventListener?.('resize', schedule);
        visual?.addEventListener?.('scroll', schedule);
        document.addEventListener('scroll', onScroll, { capture: true, passive: true });
        window.addEventListener('resize', schedule, { passive: true });
        nav.floorWatchDetach = () => {
            document.removeEventListener('scroll', onScroll, { capture: true });
            window.removeEventListener('resize', schedule);
            visual?.removeEventListener?.('resize', schedule);
            visual?.removeEventListener?.('scroll', schedule);
            mutation?.disconnect();
            resize?.disconnect();
            if (nav.floorRaf)
                cancelAnimationFrame(nav.floorRaf);
            nav.floorRaf = null;
            nav.currentFloor = null;
        };
    }
    function watchCurrentFloor(listener) {
        const nav = state.navigation;
        nav.floorListeners.add(listener);
        if (!nav.floorWatchDetach)
            startCurrentFloorWatch();
        nav.currentFloor ||= getCurrentFloor();
        listener(nav.currentFloor);
        return () => {
            nav.floorListeners.delete(listener);
            if (!nav.floorListeners.size)
                stopCurrentFloorWatch();
        };
    }
    function stopCurrentFloorWatch() {
        const nav = state.navigation;
        nav.floorListeners.clear();
        nav.floorWatchDetach?.();
        nav.floorWatchDetach = null;
    }
    function captureViewportAnchor() {
        const scrollEl = dependencies.getChatScrollElement();
        const anchorEl = getAnchorMessageElement();
        if (!scrollEl || !anchorEl)
            return null;
        try {
            const mesId = parseInt(anchorEl.getAttribute('mesid') || '', 10);
            if (Number.isNaN(mesId))
                return null;
            const vp = scrollEl.getBoundingClientRect();
            const rect = anchorEl.getBoundingClientRect();
            return {
                mesId,
                offsetTop: rect.top - vp.top,
            };
        }
        catch {
            return null;
        }
    }
    function restoreViewportAnchor(state) {
        const scrollEl = dependencies.getChatScrollElement();
        if (!state || !scrollEl)
            return false;
        const el = document.querySelector(`#chat .mes[mesid="${state.mesId}"]`);
        if (!el)
            return false;
        try {
            const vp = scrollEl.getBoundingClientRect();
            const rect = el.getBoundingClientRect();
            const currentOffset = rect.top - vp.top;
            const delta = currentOffset - state.offsetTop;
            const max = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
            const targetTop = dependencies.clamp(scrollEl.scrollTop + delta, 0, max);
            scrollEl.scrollTo?.({ top: targetTop, behavior: 'auto' });
            if (typeof scrollEl.scrollTo !== 'function')
                scrollEl.scrollTop = targetTop;
            return true;
        }
        catch {
            return false;
        }
    }
    async function trySlashChatJump(mesId) { return dependencies.executeChatJump(mesId); }
    async function waitForMessageElement(mesId, timeoutMs) {
        const eventTypes = dependencies.getHostEventTypes();
        return dependencies.waitForDom({ root: dependencies.getChatContainer(), find: () => dependencies.getMessageElement(mesId), timeoutMs,
            events: [eventTypes.MORE_MESSAGES_LOADED, eventTypes.MESSAGE_RECEIVED, eventTypes.MESSAGE_UPDATED] });
    }
    async function jumpToMessage(mesId, block) {
        const chat = dependencies.getChatContainer();
        const scrollEl = dependencies.getChatScrollElement();
        if (!chat || !scrollEl)
            return false;
        const winPos = captureWindowScroll();
        const lastId = getLastMessageId();
        const targetId = dependencies.clamp(mesId, 0, lastId);
        let el = dependencies.getMessageElement(targetId);
        if (!el) {
            await trySlashChatJump(targetId);
            restoreWindowScrollStable(winPos);
            el = await waitForMessageElement(targetId, 2000);
        }
        if (el) {
            scrollMessageInChat(el, block, 'auto');
            restoreWindowScrollStable(winPos);
            return true;
        }
        if (targetId <= 0) {
            scrollEl.scrollTo({ top: 0, behavior: 'instant' });
            restoreWindowScrollStable(winPos);
            return true;
        }
        if (targetId >= lastId) {
            scrollEl.scrollTo({ top: scrollEl.scrollHeight, behavior: 'instant' });
            restoreWindowScrollStable(winPos);
            return true;
        }
        dependencies.toastWarn(__xT("eU2LKcWkuWZ4gAaKNVc7Zegg_QVLgdJ2FCM6vNewW4OqvQ9U2Acc8YHB83uzQlv1VOlpJbXI"));
        restoreWindowScrollStable(winPos);
        return false;
    }
    return { captureWindowScroll, restoreWindowScroll, restoreWindowScrollStable, scrollMessageInChat, getLastMessageId, getLatestMessageElement, triggerElementClick, quickFlipLatestMessagePage, getAnchorMessageElement, resetMessageVisibilityObservers, scheduleMessageVisibilityObserverReset, ensureMessageVisibilityObservers, alignCurrentMessage, getAnchorMesId, getReadingMessage, getCurrentFloor, watchCurrentFloor, stopCurrentFloorWatch, captureViewportAnchor, restoreViewportAnchor, trySlashChatJump, waitForMessageElement, jumpToMessage };
}
