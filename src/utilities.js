import * as constants from "./constants.js?v=4.4.0";
export const requiredServices = [];
export function createFeature({ state, dependencies }) {
    function log(...args) {
        console.log('[ST Chat Jumper]', ...args);
    }
    function toastInfo(msg) {
        try {
            if (window.toastr?.info)
                window.toastr.info(msg);
        }
        catch {
        }
    }
    function toastWarn(msg) {
        try {
            if (window.toastr?.warning)
                window.toastr.warning(msg);
        }
        catch {
        }
    }
    function toastError(msg) {
        try {
            if (window.toastr?.error)
                window.toastr.error(msg);
            else
                toastWarn(msg);
        }
        catch {
        }
    }
    function toastSuccess(msg) {
        try {
            if (window.toastr?.success)
                window.toastr.success(msg);
            else
                toastInfo(msg);
        }
        catch {
        }
    }
    function clamp(n, min, max) {
        return Math.max(min, Math.min(max, n));
    }
    function getNowMs() {
        try {
            return typeof performance?.now === 'function' ? performance.now() : Date.now();
        }
        catch {
            return Date.now();
        }
    }
    function suppressButtonActions(duration = 150) {
        state.layout.suppressButtonActionUntil = getNowMs() + duration;
    }
    function shouldSuppressButtonAction() {
        return getNowMs() < state.layout.suppressButtonActionUntil;
    }
    function triggerHapticFeedback(duration = 12) {
        try {
            if (typeof navigator?.vibrate !== 'function')
                return;
            navigator.vibrate(duration);
        }
        catch {
        }
    }
    function sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
    return { log, toastInfo, toastWarn, toastError, toastSuccess, clamp, getNowMs, suppressButtonActions, shouldSuppressButtonAction, triggerHapticFeedback, sleep };
}
