import { T as __xT } from "./textTable.js?v=4.5.1";
export const requiredServices = ['getCurrentFloor', 'getMessageElement', 'getSelectionInfo', 'toastWarn'];
const PREVIEW_BUTTON = '.st-swipe-previewer-button';
export function createFeature({ dependencies }) {
    function isSwipePreviewerAvailable() {
        return !!document.querySelector(`#message_template ${PREVIEW_BUTTON}, #chat .mes[mesid] ${PREVIEW_BUTTON}`);
    }
    function openSwipePreviewer(selectionInfo = dependencies.getSelectionInfo()) {
        if (!isSwipePreviewerAvailable()) {
            dependencies.toastWarn(__xT("Y5l84Bxb-EYv4mP2DZuYJDTu1WouioCbFLmYpVxjwyn0XSA_s_lRLtwnPT5iD3Ik3_bIuEGMe7u"));
            return false;
        }
        const mesId = selectionInfo?.mesId ?? dependencies.getCurrentFloor().id;
        const button = mesId == null ? null : dependencies.getMessageElement(mesId)?.querySelector(PREVIEW_BUTTON);
        if (!button) {
            dependencies.toastWarn(`${__xT("6sFHDw")}${mesId}${__xT("SfrQOvhxCjBnc653ULy3czFClNFtpK6ctsWbpvwtmh17Dw")}`);
            return false;
        }
        button.click();
        return true;
    }
    return { isSwipePreviewerAvailable, openSwipePreviewer };
}
