import { T as __xT } from "./textTable.js?v=4.3.2";
import * as constants from "./constants.js?v=4.3.2";
export const requiredServices = [
    "addFavorite",
    "applyFavoritePanelPosition",
    "captureWindowScroll",
    "closeFavoriteQuickMenu",
    "ensureFavoriteResolved",
    "formatFloorLabel",
    "getFavoriteItemById",
    "getFavoritePanelElement",
    "getFavoriteQuickLabel",
    "getHostContext",
    "listenChatSurface",
    "removeFavoriteById",
    "resolveFavoriteTarget",
    "restoreWindowScrollStable",
    "scrollMessageInChat",
    "showFloorRange",
    "showHostDialog",
    "styleChatFrames",
    "toastInfo",
    "toastSuccess",
    "toastWarn",
    "updateFavoriteNoteById",
    "updateFavoritesUI"
];
export function createFeature({ state, dependencies }) {
    async function promptFavoriteNote(initialValue = '') {
        return dependencies.showHostDialog('INPUT', __xT("Rt_42TApdnVpAePA"), String(initialValue || ''));
    }
    async function confirmFavoriteDelete(item) {
        const label = dependencies.getFavoriteQuickLabel(item, { mesId: item.messageId });
        const tip = `${__xT("C0itGfWfNrMYRgETVpz")}${label}${__xT("DrXg1D")}`;
        return dependencies.showHostDialog('CONFIRM', tip);
    }
    async function editFavoriteNoteById(favoriteId) {
        const item = dependencies.getFavoriteItemById(favoriteId);
        if (!item)
            return false;
        const metadata = dependencies.getHostContext()?.chatMetadata;
        const value = await promptFavoriteNote(item.note || '');
        if (value == null || metadata !== dependencies.getHostContext()?.chatMetadata)
            return false;
        if (!await dependencies.updateFavoriteNoteById(favoriteId, value))
            return false;
        dependencies.toastSuccess(value ? __xT("hkUGoNXnLo61VCzjEqC_AU") : __xT("1l6AAFtY6m5FbML22qf_AU"));
        return true;
    }
    async function deleteFavoriteByIdWithConfirm(favoriteId) {
        const item = dependencies.getFavoriteItemById(favoriteId);
        if (!item)
            return false;
        const metadata = dependencies.getHostContext()?.chatMetadata;
        const confirmed = await confirmFavoriteDelete(item);
        if (!confirmed || metadata !== dependencies.getHostContext()?.chatMetadata)
            return false;
        const removed = await dependencies.removeFavoriteById(favoriteId);
        if (removed)
            dependencies.toastInfo(__xT("8oVCzs-l8q79bP2f"));
        return removed;
    }
    async function jumpToFavoriteItemFromRecentList(item) {
        if (!item)
            return false;
        const resolution = dependencies.ensureFavoriteResolved(item, dependencies.resolveFavoriteTarget(item));
        if (!resolution?.message || resolution.status === 'missing') {
            dependencies.toastWarn(__xT("Yv5DOCLy5FfcAl6Myik74owTdxNakjlSPqFDIzCbXwUbbvLwmspZUD"));
            return false;
        }
        const existingEl = document.querySelector(`#chat .mes[mesid="${resolution.mesId}"]`);
        if (!existingEl) {
            return jumpToFavoriteItem(item, 'start');
        }
        const targetEl = document.querySelector(`#chat .mes[mesid="${resolution.mesId}"]`) || existingEl;
        const winPos = dependencies.captureWindowScroll();
        dependencies.scrollMessageInChat(targetEl, 'start', 'instant');
        dependencies.restoreWindowScrollStable(winPos);
        return true;
    }
    async function jumpToFavoriteItem(item, block = 'start') {
        void block;
        if (!item)
            return false;
        const resolution = dependencies.ensureFavoriteResolved(item, dependencies.resolveFavoriteTarget(item));
        if (!resolution?.message || resolution.status === 'missing') {
            dependencies.toastWarn(__xT("Yv5DOCLy5FfcAl6Myik74owTdxNakjlSPqFDIzCbXwUbbvLwmspZUD"));
            return false;
        }
        const jumped = await dependencies.showFloorRange(String(resolution.mesId));
        if (!jumped)
            return false;
        return true;
    }
    function setFavPanelOpen(open, index = 0) {
        state.favorites.favPanelOpen = !!open;
        const root = document.getElementById(constants.ROOT_ID);
        if (root) {
            const panel = dependencies.getFavoritePanelElement(root);
            if (panel && open) {
                const bar = root.querySelector('[data-bar-index="' + index + '"]');
                if (bar && panel.parentElement !== bar)
                    bar.appendChild(panel);
            }
            if (panel)
                panel.setAttribute('aria-hidden', state.favorites.favPanelOpen ? 'false' : 'true');
            dependencies.updateFavoritesUI(root);
            if (state.favorites.favPanelOpen)
                requestAnimationFrame(() => dependencies.applyFavoritePanelPosition(root, { force: true }));
        }
        if (!state.favorites.favPanelOpen)
            setPinMode(false);
    }
    function setPinMode(on) {
        state.favorites.pinMode = !!on;
        try {
            document.body.classList.toggle(constants.BODY_PIN_MODE_CLASS, state.favorites.pinMode);
        }
        catch {
        }
        const root = document.getElementById(constants.ROOT_ID);
        if (root) {
            dependencies.updateFavoritesUI(root);
        }
        if (state.favorites.pinMode)
            attachPinPickListeners();
        else
            detachPinPickListeners();
    }
    function togglePinMode(index = 0) {
        if (!state.favorites.favPanelOpen)
            setFavPanelOpen(true, index);
        setPinMode(!state.favorites.pinMode);
        if (state.favorites.pinMode)
            dependencies.toastInfo(__xT("TQDBRn2cjCVDtsRbnpymvLsIzteT_e4dCvRS1kW963T2QOrs-5CY2c86k1pGLRQU"));
    }
    function bindRootOutsideClose(root) {
        return dependencies.listenChatSurface('pointerdown', ({ target }) => {
            if (root.contains(target))
                return;
            if (document.getElementById(constants.FAVORITES_MODAL_ID)?.contains(target))
                return;
            if (document.getElementById(constants.FAVORITE_QUICK_MENU_OVERLAY_ID)?.contains(target))
                return;
            dependencies.closeFavoriteQuickMenu();
        }, true);
    }
    function onPinPointerDown({ event: e, x, y }) {
        if (!state.favorites.pinMode)
            return;
        if (e.pointerType === 'mouse' && e.button !== 0)
            return;
        state.favorites.pinDown = { x, y, pointerId: e.pointerId };
    }
    async function onPinPointerUp({ event: e, target, x, y }) {
        if (!state.favorites.pinMode)
            return;
        if (state.favorites.pinDown && state.favorites.pinDown.pointerId !== e.pointerId)
            return;
        const down = state.favorites.pinDown;
        state.favorites.pinDown = null;
        if (!down)
            return;
        const dx = x - down.x;
        const dy = y - down.y;
        const CLICK_THRESHOLD = 8;
        if (Math.hypot(dx, dy) > CLICK_THRESHOLD)
            return;
        const root = document.getElementById(constants.ROOT_ID);
        if (root && root.contains(target))
            return;
        const mesEl = target?.closest?.('#chat .mes[mesid]');
        if (!mesEl)
            return;
        const mesId = parseInt(mesEl.getAttribute('mesid') || '', 10);
        if (Number.isNaN(mesId))
            return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        const saved = dependencies.addFavorite(mesId);
        if (root)
            dependencies.updateFavoritesUI(root);
        suppressNextChatClick();
        setPinMode(false);
        if (await saved)
            dependencies.toastSuccess(`${__xT("NobTgtIdgbq")}${dependencies.formatFloorLabel(mesId)}`);
    }
    function onPinClickCapture({ event: e, target }) {
        const mesEl = target?.closest?.('#chat .mes[mesid]');
        if (!mesEl)
            return;
        const root = document.getElementById(constants.ROOT_ID);
        if (root && root.contains(target))
            return;
        if (!state.favorites.pinMode)
            return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
    }
    function suppressNextChatClick() {
        state.favorites.endClickSuppression?.();
        const remove = dependencies.listenChatSurface('click', ({ event }) => {
            finish();
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation?.();
        }, true);
        const timer = setTimeout(finish, 400);
        function finish() {
            clearTimeout(timer);
            remove();
            if (state.favorites.endClickSuppression === finish)
                state.favorites.endClickSuppression = null;
        }
        state.favorites.endClickSuppression = finish;
    }
    function onPinKeyDown({ event: e }) {
        if (!state.favorites.pinMode)
            return;
        if (e.key === 'Escape') {
            e.preventDefault();
            setPinMode(false);
        }
    }
    function stylePinCursorInFrames() {
        const mes = document.querySelector('#chat .mes[mesid]');
        const cursor = mes ? getComputedStyle(mes).cursor : '';
        if (!cursor || cursor === 'auto')
            return () => { };
        return dependencies.styleChatFrames(`*, *::before, *::after { cursor: ${cursor} !important; }`);
    }
    function attachPinPickListeners() {
        if (state.favorites.detachPinListeners)
            return;
        const removers = [
            dependencies.listenChatSurface('pointerdown', onPinPointerDown, true),
            dependencies.listenChatSurface('pointerup', onPinPointerUp, true),
            dependencies.listenChatSurface('click', onPinClickCapture, true),
            dependencies.listenChatSurface('keydown', onPinKeyDown, true),
            stylePinCursorInFrames(),
        ];
        state.favorites.detachPinListeners = () => removers.forEach(remove => remove());
    }
    function detachPinPickListeners() {
        const detach = state.favorites.detachPinListeners;
        state.favorites.detachPinListeners = null;
        detach?.();
    }
    return { promptFavoriteNote, confirmFavoriteDelete, editFavoriteNoteById, deleteFavoriteByIdWithConfirm, jumpToFavoriteItemFromRecentList, jumpToFavoriteItem, setFavPanelOpen, setPinMode, togglePinMode, bindRootOutsideClose, attachPinPickListeners, detachPinPickListeners };
}
