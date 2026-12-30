import { renderMessageBlocks } from "./render-message.js?v=4.5.1";
import * as constants from "./constants.js?v=4.5.1";
export const requiredServices = [
    "getHostContext", "toastInfo",
    "alignCurrentMessage",
    "getAnchorMesId",
    "getLastMessageId",
    "handleQuickEditAction",
    "jumpToMessage",
    "openFavoritesManager",
    "openSwipePreviewer",
    "quickFlipLatestMessagePage",
    "requestNativeMessageDelete",
    "restoreDefaultRangeView",
    "setFavPanelOpen",
    "shiftFloorRange",
    "showFloorRange",
    "toggleToolbarVisibility",
    "toggleCollapse",
    "toggleOrientation",
    "toggleOutline",
    "saveFloorFavorite", "togglePinMode"
];
export function createFeature({ state, dependencies }) {
    async function handleAction(action, { index = 0, selectionInfo } = {}) {
        const lastId = ['recent1', 'recent2', 'recent3'].includes(action) ? dependencies.getLastMessageId() : null;
        switch (action) {
            case 'render':
                return renderMessageBlocks(dependencies.getHostContext(), selectionInfo, dependencies.toastInfo);
            case 'recent3':
                return dependencies.jumpToMessage(lastId - 2, 'start');
            case 'recent2':
                return dependencies.jumpToMessage(lastId - 1, 'start');
            case 'recent1':
                return dependencies.jumpToMessage(lastId, 'start');
            case 'quickPage':
                return dependencies.quickFlipLatestMessagePage('right');
            case 'confirmReroll':
                return dependencies.quickFlipLatestMessagePage('reroll');
            case 'quickPageLeft':
                return dependencies.quickFlipLatestMessagePage('left');
            case 'toggleToolbar':
                return dependencies.toggleToolbarVisibility(index);
            case 'toggleCollapse':
                dependencies.toggleCollapse(index);
                return;
            case 'showRange':
                return dependencies.showFloorRange();
            case 'rangePrev':
                return dependencies.shiftFloorRange('prev');
            case 'rangeNext':
                return dependencies.shiftFloorRange('next');
            case 'resetRange':
                return dependencies.restoreDefaultRangeView();
            case 'editRange':
                return dependencies.showFloorRange();
            case 'toggleOrientation':
                dependencies.toggleOrientation(index);
                return;
            case 'togglePin':
                if (selectionInfo)
                    return dependencies.saveFloorFavorite(selectionInfo.mesId);
                dependencies.togglePinMode(index);
                return;
            case 'openFavoritesManager':
                dependencies.openFavoritesManager();
                return;
            case 'toggleFavPanel':
                dependencies.setFavPanelOpen(!state.favorites.favPanelOpen, index);
                return;
            case 'prev': {
                const anchor = dependencies.getAnchorMesId();
                return dependencies.jumpToMessage(anchor - 1, 'start');
            }
            case 'next': {
                const anchor = dependencies.getAnchorMesId();
                return dependencies.jumpToMessage(anchor + 1, 'start');
            }
            case 'currentHead':
                return dependencies.alignCurrentMessage('start', selectionInfo?.mesEl);
            case 'currentTail':
                return dependencies.alignCurrentMessage('end', selectionInfo?.mesEl);
            case 'currentFloor':
                return;
            case 'toggleOutline':
                dependencies.toggleOutline();
                return;
            case 'swipePreview':
                dependencies.openSwipePreviewer(selectionInfo);
                return;
            case 'quickEdit':
                return dependencies.handleQuickEditAction(selectionInfo);
            case 'quickDelete':
                return dependencies.requestNativeMessageDelete(selectionInfo);
            default:
                return;
        }
    }
    return { handleAction };
}
