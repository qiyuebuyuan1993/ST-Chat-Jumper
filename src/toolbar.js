import { T as __xT } from "./textTable.js?v=4.5.1";
import { watchQuickReplies, resolveQr } from "./quick-replies.js?v=4.5.1";
import { createSectorIcon } from "./radial-view.js?v=4.5.1";
import { isProviderButton, providerRef, buttonGlyph } from "./provider-buttons.js?v=4.5.1";
import * as constants from "./constants.js?v=4.5.1";
import { drawPanelArtwork } from "./button-icons.js?v=4.5.1";
import { ACTION_CATALOG, iconSvg, actionIconSvg, formatLiveFloor } from "./action-catalog.js?v=4.5.1";
const floorActions = new Set(ACTION_CATALOG.filter(action => action.floorTarget && !['currentHead', 'currentTail'].includes(action.id)).map(action => action.id));
export const requiredServices = [
    "applyFavoritePanelPosition",
    "applyFavoritePanelSize",
    "attachChatChangeListeners",
    "attachFavoritePanelDrag",
    "attachFavoritePanelResize",
    "attachMessageInvalidationListeners",
    "bindFavoritesPanel",
    "bindRadialLauncher",
    "bindRootOutsideClose",
    "clamp",
    "closeFavPanel",
    "closeFavoritesManager",
    "ensureMessageVisibilityObservers",
    "formatRootScalePercent",
    "mountPanelButtons",
    "listPanelButtons",
    "publishButtonApi", "onIconLibraryChange", "loadIconLibrary", "getHostContext",
    "loadSchemeLibrary", "saveSchemeLibrary",
    "getButtonSettings",
    "getCurrentChatId",
    "getCurrentFloor",
    "getRootScalePercent",
    "getRootScaleSliderProgress",
    "getToolbarCount",
    "getToolbarTheme",
    "getSelectionInfo", "handleAction", "executeShortcutAction", "listShortcutActions",
    "installCleanup",
    "installRadialGestures",
    "isButtonAvailable",
    "loadFavoritesPreviewMode",
    "loadHiddenBars",
    "log",
    "mountSettingsPanel",
    "normalizeRootScale",
    "normalizeToolbarCount",
    "refreshFavoritesFromMetadata",
    "saveHiddenBars",
    "saveSettings",
    "saveToolbarTheme",
    "setIcon",
    "shouldSuppressButtonAction",
    "startChatWatch",
    "suppressButtonActions",
    "syncToolbarEntry",
    "toastInfo",
    "triggerHapticFeedback",
    "updateFavoritesUI",
    "updateQuickEditButton",
    "updateRangeButtons",
    "watchCurrentFloor"
];
export function createFeature({ state, dependencies }) {
    const getRoot = () => document.getElementById(constants.ROOT_ID);
    const barSettings = bar => state.layout.settings.bars[bar.dataset.barIndex];
    function updateOrientationToggleButton(root) {
        const btn = root.querySelector('.stcj-btn[data-action="toggleOrientation"]');
        if (!btn)
            return;
        const isHorizontal = barSettings(root).orientation === 'horizontal';
        dependencies.setIcon(btn, isHorizontal ? 'vertical' : 'horizontal');
        btn.title = isHorizontal ? __xT("6ANupq5ACndjCGZZ9mL") : __xT("6ANupq5AdDdjCGZZ9mL");
    }
    function updateCollapseToggleButton(root) {
        const btn = root.querySelector('.stcj-btn[data-action="toggleCollapse"]');
        if (!btn)
            return;
        const collapsed = root.classList.contains('stcj-collapsed');
        dependencies.setIcon(btn, collapsed ? 'plus' : 'minus');
        btn.title = collapsed ? __xT("yDEIzeP0TLogjU") : __xT("m0vbB_P0TLogjU");
    }
    function updatePrevNextButtons(root) {
        const prev = root.querySelector('.stcj-btn[data-action="prev"]');
        const next = root.querySelector('.stcj-btn[data-action="next"]');
        if (!prev || !next)
            return;
        const isVertical = barSettings(root).orientation === 'vertical';
        dependencies.setIcon(prev, isVertical ? 'chevronUp' : 'chevronLeft');
        dependencies.setIcon(next, isVertical ? 'chevronDown' : 'chevronRight');
    }
    function updateFavPanelToggleButton(root) {
        for (const btn of root.querySelectorAll('[data-action="toggleFavPanel"]')) {
            dependencies.setIcon(btn, state.favorites.favPanelOpen ? 'chevronDown' : 'chevronRight');
            btn.title = state.favorites.favPanelOpen ? __xT("8odA257PAABUXrBH") : __xT("js6Mh47PAABUXrBH");
        }
    }
    function updateOutlineToggleButton(open, root = getRoot()) {
        for (const btn of root?.querySelectorAll('[data-action="toggleOutline"]') || []) {
            btn.classList.toggle('stcj-active', !!open);
            btn.title = open ? __xT("8odA2Uv8juD-Asm0") : __xT("x75SvZ48mu0H19Q9zxKWakWrg2az9p6um00D0GtHImqsbUsC");
        }
    }
    function renderFloorIndicator(root, floor) {
        const text = formatLiveFloor(floor);
        for (const btn of root.querySelectorAll('[data-action="currentFloor"]')) {
            btn.querySelector('.stcj-floor-value').textContent = text;
            btn.dataset.digits = String(Math.min(text.length, 5));
            btn.title = Number.isInteger(floor?.id)
                ? `${__xT("83o12Vkc7fD")}${floor.id}${__xT("xR8CNFxn6lycZU")}${floor.total}${__xT("QOfqiWfaEUaVR7bnkhT")}${floor.total - 1}${__xT("huL")}` : __xT("stAxEbJ-N9tqaPm0usAe0XBN");
        }
    }
    function syncFloorIndicator(root) {
        const enabled = root.querySelector('[data-action="currentFloor"]:not(.stcj-settings-hidden)');
        if (!enabled) {
            state.layout.detachFloorIndicator?.();
            state.layout.detachFloorIndicator = null;
        }
        else if (!state.layout.detachFloorIndicator) {
            state.layout.detachFloorIndicator = dependencies.watchCurrentFloor(floor => renderFloorIndicator(root, floor));
        }
        else {
            renderFloorIndicator(root, dependencies.getCurrentFloor());
        }
    }
    function createBar(index, preview = false) {
        const bar = document.createElement('div');
        bar.className = 'stcj-bar';
        bar.dataset.barIndex = String(index);
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', __xT("Yz5uNaiT7fD") + (index + 1));
        bar.innerHTML = `${__xT("vqs5XNOrX-Q4G1dRpjsQuXjOD40CGiggxOy2I2gtTB9E0x_X5ySsedSQkY96ASKRKZ1Kp3dgkdwgk5aSW-dp8ozgjhvfCj60vWp0ErBDl6XNJPHIr3jIZ1miS1IWjVzLhnB-XfLT3goV5mGRGaujqWOg1NDjlrIDzfi4VQ0TdqWOIkr0Rmv1hXTqqF8gxf4yzDTjgu7yQPEDZlakH0nxMfQATrFhv7wwxxHXxSmeI16NwONfqWQYlmSHIbVaMVPC3DCocZ7EitAVBgErUWLEjnWK2pzPwgqD8nI6MvpmA24jDNXQFRrOzdnwljJHeyYu9Q1LxVtBrvnkF23rdHL1bIxy9pcog-jOzp_ZWRq1DqcqnyTU9xaJnQDu0psB6xkiOAEhzRKaRYeuulJxgZIvRQ1cQxdoEBJUH-uvMeoPg5IiIshdWXCFmiTqGC1m67aE2od6akyI_i8KeUwXaiiOF00c5B18W_gjBgzepklY")}${constants.ICONS.radial}${__xT("7BKF2k6nbKyByePb67-UqiwBCkISPJR_RxTkIRkadQ7Nr0eVpyNwVzgnTOLNYH-y_3KPjkUmUD5SrhcfD85cSmHQEu1cl0O7f_q6vAVrtnBorYzT1ksnAjLoTmXJxLSL5SrRoRO2xUGcqZKR44SlJdFKdjvKLKM-hBSc00bNh9Pu4JIhyP2OcR647yJxL1Xn1vx0jWxYNPe8V7GBYeplPuhw0aeLy3juJgpfn6R1XOKD7TySNZI4qScgrIEzUVO60BlFpLQN8iqGopxCfyBYVUeowoBHiO0iyJOBdZ4ZJh7ptiAA1zxyMCriBxaAtYZMuLys_RbIKva8jvBHe7TzyzCL8zNcmmdoERmqu2JtNvPSbCN9FH35y2nbLav6wpMQ180ZHGMaqI6ZboUp6Imu3q5goya8mZxR3lgxUsOfTVYbdXBT8f-EAYhrbtarzZRv")}${actionIconSvg('recent3')}${__xT("fSpkEOa6BkGFmWAxS1qoj8BZ1B-evzhEvXAAWIE-Hmh6zQBlIp7DSEuupXyuS_gbwRaa045w_5O6d65RYsTiyZbhanAORcfpmMrVPmu85C2IwiLEwIjdcG-MYy2JlcVUHFDEWMG8zLRwjFSo9OdsMwxmuvKjpCHLy0uUzBTmqb5eZNhTWSAP7a3ai5f1CPGksw40_DxMrdCqYD")}${actionIconSvg('recent2')}${__xT("fSpkEOa6BkGFmWAxS1qoj8BZ1B-evzhEvXAAWIE-Hmh6zQBlIp7DSEuupXyuS_gbwRaa045w_5O6d65RYsTiyZbhanAORcfpmMrVPmu85C2IwiLEwIjdcG-MYy2JlcVUHFDEWMG8zLRwjFSo9VdsMwxmuvKjpCHLy0uUzBTmqb5eZNhTWSAa7a3ai5f1CPGksw40_DxMrdCqYD")}${actionIconSvg('recent1')}${__xT("7ptiSUlsVKTq-3AGM5KG6l8LFKKGjwgnee-cL5YpDyQzANqNCEJf60cQ3QCvUAxzF2rEyGvgdJS72WuFmCEYNPlEJ4sd1VFZkRkrKVzxisb4V38q_Iq0--n7ENDjcwzvDWlwT499AxBp4GwbXSrsEwx1NVWQ7BfC9YngvN8u4QNdDamdTa8BvQlWvsn8H4oFvcS_eHgNAVtB6r3AeES46qINTgwiHg7KsFS6kTlX")}${actionIconSvg('quickPage')}${__xT("gn0gi9BbhgZcCJUce9pDQwXlirsYZ6VU3KqMgEsgTcFky5_76LkMRcWQ18uGRXgjfBQ8hpgCdqf-vcAq06Sgy6FB9IcPrNOW6OMiQu8E--vkFeo36NubTLeexExky2ANa1oUgpaFClyZaaTvcbaSVvlL7jXSJS7ENqVZXlYFH61MNY6VBqdUfleKvw1KWNyMwI6zjRHJAPp6m9EbA01Ac5sNDDagC7NTDlxfNWMCw9_tUcrzUMXp5d9vBUyhLIwpcMNXHakUYQGg8eaSssR4KRR4O1Ty2QaMynakSQU89X6b8-zNQGYJfaAG9i-NZA5kJ64_ypSWYe7-tdln76V")}${actionIconSvg('confirmReroll')}${__xT("E2IPWlCOvCseQ-Zyie-Ix4vlOQATHiV8kI4VG50aXCYhiqcAFUrIK_tjBwY21r8dVSt-eKzLfM9innrMJDeX1W0ELU6YhwkzTlDPUBZg95Pa_0VzkmwPx8fjyJPFiAvMW5pW6NeTPjHczjWNfDyI34Ew3UqBVwJ6fxVBWylgeWUfF0pyouLjA-s99nVmxd08LHz8LCCE2zoNGaPq9EoYwsM6SHyAP8_f6K-w6sULV703jWZ6hEz9vxaWHd7WSa")}${actionIconSvg('quickPageLeft')}${__xT("TKjgCcGdvCN80jlRwqMVLlPMEnIkN-5V2g4MjGXW8WDCraMvj2vETTA_gLRjNCafCX0s6Xc1YNZKmnHhAPfv4Y-yFMQpSj-aieFWKe87lkfpeTYe_Y0_XtlbmKF1aep0Hu_OapXb3VaDGtKBpklTsKr1lBo4ezOJ28-H7uy4Y-xPi_Zh8nP0okqdV3GHrto2d7EaddRH5E9wCg8848KyzSrZbAltUDDbT4L")}${actionIconSvg('showRange')}${__xT("ARGq_Hsk2Xbxjmjlv5VYL_NGScSylmFrxct3kWpO4CjSPy1IxJSsy01sFtGGoo5FhBJK7p68mRd92_XAuz5OVdSEdKJg3qrja1eIlgPDwvM5Rc2z7dO9oFTUb62mII2uuytyXEAkzk0ptMDomAllCn-nk6dQQtJYfrT264iexBrYJ3B36pkO9_W7DCi5VaVujdAoXTzqxu0yt76JAH96I-pSIxIdiK8quKbDPhmwMeNLe0W1Pz_k4F8BJAqdzDub6pmkWL420a5ej7Mm3KfKUNXpb6nHx1UaKbNgF0OLB5CvLNqCHcs5wqC1mFyswf4ftOVXfTy6vJytoiPOzHizqNiMCAqlTfaIZYRdtqstGhroojprS8h6TyxWZE6ZbNeui_Z2QQw2MkMx09nVonlRYwC615ogBc3y6e-WGjMzRWn-z_BDS9gZlYPGriLPnUsmbMlxLwZ_gVkc6NC4_ubZ7-oqKFIEm1G-vC6HBgbgLyNhLlA0qu1KYcisQ4nTnSBeXQQrmgtFBJi2owlVzm8GaqvYxs2QTobit2j50AdJECR7ShhW-Tj9LIOLwl1dTuAq-HhLsNSJRxv2E7GscWcutqS_CP5Mfi_nDfjJMRxYZW0eVU3iFrfWu0psL2DE-lFanTD9Rg38xyV8FvnL6jL")}${constants.ICONS.chevronLeft}${__xT("JdrZm3lmLZtXLxXP5GuusksgFFZWBYfebdALexB3nOIKLYm31UqQyy38u0NdvbQNOjAxXLUWSul3tIJVASZJRUkprzW-0ImKJ3dKLXp5vGhVgwAYsvyZkaYt65SJxFyZjQ-vkz7IuR3Pg32_4SL2QfAbbLNQdOGs10oZtrgGvn7c8ljb5_GYGha-UxgkWr7OtHlfo1h2-rOHEnuCdyx72yc6zBRWlrn2kTptZDxJOLE_DBaBKwfeQMoSSdu9fboJsepmi0PwE5Su8ctCIzKdcMCFlhDFQc6uT3kEMBBnpYgdfq-u9yoz4TXrNoVcn0UiY3LQ_N9cdZZ-y84Sysq3OYl11rv8gYC-6Farf67feyAb4ol-JaV1Be3oFvZpU1PVXG8_1CbKv9vzYNDJjnpJo4o4fswi38mbIjO4Rz6PyZXa2buhqYx53shHCHj3Xe7CoLGNyzie7IRbU4CTcIrWfqh6my91kcmz4g8FTEIRR4ptaV9XkyQfI8PMMH0nN7aLhRUE7Li-klvm7wpflGiBP338qxNO4UGA9d9bPfws2t8i0cXt9nH2cy4i7_FnlVR3QlyJpYa4hF89iXjELZ1eDrKGNYZmOmeY1aRP_BIjLA0yxe0DoshLm4RpEvauKhLSc88Uur4lkCUIJJV_rHoyEum-zF8f02dBc6dx23n0mFro2aoQBG5guFB_SEdJ2nK2DgtUAkQ8FXg5o8N19DtRyE7GlarhSumKO62rxjQs2IwKeYWZErSPkRLEwF4lreK1290qz_sIE9JRP6BIsHD6kLh480DflbUO3NYjvara0ruCNQEMJzOI3W38pvibew8qbVeTK2KKYMNOw6TYC7U")}${constants.ICONS.chevronRight}${__xT("_cD2Duf7LyrRaDohRIZDlwW1zt9IuEz4WbSp3Ri6VqzAGm6kjeuwQrz0Ns7XN8651IMjd78ulRk4sB5z2-5hrrai-D62tZWPLmFJx-YsM6CctCoFim9wq4bfu8Al4aeY8vuns3_FSXpV2gXIZgS8DBimZU8sJjSoOEmq03h3XoBTbN-VEy-YwUScRY0D0Ewi6uW-dLvaaPKa9X2-3mooiX_Nibb9zf_aecMAWxBCsoHaFin1D2eVCYHRCSSc75XxGexSWieckM-AHQihyXgHMXSxlEtzaPB-HFDccbDZz-gd7jXl26rSqjSz8RJsvGSuV99HLvuambQK4j-p6Sci-UkPSEminWeh78-sSlCwyKhVsiuQy_KpHI0EZ85sT_WyzMQJWPkZQhdYgNaeI_-fz7sQomI8tr4vrbdR0HkL2M3K9-jkE_9u-M9jz_UQ8AFFeM-RCRiRjBe2PsDIWy_hYCCfiwq1dPQHHdKguhJ8c5BRiDleRRu5uGDulcEChEfT8LVaSH6zN8eylNyyJEuxTN1yT8ok7rd71UcPUCsSZqO9A4UTFtIdc5EtDS_Jqv-moQFzfNkWmpLBV5RDxki8dUMr9qzjXE-JVlPEZq_nC1QVNoaTzzMhIzGDuRl1Yyvtm4ZLkJ6C3e7s6Fei-UQSsCfL_eHnOsj75yWf1ZAcVp8d0TlniYEaPiiRLB8fGib15LnM7-0wZfNjM2M5PyMpsgaZIPsQKBGKbvuC2GK6uaX_abfgAhW0YZDk20L-8BBLmtmpNk4yVo-SRCGwp-jcOHpdciLpwficJ1-1Qk4AuhS8YfxpZbzJEeYsGlVVB01EMLbPm1woyV2XAv1O9-19wrYx6uyMwx6j3hJof4ieODSpQ7DbI3QIoV3y_FdEPgGsX5Nbs6QU7J9BFHIjJkAYLMt7GGLSOr-CmAwPzz_F1LQ5yNIjH9_F1zlhm_iHwExV6sowNicPzscN3316LIWs7ot6xeqYdblKu1dlQHpny7DVhfZIQPaGwOWaTd5Ix9lp7JY7g0E4JO0jspb69377q2dYpEwnOm_g6P-INsSE5-VDBgsKkeuZZzr_p219Omvcu461YF3OOS-yWJqOSZt6agKwzh-l23g5krFh-uNyj3RxDCm_h0KZI266zBYRbyRj9tXqiaThlN-JrF4POA7p7n6j3woM0pLNMcR7aD")}${actionIconSvg('currentHead')}${__xT("OfEc0WKeWQ7cWJW7qKQgKSqqaoTp2JvFjx8CSzfU-tnM_vTICztCfdSs15h-YWI6GHdJ2jwFkWSCWbdQWlPbJ64OYi0poW8DHVtbvuFfzwuAjsUWjMQ5DAY8q7jKxFFOJlENVGm8tO93UYjPAjnftZdkOr5e7CnWoqDVMj7KbmYIL4wOLWK6N9mDFiw9IhyleI4LEmK6W_r055ohi1MrTw")}${actionIconSvg('currentTail')}${__xT("Rqf_HIrteHU0KXrlL_xfrdChaydH_fH-bt-vdvkh2NHA8bXvjXdsi8jKJjVuTEkXsdSzv4Mde_RqNIhOG0pJjLnUobD9dXqEhhSv3wTNN8Yf2_3QZhGACWzt-bdOg3IZ_-AmEmJa0fkgh1rblVde1ERe-eyGjSHi9u0OamTFs_fdn3UfvOc78jIjGu1u3JUPcahhZBzHLaOjCxlC01CDSTQPQl63y9IFVQP0Bxo1sZklGZR7pllGvJpd")}${actionIconSvg('quickEdit')}${__xT("6xesBISedsCEom71OGp-yox75arNc1Dp3HJuwhEqUe3uMAi-ITQpKLUlGWTjEAXuoDD0RfIu7jvKJSqhjM5AOP8BHUBiP924yKVhFalL0rMn5tUL2kLBQ3y3uG1zUcwz7pwhk4kGQfFFdeD0jG3jPDxEcKSgLwyYBsdwEh6VfzzA-Ni8yXIPYB18S2GyNjJdGi9CBqoniMr5Ug2HBkDZTFUAU7ZUXrxkfgEJJmuuW6DD4X2t6byBuwHcXieC-9EgT3H")}${actionIconSvg('quickDelete')}${__xT("-Vlq_wC6vWFjIKcc3_QoHQaRFExW_m_Mz4EbJC7sEfNwjc0ymfmtEGIh-8lTAP_ukZfi8nLpFz5O54NS_0KO0SnmL3KWDafvFGfpVZceCp04ia9tGCjS0kLOGxJgzrcwmimQMYS9_QyUSAIpo4XEZM4wdoUo3CyWbrYnvHR0qofo4uvh6EZedyeTHVwf5PGIYdTsLQyF30oIlsoPVBUAATCz8LDvWho9viEzB_UMERCsmHbWwSrj03g3BzZQgtTMKSd55Un64EifU6ExqeXlFg7gV1we6qN1puZ4ZQZG0cJkAGcx0PDqTN75TVnS74b1-Myiy5q-WDUJncOPbeX8WDda9NTtIDIVlDgHMVpO0QxFOB5ULtO3qnH7N-biHQoPv_gJ7wropcT6GvxMxXDH7Ua6s2T5OqFaiShaqveIZxz9M4CKSvhxedeMj4F_FJda9Tn3B_epcbdY90DP5AN8lJKnzq-CpWPzKlT4BClpy8tYTeB0HkoaMm5iR50ZCM89j9I5ecbkSrFoj0QWTBNBF4rzxYNsyJo1GlPDj5GhDOw790jkwPwLl0UBQIZowQR9e8y93q3Ke3DKeASg7Qm5z0AyB7Rlb5iEebu0yNHXDOadG1kfeEyapyOMJ2trbe8rN73evgNhMQ0A8c5wSqMhAOtHOy5gLb09IXE6EJ64abJJ5igTDNfPQfas9RsslBWY7m5nMzN2o7Fu2I4VM21J7N1LxtOyw6gHuZ-9kr8dJQKrdFLc")}${actionIconSvg('toggleOutline')}${__xT("p_4Q64tjdaH6bInB3FAd8SD9A0BxRcHrVwGNsOPPTzcQexrJMi9_WEiju3Q6H2PdAjrkuHxtKPSf702gZmRviIUh41GH4PEQpp6w8JAgF3b7OcusS5dO30y-IS0IuOEuCcjoqPpialXQi58eSdvGYbbJ_dY7Bhl7vzkbKzx5wqFPuHqHZAk1Rf8S-zqZ-ztKVt6nTDGHkSLKjBAhtMeg_7e3GtvFwNsrK98Fy59VQPuURH1k")}${actionIconSvg('render')}${__xT("9D84S_SGcFzJThzIXQ6fm85FZ9dbld_8UJdnI7jWex_pHQBKMDGrZFydG55eCWgef0hSYqY4_wh-HnM8jpPdCe_iCyNDcpoOWPxcT-3dB5rBkCF-SQ2ahuta_Z-Cab-3_65LBkbxU3WdN1zE98lZ0TAWNqbGaIr64pYsEMK0f7D907VLwcp3L1ePw2HBoifDzH5s2JtLLy4h-ui7Sslk-EfOSRgBWldI_Dm4DYZV4ciUobCBlAMldVVXaFR8cDs03sueuf-adjPxe3by54vdpnHHqsEcFCJs")}${actionIconSvg('swipePreview')}${__xT("Nu__FQfQ1GGM9N9A0eVt-oXy2WDkVtNL8tgVT3yKSalcVUgiONf-MtjsOc1dQjA0S9MGAG7N8SbA18zEBQbCrGQQM9NlWFnfRnXjeUgtdHfHrgBRn5tTi4R1fNd9PaIKFqi2LkFxQIaBBozYtqJXtGlSi5THCn_HcUfW_RLqSTLaZQP9c9zZUt3X20HZdDIsfEnaqklPMvIA6OWOAMFi1COvP9Cvd-9cOA1lsTCnFR-zVip3GIt0EBOfVmT-XIb2J0Ta9W4U9eF_nbRZxliCKcVzG2dO3hiFL3ytVPjiqFEjkK9fEtc369UbXfZmAIhnNVHZHWC2eYL")}${actionIconSvg('togglePin')}${__xT("g-Z7uMZAdt1bhn_b3DSNl5VAZ6V3p0lEOS7krmqRS_uFXFKD9cZJN4-PAKCv8p_AsLya7JHNwuBvZ8DvkovI9GWCz80XhOjTbg2YQdU5kQtqyum9hSXTqhiZPEas2tPMgzuDU8HtU_WH0Yck9raU0mLKOytxbgSCYFy53eQktM4BIgLosMmXuIkk0IqErd_YzA0LV6WHg3y34667DPqFKaoxEzpLbxOWcvyyOOfOGIuU8g-rGPgrDiLQ9PKkmDGDIZ3-w7ogD2wm5oGGUaZ8SCBrbX9na36A3dp5bNr5")}${actionIconSvg('openFavoritesManager')}</div>
        <div class="stcj-btn stcj-pin-arrow" data-action="toggleFavPanel"></div>
      </div>
    `;
        for (const child of bar.children) {
            if (child.dataset.action)
                child.dataset.buttonId = child.dataset.action;
            if (child.classList.contains('stcj-pin-group'))
                child.dataset.buttonId = 'pinGroup';
        }
        if (preview) {
            bar.classList.add('stcj-bar-preview');
            applyToolbarTheme(bar);
            updateFavPanelToggleButton(bar);
            bar.querySelector('.stcj-floor-value').textContent = '12';
            bar.querySelector('[data-action="openRadial"]').tabIndex = -1;
        }
        else {
            bar.title = __xT("Wpq0FgV3CgKhXuqnpGA2Mf9wcmaG-w");
            bindButtons(bar, index);
        }
        return bar;
    }
    function createToolbarPreview(index) {
        const bar = createBar(index, true);
        applyBarLayout(bar, true);
        return bar;
    }
    function syncPanelButtons(bar, preview) {
        const old = new Map([...bar.querySelectorAll('[data-stcj-panel]')].map(btn => [btn.dataset.action, btn]));
        for (const panel of dependencies.listPanelButtons()) {
            const { id, label, icon } = panel;
            const btn = old.get(id) || document.createElement('button');
            if (!old.has(id)) {
                btn.type = 'button';
                btn.className = 'stcj-btn';
                btn.dataset.stcjPanel = '';
                btn.dataset.action = btn.dataset.buttonId = id;
                bar.appendChild(btn);
            }
            old.delete(id);
            if (btn.title !== label) {
                btn.title = label;
                btn.setAttribute('aria-label', label);
            }
            if (drawPanelArtwork(btn, panel)) {
                if (btn.dataset.icon !== 'original')
                    btn.dataset.icon = 'original';
            }
            else if (btn.dataset.icon !== icon) {
                btn.dataset.icon = icon;
                btn.innerHTML = iconSvg(icon);
            }
        }
        for (const btn of old.values())
            btn.remove();
    }
    function applyBarLayout(bar, preview = false) {
        syncPanelButtons(bar, preview);
        const settings = barSettings(bar);
        const buttons = dependencies.getButtonSettings(Number(bar.dataset.barIndex));
        const byId = new Map(buttons.map(button => [button.id, button]));
        const existing = new Map([...bar.querySelectorAll('.stcj-provider')].map(el => [el.dataset.action, el]));
        const configured = buttons.filter(b => isProviderButton(b.id));
        if (configured.length) {
            const actions = new Map(dependencies.listShortcutActions(false).map(a => [a.type + ':' + a.id, a]));
            for (const { id } of configured) {
                const action = actions.get(id) || (id.startsWith('qr:') ? resolveQr(id.slice(3)) : null);
                let node = existing.get(id);
                if (node)
                    existing.delete(id);
                else {
                    node = document.createElement('button');
                    node.type = 'button';
                    node.className = 'stcj-btn stcj-provider';
                    node.dataset.buttonId = node.dataset.action = id;
                    bar.append(node);
                }
                const label = action?.label || __xT("Nob6zb2Sgbq") + id;
                if (node.title !== label) {
                    node.title = label;
                    node.setAttribute('aria-label', label);
                }
                const icon = action ? action.icon || 'fa-bolt' : 'fa-circle-question';
                if (node.dataset.icon !== icon) {
                    node.dataset.icon = icon;
                    node.replaceChildren(buttonGlyph(action));
                }
            }
        }
        for (const obsolete of existing.values())
            obsolete.remove();
        const horizontal = settings.orientation === 'horizontal';
        const collapsed = settings.collapsed && !preview && byId.get('toggleCollapse').enabled;
        bar.classList.toggle('stcj-horizontal', horizontal);
        bar.classList.toggle('stcj-vertical', !horizontal);
        bar.classList.toggle('stcj-collapsed', collapsed);
        bar.querySelector('.stcj-grip').hidden = !settings.dragHandle;
        for (const el of bar.querySelectorAll('[data-button-id], .stcj-range-stack')) {
            const item = byId.get(el.dataset.buttonId || 'showRange');
            if (el.dataset.buttonId) {
                const face = item.id === 'pinGroup' ? el.querySelector('.stcj-pin') : el;
                face.querySelector('.stcj-bar-override')?.remove();
                const custom = item.iconId && createSectorIcon(item);
                if (custom) {
                    custom.classList.add('stcj-bar-override');
                    face.prepend(custom);
                }
            }
            el.style.order = String(item.order * 2 + (el.dataset.buttonId ? 0 : 1));
            el.classList.toggle('stcj-settings-hidden', !item.enabled || !dependencies.isButtonAvailable(item.id));
        }
        updateOrientationToggleButton(bar);
        updateCollapseToggleButton(bar);
        updatePrevNextButtons(bar);
    }
    function getBounds(bar) {
        const rect = bar.getBoundingClientRect();
        return { x: Math.max(0, window.innerWidth - rect.width), y: Math.max(0, window.innerHeight - rect.height) };
    }
    function moveBar(bar, bounds, x, y, persist = false) {
        const left = dependencies.clamp(x, 0, bounds.x);
        const top = dependencies.clamp(y, 0, bounds.y);
        bar.style.left = left + 'px';
        bar.style.top = top + 'px';
        if (!persist)
            return;
        const layout = barSettings(bar);
        layout.x = Math.round(left);
        layout.y = Math.round(top);
        if (bounds.x > 0)
            layout.rx = left / bounds.x;
        if (bounds.y > 0)
            layout.ry = top / bounds.y;
        dependencies.saveSettings();
    }
    function positionBars(root) {
        if (state.layout.globalHidden)
            return;
        const bars = [...root.querySelectorAll('.stcj-bar:not([hidden])')];
        const bounds = bars.map(getBounds);
        bars.forEach((bar, i) => {
            const index = Number(bar.dataset.barIndex);
            const { x, y, rx, ry } = barSettings(bar);
            const box = bounds[i];
            const left = rx !== null ? rx * box.x : x ?? [box.x - 12, 12, box.x * .5][index];
            const top = ry !== null ? ry * box.y : y ?? (index === 2 ? 12 : window.innerHeight * .35);
            moveBar(bar, box, left, top, (rx === null && box.x > 0) || (ry === null && box.y > 0));
        });
        dependencies.applyFavoritePanelPosition(root);
    }
    function scheduleRepositionOnResize(root) {
        if (state.layout.resizeRaf !== null)
            return;
        state.layout.resizeRaf = requestAnimationFrame(() => {
            state.layout.resizeRaf = null;
            if (root.isConnected)
                positionBars(root);
        });
    }
    function refreshButtonLayout() {
        const root = getRoot();
        if (!root)
            return;
        const count = dependencies.getToolbarCount();
        const bars = [...root.querySelectorAll('.stcj-bar')];
        const panel = root.querySelector('.stcj-fav-panel');
        for (let index = 0; index < count; index++) {
            const bar = bars[index] || createBar(index);
            if (!bars[index])
                root.appendChild(bar);
            applyBarLayout(bar);
        }
        for (const bar of bars.slice(count)) {
            if (bar.contains(panel))
                dependencies.closeFavPanel();
            bar.remove();
        }
        if (panel.parentElement === root || !root.contains(panel))
            root.querySelector('.stcj-bar').appendChild(panel);
        if (bars.length !== count) {
            syncVisibility(root);
            dependencies.updateFavoritesUI(root);
            dependencies.updateRangeButtons(root);
            dependencies.updateQuickEditButton(root);
            updateOutlineToggleButton(!!document.querySelector('.stcj-outline'), root);
        }
        syncFloorIndicator(root);
        positionBars(root);
    }
    function setToolbarCount(count) {
        state.layout.settings.toolbarCount = dependencies.normalizeToolbarCount(count);
        dependencies.saveSettings();
        refreshButtonLayout();
    }
    function updateToolbar(index, patch) {
        const root = getRoot();
        const { bars, toolbarCount } = state.layout.settings;
        for (let i = 0; i < toolbarCount; i++) {
            if (index !== 'all' && index !== i)
                continue;
            const settings = bars[i];
            const changes = typeof patch === 'function' ? patch(settings) : patch;
            if (['vertical', 'horizontal'].includes(changes.orientation))
                settings.orientation = changes.orientation;
            if (typeof changes.dragHandle === 'boolean')
                settings.dragHandle = changes.dragHandle;
            if (typeof changes.collapsed === 'boolean')
                settings.collapsed = changes.collapsed;
            const bar = root?.querySelector('[data-bar-index="' + i + '"]');
            if (!bar)
                continue;
            applyBarLayout(bar);
            if (bar.classList.contains('stcj-collapsed') && bar.querySelector('.stcj-fav-panel')) {
                dependencies.closeFavPanel();
                dependencies.closeFavoritesManager();
            }
        }
        dependencies.saveSettings();
        if (root)
            positionBars(root);
    }
    function toggleOrientation(index = 0) {
        updateToolbar(index, bar => ({ orientation: bar.orientation === 'horizontal' ? 'vertical' : 'horizontal' }));
        const horizontal = state.layout.settings.bars[index]?.orientation === 'horizontal';
        dependencies.toastInfo(index === 'all' ? __xT("J8lOWW8BLiS3ugoRMMx2GvHfOMmO_hbaP6U") : __xT("6sFHDw") + (index + 1) + __xT("cf9gDH-lOB7LrDo6") + (horizontal ? __xT("FvS7Rw") : __xT("fHS7Rw")));
    }
    function toggleCollapse(index = 0) {
        updateToolbar(index, bar => ({ collapsed: !bar.collapsed }));
    }
    function syncScaleControls() {
        const slider = document.getElementById('stcj-size-slider');
        if (slider) {
            slider.value = String(dependencies.getRootScalePercent());
            slider.style.setProperty('--stcj-slider-progress', `${dependencies.getRootScaleSliderProgress()}%`);
        }
        const valueEl = document.getElementById('stcj-size-value');
        if (valueEl)
            valueEl.textContent = dependencies.formatRootScalePercent();
    }
    function setRootScale(scale) {
        const nextScale = dependencies.normalizeRootScale(scale);
        if (state.layout.settings.scale === nextScale) {
            syncScaleControls();
            return;
        }
        state.layout.settings.scale = nextScale;
        dependencies.saveSettings();
        syncScaleControls();
        const root = document.getElementById(constants.ROOT_ID);
        if (!root)
            return;
        root.style.setProperty('--stcj-scale', String(nextScale));
        scheduleRepositionOnResize(root);
    }
    function toggleToolbarVisibility(index = 'all') {
        const { hiddenBars, globalHidden } = state.layout;
        if (index === 'all')
            hiddenBars.fill(!globalHidden);
        else
            hiddenBars[index] = !hiddenBars[index];
        dependencies.saveHiddenBars();
        const root = getRoot();
        if (root) {
            syncVisibility(root);
            positionBars(root);
        }
        if (state.layout.globalHidden) {
            dependencies.toastInfo(__xT("Wr2ZPvsCPa59zkZ5EDB_YpdOErKirQoIdM1qjgOxI2kgoMaWfEPiHCOjdJ_UY20NsEnvHWn4uff_KZY2Nl-Ibw9wdyi3Xppf"));
        }
    }
    function syncVisibility(root) {
        for (const bar of root.querySelectorAll('.stcj-bar')) {
            bar.hidden = state.layout.hiddenBars[bar.dataset.barIndex];
            if (bar.hidden && bar.querySelector('.stcj-fav-panel'))
                dependencies.closeFavPanel();
        }
        dependencies.syncToolbarEntry();
        const btn = document.getElementById('stcj-global-hide-btn');
        if (btn) {
            btn.textContent = state.layout.globalHidden ? __xT("70TZ-HEiTtbCSa") : __xT("FaTaEMB7ZiczOeGE2sc");
            btn.title = state.layout.globalHidden
                ? __xT("aSrVVIhogrpa1UpZjCgvzkIWWQRQeEXhcH8SjmMKxCI5o1dW6d2Z_szZqFPlKyHtXQO") : __xT("pTSqtvgRugoXzhN45e2Ok_YPLWBR2QkYNItnVAJmI66nrY1-KxlfHJvxlnW9XtexPQTZq1zRoOC_YJsH9f69M01O8qwU1N5ZK-hMda");
        }
    }
    function applyToolbarTheme(root = document.getElementById(constants.ROOT_ID)) {
        root?.classList.toggle('stcj-theme-light', dependencies.getToolbarTheme() === 'light');
    }
    function setToolbarTheme(theme) {
        dependencies.saveToolbarTheme(theme);
        applyToolbarTheme();
    }
    function attachDrag(root) {
        let press = null;
        function start() {
            state.layout.isDragging = true;
            dependencies.suppressButtonActions();
            press.bar.classList.remove('stcj-drag-arming');
            press.bar.classList.add('stcj-dragging');
            press.bounds = getBounds(press.bar);
        }
        root.addEventListener('contextmenu', e => e.preventDefault());
        root.addEventListener('touchstart', e => {
            if (e.cancelable && !e.target.closest('.stcj-fav-panel'))
                e.preventDefault();
        }, { passive: false });
        root.addEventListener('pointerdown', e => {
            if (press || e.button !== 0 || !e.isPrimary)
                return;
            const bar = e.target.closest('.stcj-bar');
            if (!bar || e.target.closest('.stcj-fav-panel, [data-action="openRadial"]'))
                return;
            state.layout.suppressButtonActionUntil = 0;
            press = { bar, id: e.pointerId, x: e.clientX, y: e.clientY,
                left: parseFloat(bar.style.left), top: parseFloat(bar.style.top) };
            const grip = e.target.closest('.stcj-grip');
            const target = grip || e.target.closest('[data-action]') || bar;
            if (e.isTrusted)
                target.setPointerCapture(e.pointerId);
            if (grip) {
                e.preventDefault();
                start();
            }
            else {
                bar.classList.add('stcj-drag-arming');
                press.timer = setTimeout(() => {
                    start();
                    dependencies.triggerHapticFeedback();
                }, 320);
            }
        });
        root.addEventListener('pointermove', e => {
            if (press?.id !== e.pointerId)
                return;
            const dx = e.clientX - press.x, dy = e.clientY - press.y;
            if (state.layout.isDragging) {
                e.preventDefault();
                moveBar(press.bar, press.bounds, press.left + dx, press.top + dy);
            }
            else if (Math.hypot(dx, dy) > 6) {
                clearTimeout(press.timer);
                press.bar.classList.remove('stcj-drag-arming');
            }
        });
        function finish(e) {
            if (!press || (e && press.id !== e.pointerId))
                return;
            const { bar, timer } = press;
            press = null;
            clearTimeout(timer);
            bar.classList.remove('stcj-drag-arming', 'stcj-dragging');
            if (!state.layout.isDragging)
                return;
            state.layout.isDragging = false;
            dependencies.suppressButtonActions();
            if (e && bar.isConnected) {
                moveBar(bar, getBounds(bar), parseFloat(bar.style.left), parseFloat(bar.style.top), true);
                dependencies.applyFavoritePanelPosition(root);
            }
        }
        for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
            root.addEventListener(name, finish);
        return finish;
    }
    function bindButtons(root, index) {
        root.addEventListener('click', e => {
            const btn = e.target.closest('button[data-stcj-panel],button[data-action="confirmReroll"],button.stcj-provider');
            if (btn && e.detail === 0 && !state.layout.isDragging && !dependencies.shouldSuppressButtonAction())
                void dependencies.executeShortcutAction(isProviderButton(btn.dataset.action) ? providerRef(btn.dataset.action) : { type: 'plugin', id: btn.dataset.action });
        });
        let pressedSelection;
        root.addEventListener('pointerdown', e => {
            if (!e.isPrimary || e.button !== 0)
                return;
            pressedSelection = null;
            const id = e.target.closest('[data-action]')?.dataset.action;
            if (floorActions.has(id) || id?.startsWith('script:') || id?.startsWith('external:dom:')) {
                pressedSelection = dependencies.getSelectionInfo();
                e.preventDefault();
            }
        });
        dependencies.bindRadialLauncher(root.querySelector('[data-action="openRadial"]'));
        root.addEventListener('pointercancel', () => { pressedSelection = null; });
        root.addEventListener('pointerup', async (e) => {
            const selection = pressedSelection;
            if (e.isPrimary)
                pressedSelection = null;
            const btn = e.target.closest('.stcj-btn, .stcj-range-chip-main[data-action]');
            if (!btn || btn.dataset.action === 'openRadial')
                return;
            if (!e.isPrimary || e.button !== 0 || state.layout.isDragging || dependencies.shouldSuppressButtonAction())
                return;
            if (btn.classList.contains('stcj-disabled'))
                return;
            const rect = btn.getBoundingClientRect();
            const isPointerInside = e.clientX >= rect.left &&
                e.clientX <= rect.right &&
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom;
            if (!isPointerInside)
                return;
            const action = btn.getAttribute('data-action');
            if (!action)
                return;
            if (btn.hasAttribute('data-stcj-panel'))
                await dependencies.executeShortcutAction({ type: 'plugin', id: action });
            else if (floorActions.has(action) && action !== 'togglePin')
                await dependencies.executeShortcutAction({ type: 'plugin', id: action }, selection);
            else if (isProviderButton(action))
                await dependencies.executeShortcutAction(providerRef(action), selection);
            else
                await dependencies.handleAction(action, { index });
        });
    }
    function buildUI() {
        if (document.getElementById(constants.ROOT_ID))
            return;
        const root = document.createElement('div');
        root.id = constants.ROOT_ID;
        root.className = 'stcj-root';
        root.innerHTML = `
      <div class="stcj-fav-panel" aria-hidden="true">
        <div class="stcj-fav-header">
          <div class="stcj-fav-title">${constants.ICONS.pin}${__xT("-bPwj1JVttkt65IAziHT6_gqCjjvMGiOQp9rYvfZhxinUMo_VQE8Y-C2sAufoyYGen1K8X4xRlXNv7CBW-KvF1qePLW5v_3p2hvTDojpq5iHJ1UwK18Mx9NmftOeZt-_v1HQqtyKdchjxcub4ATj6XaWb9rOcMpyB3U")}${constants.ICONS.close}${__xT("rjlg1_90YryWP7ZU7lx3uEl-hoB77fGsNbakXxCDyB0k077UJhiyb_tvT5g6AhXFhy1DVJ2jAJEjPccdRw2GwFp6IlOz_qM5cTrKGe3nLe63busEFF3txR5E0RzRGYclmftEM3FL-Q5ftjOUltvdLYf9vnl8wWZte4AwzSDZzw9t33rekGY29OtagEn27j8bIgZYAhodHlpWMBEZy-FSG3D0jsxXxdb_8C-0jm1KlqWBy-zEUCdPnKKrk_rgf8jAG2Wr7CegajFJeYK7zLZgCEW2Jx_LReb0hDFYDe57viLNJok2SYySa_b2ITfpAB7m_lsyEQlOWD-bxcdYtiTIH42Jw_Ye47c0A6F2whoO4eJN1p25MIBYuNYwv2BCFKk31wySDmtcIXGMxzVyDVy82NDwh8nmhhAK8D9i5xIrmpMq7l4KS-XaaQivh5Fh7PtbUUym3N3cp5F3ruQJRs8j62UtOOqgJQxotNmI6kARhOZ2fJb4M0_nBJadx_Qkos9MmeU8-Glete62w_tpiADRhfOy")}`;
        document.body.appendChild(root);
        state.lifecycle.detachChatListeners = dependencies.attachChatChangeListeners();
        const detachMessageInvalidation = dependencies.attachMessageInvalidationListeners();
        dependencies.startChatWatch();
        state.layout.hiddenBars = dependencies.loadHiddenBars();
        state.favorites.favoritesPreviewMode = dependencies.loadFavoritesPreviewMode();
        root.style.setProperty('--stcj-scale', String(state.layout.settings.scale));
        applyToolbarTheme(root);
        try {
            dependencies.refreshFavoritesFromMetadata();
            console.log('[STCJ] favorites-read', {
                source: 'initial',
                chatId: dependencies.getCurrentChatId(),
                count: state.favorites.favoriteItems.length,
            });
        }
        catch (error) {
            console.error('[STCJ] favorites-read', {
                source: 'initial',
                chatId: dependencies.getCurrentChatId(),
                error,
            });
        }
        const detachPanels = dependencies.mountPanelButtons();
        const detachApi = dependencies.publishButtonApi();
        const detachIcons = dependencies.onIconLibraryChange(refreshButtonLayout);
        const detachQr = watchQuickReplies({
            getHostContext: dependencies.getHostContext, refreshButtonLayout,
            loadSchemeLibrary: dependencies.loadSchemeLibrary, saveSchemeLibrary: dependencies.saveSchemeLibrary,
        });
        if (Array.from({ length: constants.MAX_TOOLBARS }, (_, i) => i)
            .some(i => dependencies.getButtonSettings(i).some(b => b.iconId?.startsWith('user:'))))
            void dependencies.loadIconLibrary();
        refreshButtonLayout();
        const finishDrag = attachDrag(root);
        dependencies.bindFavoritesPanel(root);
        dependencies.attachFavoritePanelDrag(root);
        dependencies.attachFavoritePanelResize(root);
        dependencies.applyFavoritePanelSize(root);
        state.lifecycle.detachOutsideClose = dependencies.bindRootOutsideClose(root);
        dependencies.ensureMessageVisibilityObservers();
        const onResize = () => scheduleRepositionOnResize(root);
        window.addEventListener('resize', onResize);
        dependencies.installCleanup(root, onResize, () => {
            detachQr();
            detachIcons();
            detachApi();
            detachPanels();
            finishDrag();
            if (state.layout.resizeRaf !== null)
                cancelAnimationFrame(state.layout.resizeRaf);
            detachMessageInvalidation?.();
        });
        scheduleRepositionOnResize(root);
        dependencies.mountSettingsPanel();
        dependencies.installRadialGestures();
        dependencies.log(__xT("je9ZCNzLlu4xEN5u"));
    }
    return { updateFavPanelToggleButton, updateOutlineToggleButton, refreshButtonLayout, createToolbarPreview,
        updateToolbar, setToolbarCount, syncScaleControls, setRootScale, toggleOrientation, toggleCollapse,
        toggleToolbarVisibility, setToolbarTheme, buildUI };
}
