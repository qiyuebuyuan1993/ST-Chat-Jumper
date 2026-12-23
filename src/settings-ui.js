import { T as __xT } from "./textTable.js?v=4.3.2";
import { isPanelId } from "./panel-buttons.js?v=4.3.2";
import { RADIAL_CONFIG_VERSION } from "./radial-config.js?v=4.3.2";
import { mountToolbarEditor } from "./toolbar-editor.js?v=4.3.2";
import * as constants from "./constants.js?v=4.3.2";
import { findCatalogAction } from "./action-catalog.js?v=4.3.2";
export const requiredServices = [
    "createToolbarPreview",
    "formatRootScalePercent",
    "mountRadialSettings",
    "cancelRadial",
    "listPanelButtons",
    "getButtonSettings",
    "getChatContainer",
    "getRangeContext",
    "getRangePagingMode",
    "getRangeStep",
    "getRootScalePercent",
    "getToolbarCount",
    "getToolbarEntryPlacement",
    "getToolbarTheme",
    "isShortcutActionAvailable",
    "log",
    "refreshButtonLayout",
    "saveButtonSettings",
    "saveRangeContext",
    "saveRangePagingMode",
    "saveRangeStep",
    "setRootScale",
    "setToolbarCount",
    "setToolbarEntryPlacement",
    "setToolbarTheme",
    "syncScaleControls",
    "toggleToolbarVisibility",
    "updateToolbar"
];
export function createFeature({ state, dependencies }) {
    function isButtonAvailable(btnId) {
        if (isPanelId(btnId))
            return dependencies.isShortcutActionAvailable({ type: 'plugin', id: btnId });
        return !findCatalogAction(btnId)?.requires || dependencies.isShortcutActionAvailable({ type: 'plugin', id: btnId });
    }
    function getButtonLabel(btnId) {
        if (isPanelId(btnId))
            return dependencies.listPanelButtons().find(p => p.id === btnId)?.label || btnId;
        const def = constants.CONFIGURABLE_BUTTONS.find(b => b.id === btnId);
        return def ? def.label : btnId;
    }
    const PANEL_ID = 'stcj-settings-panel';
    let activePage = 'triggers', showPage;
    function mountSettingsPanel() {
        if (document.getElementById(PANEL_ID))
            return;
        const container = document.getElementById('extensions_settings2');
        if (!container) {
            if (!state.lifecycle.settingsMountObserver && window.MutationObserver) {
                state.lifecycle.settingsMountObserver = new MutationObserver(() => {
                    if (!document.getElementById('extensions_settings2'))
                        return;
                    if (state.host.hostFlashSuppressTimer) {
                        clearTimeout(state.host.hostFlashSuppressTimer);
                        state.host.hostFlashSuppressTimer = null;
                    }
                    dependencies.getChatContainer()?.classList.remove('stcj-suppress-host-flash');
                    state.lifecycle.settingsMountObserver?.disconnect();
                    state.lifecycle.settingsMountObserver = null;
                    mountSettingsPanel();
                });
                state.lifecycle.settingsMountObserver.observe(document.body, { childList: true, subtree: true });
            }
            dependencies.log(__xT("4V2mDgAPwmgLulYBfQOFJhQO9Lr8tVHAc-USgw9MaB6Z_fEhE-vQaBGKYUH5ZTF923UWbqa4bMjyWbsQ5YgjhkZ32Hw"));
            return;
        }
        state.lifecycle.settingsMountObserver?.disconnect();
        state.lifecycle.settingsMountObserver = null;
        const entry = document.createElement('button');
        entry.id = PANEL_ID;
        entry.type = 'button';
        entry.className = 'stcj-settings-launcher stcj-ext-settings';
        entry.innerHTML = __xT("Yuqcgm2LpZIgLlziBFQuLAK2EWB2uiI4JEuOjEs51Nq-fRBRlrk2einZhOV7PbzJeqWKCpK72kCxWh012vYNyQksfiQxhizhuL7dX6WA8f6RarUIwuCp7IBHVyWc8nT6bqk0NAYislHaGpcIn3-GZwVLLagtdUyeshK1D99Eyz5eCDJY5RghhP4kk4D4ZIXCqvxo-Uq3ZkYT3THlnM2A1oYDL5zn0M6IH7EpFXMGci6zeukR2zF885tevL6nxiyXW2AKRxVlobqMYiiAHbYjzdGHuJS99kXHklRB8OfeQQeQJ_0uD-9iUpE8nkGewK_fBPvmrz9Fd_L0JhqSwJF2T0ePKEuNmm1FWLHPmDP2RDmBqw627Fm-m7_TGCl1TfTuJw2NrkH-dx9Z_X4U3CvGjPdV0VoAxVs2PgkCLPCkoABR89O3o_tCN1sCsC8WCXbwnm412AuVTIc3R-vgV_MEyxxIdvd6LiAdYbCjg-pXAn0Zsxi4ywNPBuyteZcqmqJzNRtO5oAY0bkDZ6h__SW3S82tvfapUbPBoYxtcI_2v0Oa_9DxmadjgihXKEHvmw0uOjxXGBn0yvnoR32pNaq");
        entry.setAttribute('aria-label', __xT("4_ibA0VD9nCikgpkyAURmn02hOAvfJsL31KQiBIlFFi-zDvzwOa"));
        entry.setAttribute('aria-haspopup', 'dialog');
        entry.addEventListener('click', openSettingsWindow);
        container.append(entry);
        dependencies.log(__xT("FA2PXZhrpm25VCCkcb0KJAlS1AYsv-o9Lr89-MX6maIvmwpNOfugdVC8rygCpnc7n1uWKlHoHPLJQWv-duOjsU"));
    }
    function buildSettingsWindow() {
        const html = `${__xT("kGsb5hQSxPdD4Gr8w1WDiifOXoJFkoiGOBDISmnjd0RiPjHZDT35TLFULtTpknYhFFU9kNuTdmpL27EBiLfGLk_vLiNwjstOFf5uQbszde1Gg63JF7eUUWEVP1nvu6FFqdNgPTvm2TB1-s66Atq9-mGMfrhmKaLV_u9wljXTuNUP6jIMeSRUwEJSTMwNFhLqILlCU1kFmP090qSR4vwh-QjLdhul-wpC0FI5OFzczlWeK0fFfTaQY9259GSUliPpjr1IGfblw9BhwuGEA-EV2WMyEp6aOf4GRFHjZct7WxawMyEUxv7Z0zvzjt1VkSYnYKSGvN_DBf7dFn-muy9jDCt_ztphsYFYeL7iWVKnqbYPLZ3vFFD74-CUFNlVTgbcNp-JNTSA0smCAjG9ir7K-0vh8VeOLO59JlHiyOt87XPgYqO_DOMH8wRKOrOQll-Ou5YGLD9AupUaten9pyfUg-oW9oXzeDtNZJOnPYrevudrR8KtpOOq7e61Jb2hvnxJKQ-mvxelmoYetFjXaZNCVaW9ojTdxCTLLFP0b0UEu_wPVdFj4KmxPX3q-VsRR8BaghI1z6PoyY9eVPeU2dVH5e7-1rQt6axXjB-0M-gZYnAyqvZ5gFcnFRv-43PSAwTcdyCWaslTsT6jCwDCnugM-Tz2Z_cIb4ufYv8S0ESbIySS7lGKs7ieiwwVW4xF5C6FgXchq-o7Vszm6csO9GjYIVfEcpWBnZwAQnAxOlzbELSheoDvcND65XgSG8cAkTyBLZHlcUL2E-fzMvITSjxJpE_FeEHh2G6cllCEXaU6Ku3BaSWcBzb2xaGVcgD6x4Zc-CV6mRkvwaQGceX4hv2JitB8y5g8ZP2zH4QnR1O21HkHBXtgmw89ILAGGU336kC5rwqoWfyaaZj-pObML4IrMiwSVHt5_UOw3tWpivmmzMbvWhQp8ukQ85WYbqwfBePWFNU0uoSWSURQtPCy_CwTyxoX8Hyy7kMSRHxydd-xqUIlt4VAsSIKaytm4X_YKMBTjoTDEJkKFYsNwGSvEsGf80gGU4ue7u_zd2ctlG7mACmXlR2y_K3Houob6EdYf4-f534hw4A-Etp9xHynbqF2HgchRBsWfok3RHxCeHQKQ8JbhorpTAbAZo4augBHh_88mcoWJGxxrz1ePZNs5DlooHLnK-fasGhfm_8HTgU9sxeJJVjjb_VkY6iQ4RR67KNwKb45foO_gFbfiKPOL_YtFLzFH8994fz3p7IPhQEk7jYPEfu3Xp6TCUkZ2g5rNNfFrRnllYlxQcuUrbeyesnwmtfh2dLRsbro1pvXSpOwdm-_Wgiyl9y_Erxdd5-pIi7oGCBqgaV2jFVixtE_--oGmVCae7wLJCfJEVhl3E_wB2CMHZfF1S8DbQgXHYhqrSPkur4m-sap9dd9GuDdba6RNLgHgyCYUKwmAJt_qDwC7o9JFKagQoiJV8P9AGhuCWr9_mC-d0J3u2XlDS97R8pQ67Xw4wC9VeftC_vEK20dbfa4iUJJqeLG_QTOr5j2JR02VL2CMl_m05EMsK5I008DiL0XyeJMNNQiNTQRcPKoU-u3NifQP7ew_Lfd4hFYpp26KbQPSzTsvf1FxakGt9bOjE2Qc4eu2zoRFzp43kzGYgNG6-Z0jlh4c-DVw6JZriFPOgtu9IsqOCowRqP-yj4yJjgaaMxusZr_49kb2BYcmjPWLu1fRk7yWxvJOLBCEkAa2BL2DBo6I3VWFPj_4GhAnxLHpCrOqZZ1IGGh4HiORxmkFJeCLrmHt8_r5gxBBgD6w2Z2nLXmwtEv9ARcMn4iWNy6HziXvqs26owRDwoSnUcMiWVx2aP4DrxobOltnjacT-p3uRv-lbh443C6E-x7yGJtjv3qwN3-m1E6WKoKgaSuOqOCY1KkwwWz0LFollp4H_lNt3vc4RgsBeiKTUJXlgjt4JcgwGk5mi87KbVrnkBc8MZO6vBSZO0HjO_lhmHfrkmkDqe89IzdQXjE3LMC8wHhwQOk1BU2ucrmRnGPeRBV2ce4XSNsIw-6gYsCydL6Ex_o69OrnlrhPoEszlzy-09csD1RrDPZ4p_ij7aesIejwZtJphIDEeDu2ud308jv24IA8XheAZO-hoFvAIiJERix5HL7f_79OeqIMAtZmREeTpdw6-HfJNzxdelU-Wy82PHa9iG5QWpsYtpYQpixx938DwXjq4GeprNSVrpLZ8lwEaHKT_vSPNF174u-jHvEqD0bSPoyhRTvwSEh4LVF5cG3ixCFT-79W0WTyai-WQJBWlCZua1yCI2ZSCv_E3LoCKTVkW3wc8fq92Ki4g31FrLSqZnwqgdnlWuor59NEnTFjW1VRaDEYcnPrAv5lVEPCGKbWA27O_x5HudZW4nb2ko7MAljqrK1nw_0rzxlH1UH6FRegy2KCnZ5tEaLpfEJZlg-PZcCG3x510W_5PvKe1zcwq9Zz63cEgBBxYNk_gB-5RRPUd3RA5jnYTgPS8l6w_7BWEuF38ZK3UyROW1bT_86_9Ke00qmnecuFnPQkoqCcLTPe1yhkP7KDZljSpHBrKlXkauZF7pgC7rgtViVtOEuk1U0T92W12blFw5eTcid_p0QEe0EcN3UdGH9SWWpuACQsqu2LRwFeigvRRfEkiqQAmb4UfWpzY28MhYJaoXHaJ2yuackeS9rFgQxmu0NouYxSTqDeRl914O5s3XnFKFx-8hpivWEwTok8b4k74rbIUxBDmipSeC2qYFg0zYUcN6Vl4UN1hqn2I24lE8-_Y1HqlwKofzPsEil704aVXS0GQE8ONh6NmXGFVxqb0sdDx9qcJmuePGDJ9J_muZyPImjPmrOFbL8vdXxAKkg33VZzHspxN7xFjWjTLP7vfS3Zx8kgZHY_UAgtOtCLcP8Vi1g2QwZYxGeJgUtQCrZGB5mrJxxkLRt3DEhktRvLeSbuxZQWGrFALBC3lM_ZDqdZpw5dsS9fsbl_GzZJAmMB9cSwer2_KhpK1yFgoYGon5BUoXZOpgzN0L6n4K4uruV2ktgBLEjxCsMp1wqNuhB23k9fvWaXTvWMtVOKxAn25Cz-L1DLKJFrKWKgRRQza2d-5iTgFjValkmg1is4gQ3lnRv5MB1EBCMOETFfEij7pjwLC70HjqDSGr3wN6zfH9V5-Ni6Rwc4LAnARjKMGUCosACd2HP3TO65l1GNkuojU6EPPBR9rU-cznrso4E4LeJtf9FsL_Regv32ssKsM-Vk5ZqVnCmkb7ilpi_WsODso5z2GYNzeM9_zd6rA3u3E6Vsr8bOgscTQgywRRg2R99eT9hl0s_iJpidQCZZJ47OocOygcV_INtjwJafDGHvGvlZf51gNBqT2_DHWqM4cjdm-xa1RfGGmW-J7TEMHXOPuhy8B1m4Tok7I-sCvQ1_1I6Ue0HBnlV2o-fjwal-lt-ngARCpSj5yl9VKgIvfW11U48QorQA7HSk-28FYgSK4stna-1zbIZB74pVD0DjXoHNUHBATUbAk9vMDhcRzit1BJMHlHZ4DlQJ4HaAbqcw2rrbWNC2UDES93Utq42BDX4y26c45sWnVgcHEO1_qavXpauu4Na-vU75AkBYR5-sGTBykwMquWufesv5mDWMT4yPjqzoWDtM5EnKSeTB9G037EAitUBjw9lyawOInzBwyozDGsFiqVJSW03BWOvPSolHpTiwwW5FrVfPzaNnUYGsSoy7CdcK3sufc5Iy22vK2_OvaaczYTdzztQzRwkW5oJQPKF31Pz_dQPkp-qUInoFrEYPRlh5EVdm7Fg277CJxy85QHtPbNZ1nJ9OwR_zrsL-fZvG3IUYfiocICD_4IzfJewxSrImLkGkcK2YS5IE-PsAyUbs8zDIAjcxAsHKZ_oWN2poRgyFxwWB2kqjv3b7ZxXhjSkfb_e1TQQ4lpWSvjHCBqLkry6BOPzWBjOz9yC45p9cEGxU2s8nzt18r11uaTj0oegbk3S6e0rycRA3_yttb7drj5QbFvwlgaL5cDHH9JcLLzLXab5CQZbARL7lYNvMw2YUF2r3mwRt1Jdxo5Yk_TREf6ZhG7hlTuLMZcK26rrGp6PhJWJ_wZhcFb5448oIL2-nGW6qsAczqPYjUN6FzZkCRaUR942wNZEwEgNrta1LrOZHySsS_ZV0m-WVJ-8D_UZo7Y5SXZA8AcgP52Uauoe8i7okpvjyXy5JmJJ_8sl9GrklfL_csUWsFhOxpC6dUD6bAySx3grRiWO4WQXul0ZVegJLfKFtTYmI2MaXu78EzEUdeiBxYt7OfVnTkcSjqs5IBQyBJSMKXAxSRjsa3JiGxVw0e6y6H1FvHLBCKqpnCO7pmPp9zciXBUE4t9I7JeAJaM9fhGXQEZqW3rOd0TPxWb-PND_t9V6fHF20NayPFIoBc2EarqbylGHRf2R2QleYmlXQf9R89TIToI2Y9wBm2pCX2MDeabD5Y4QALkEKsbUyfY-JY7FvG9lkLIIg2m5OubpHFu97xwzyX50CcAdRovtJGD4jwJNk4cPayuJNIhVaKtsqkvPzk_mcSWkyzwIofU6hABHy4hf4YWX8ETnLyXjDXUxa1Xqm2tz7ucZOc-PiYR2YzutXuI_wdg7k3fQs5jIQnf0H6SlfCk4He6MUHIQAs3oiypoh_a06qVkmqjoeWJHXGor8zWpiFCKMp-y_GHmAMPl8LtbBeoMdM2VYNWB3uPC25xPHyiG0Y-mjZwcDAi0CvSfAj-A1DWExPatDBK0UJlTTe9H4359H-EMtrK1NEDDvIBy7kM54vSY66XHCY3VVP5iUONfZIxp0BM-1y9GaWlZPh5hlW23LdfVdncZABf8GbYwj7Sp7W-NqmFfCwaBwCl1MTOXS7DsQgDPi24YZIMe_k3KXf4e67SDpShv4QSSBTi2oe7yfufR4iPBKqr90IKPGrXlBR_VWkGAoYUdyFhWzHDjbNKVQpHD8WIdEUnucaX79PLcw3u7dpZJg_ffZvRMbar7KIainqEhJqeUYvTVpeEvoJS0HeVyhRrXZ6QE8UB74EMYv8iCk3qCQf1bpp2iBREd5ilPfESbGcJAQNis6T3-JxjpKujKn9ljREOYgwf6dCz4xEveermwbzKlhMSdZOHhUhJDoHHJ6jZ4DRLPkTlTXTvQW9yI5YG0pzZyqvWWFyKiQ99nLs1CFGe3wxcdhUneVP7xSgFLAdJZ8SVriX3eHrTkkTs8GJMa94FfU2aYTdE5r9-PzYhAOb8igs9aXH3VrTvGg-ldcu7ckig9u9pEZTWFdOU5aNfQogv0nR8P-ZlBPWr_y-lLgsiyKzyzTRQ_iv8VfCR3trIqI5oFhZRnbP-hikNV0_CUpLDJzcv_HB4j9cXR5L4pNYRw_0WXm5DvnEA_4JNWqGpPgVfdyUjHTQw15wNYiXITJ7JY_zcf_hzIQ8FKdILUWhGuaV5gYegkp3BHoNGiN41GSsbC12JaA03WqRxKOoxgGRnOb_vAZxbm9loFf0RU73zAQjWgXIZYVhpdRnDH0rkjqURl_4E27-zyi-3xmtJRAfA98SUPnPwflmlorBN9tM2FjOEN7Judqai7Ke5AkmrY1zzfxM60DlLcTIGf8B-1wDQ8ZoFgAMtmMvhbWSvUjKZ06W1FCuyW0pTLhiNv4auQCOsYU3GcqmXkCDu0VOsWQol7EYcPT3h953muLYoafhgUITb0BFjwO_Ac70xaNZlsWyGkRra401sYrR2lUkispHOqsYhBel5P4n5LAqajmc5STFAL7lOM999QugsNwec4Vw0sOGkf7a0mfDjKZbSW-1-k64TiiEQthAhITvQeWNDwwFkjGjkn7Cvrz84D491yg_p6vuCsC5y0HnYxk4A3S595VVTIlLMIYfNHALNuVPAi48zzI4F9W88xyFVGjXp3B1hdgQBvkwMN8cIULYoVMnZMwPjH9MqRWssTCNSVN01J6jl4RzPvGkDp3tFOhy-8LoM4FEYsGwCWhYro_ZucvCj0ACw9qt2u2QISjkZE2t3Q47Rc1B45kMAVVbhPlIFrpHn3LYugmyLxSjsX26iEPTRIyuk3mfKd6hgVDIPhOEI9QvACXTMfC8L7-Yu9qN6pPp-69o-Zc2omFTbPd9Y8gEEhfxafJEOqgYMoxEm18YDyuJKhxcZiqa8sbHjo3z9-CVLOIZTU0UKxPY4CQ04o1E0PlV6pR7EWLZupElOp31-HVVQ-DohH_Qsn4Op9DaVEGgr08ev7Z9itrRX9_kHlebzUtojSYzOAeMUFs7MFrROtubLl0xBHUSosQ0FyeCOFXa3vdEGnczUtpQIdbc96p4xrcLQZ-z0obBI85JHMSIiD-PfYb2D2flu0lvyXfzVgrozhRtrQmYIuPHhEfayTFsyit0IFAfdM53alnOaTegrOCtGzo6rHshbX_imfueX_LLPd-hu0puWmCwWDIN2VCedV6BNgpA6GVUy4hdZzlqTVFW2yy37JnQ5rPBcDQkanzlV2222ghkEOO3axMm4xgMRu5op-JRHFlAmHgXAPHkC6paCGmmTFGKpO07HK5sxxnblsNn1pCsHrEhOsve_9U37tEdA3AvYRn98wVoei758AO-2e9to8sOkIeAkRYXRyFGBHb_1gFkPJuh1Bh92oRgcrOHr95uiA6iLMh8DG0Wo4ZaA4slQ3l24CuCoJw3y9LoeXK6u14848mjmilYH-DehnVgtK-clPysQOIHiomzFZxodghBTG-09B5N45ManS8-uMSe6PGK6LCzFYJfFLokwt9L6VGETTX_YdISJKdc24-XpbgfgL9_AN-4ZMDrLiLs3w32urfxZhpe0146WcDOfCgQiqANN7327oSYAfQTl_IiAWkV4TxbL3t7a6Pndob-pNn4uxL38AlFvtarIDrrr300NkojUxonF7x3PHtVrL-7zrl_KKZRSojLSrDKeZZ0gn7O167HbmlE1HX7Rl2iJBtDV8Lr-o-Kxcn9s2o8y0hcivI3YVhU")}${RADIAL_CONFIG_VERSION}${__xT("uYZUA5_gRQAnoetBxTo4-uGJxOU8FJudrv5YTT0gG43Tel4GTHcodbvwPGyNEewUQ49NKwv3ayx8SBYrMNDLXpBb0uVGBoSw4OWspeYaxNMEIkJUfpg0mcgBQPfwxw6b4_fL_-Y155VZLhjGXHCQhZIc5mmF9x2jGnswJjYcTU5VSjWfPHMVOZ-BLVEpGvwmXcNWz8Cby-adqlVEUEA5N3otqcevPrT2rHuN9YLnyiCNJ17MEAyzIwR-eX659TH318emkspZT_tmmUytADWVZb1y-oDkqdI8wHXSj67vsee5OCbCJuxrboS68NHl-Y4-WdubmKXObXgX4aGL75j9kYFJNn2VykhzOL4CvaDFIMQhu8pp9lxMEypkOmCBmraJsugYXhyPYgw0X4CkdRlhx0NQJhOMnhag6QFIzvWUOhapq6QfgpujJtLA7CurzfkKSyFR5e-wzuZQaZ3o3ksir_D-OXAxqToyq1xX7mYVTh8PJ3SLZiAPqnHnDVWTE5ijmIYjujL6s3JXMiFyD3MiaLv8ZbM9azuyU0HAiMeABCJAQV-v4SjCZS7jp200YcjFSEH4oY8y0a303LcdXbFVOhT35vkjbjGUWvKTNhGxIri1E6bP6ivVMn6otYyo6UgoUxm436BtG68cKkX-SZIR6JBlkRcEgMLJnnoPrkV4gshNRZH68d91lXWHTvqeUA87xj4qhFyuSryS1x02tqAkll1CrnZBOtR53_GhkD2_NJeO-fW281PfsqaCtV0Z7ZZZPZvzS6f2yIpusq910syvnnVb_Qahd2wVChJ1FDQNGFiceUY8S6XQo6f3CCUDOIhTySAaGIaNuuo1JlvCa8-KqH5KhinInI7OxE1wv3iYxG1IhAv2wu2QSRRfn-usC382mn1gSDFFs-HInQHHf7exolDB4YPaVLMLsDSRMDtlNFmQ5t7-Ix5B_jypcbjdwBis6BIJW7u6Jf432mHGwMYtCN47ClE2uGvqXzJpCP_Q9kR_dR_2Q13FjkgZRQIfT7mdW0DfznNkAGu3IkLRbFCqAaM1OGuGxnCxF3pRVLIZd7s5YUKUgllB-_TgwyHMq0MgD1qAhAly4d81TkNjDt5JY9l8QaKmPTZ9u0FA3Z17-275v8t4PVj6LjdITEi_mR6r-iZjEnNUhhlRZ0cHaqkk7Zr98Ty5Nedpwjn5nlgIGYrxC6_KDK9tsIuyshcqNDvyFFzEzJjfTjLYiuOITEiMBHpIf9hhto-RBcvZk8vz_wTscDoVK5J5rKgq")}${RADIAL_CONFIG_VERSION}${__xT("Yl-onA-S3iCz-WD66GWj0oGwpX7dSsl13SFxVHtITrFjuKSa2xuxOtBH18DCAtO7HKxFF64Qi0cGxqbnIziTQ1GsNCXljaMSIEhYYK63EFVN1wEq5zLvT7NgBMWB3Z1z86Q6Xy--OIEjuQsQxTX6Bv9N7MZ-rKYXFXuOynJASiT5QFAE-DrvXGqdEtA3--98bb08ziq-dFDk59dgu6Q7EaMWXYoxbn3SkXfk_LwD1lykqdQNmVdISnlQNw0wGjhk08JmsHMkYPAl0db4blqg-skDyhVHo1sQ5xtl5mQaHL6l4bGiPeZKkqD_2Usxtxq7_n8Njq0RKl3u2SVQzyYRzqEjQQBMg-fdHDm9ljtPNR533ylW_j4HuxwuPu3U7GvlK95MOcpwa-ZVxKMwWW6LRIegpPiotBgoKQPm4NIjUHrJHOig0YHMA6sXpg47DeL55YFmBrB6m1n3HTMYmS54zUZEq-z4rDyvbOmyXT4TO1lz2xa6EDcR5Vf8Btwzs98tN9Z4LsY6s68M5DLfVl9eBhMnLCi7OBzH40-E2xMNFTWf4KiOG9oyaGvRyXaijnTUBw7nMZ2G")}`;
        document.body.insertAdjacentHTML('beforeend', html);
        const dialog = document.getElementById('stcj-settings-window');
        for (const type of ['mousedown', 'touchstart'])
            dialog.addEventListener(type, e => e.stopPropagation(), { passive: true });
        document.getElementById('stcj-settings-close').addEventListener('click', closeSettingsWindow);
        const sidebarToggle = document.getElementById('stcj-sidebar-toggle');
        sidebarToggle?.addEventListener('click', () => {
            const nextCollapsed = dialog.dataset.sidebarCollapsed !== 'true';
            dialog.dataset.sidebarCollapsed = String(nextCollapsed);
            sidebarToggle.setAttribute('aria-expanded', String(!nextCollapsed));
            sidebarToggle.setAttribute('aria-label', nextCollapsed ? __xT("js6Mh_ImmAWkAncW") : __xT("8odA2eImmAWkAncW"));
        });
        dialog.addEventListener('click', e => { if (e.target === dialog) {
            const r = dialog.getBoundingClientRect();
            if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
                closeSettingsWindow();
        } });
        const showRadialPage = dependencies.mountRadialSettings(dialog.querySelector('#stcj-radial-settings-mount'));
        dialog.addEventListener('close', () => {
            if (dialog.open)
                return;
            showRadialPage(null);
            document.getElementById(PANEL_ID)?.focus({ preventScroll: true });
        });
        const tabs = [...dialog.querySelectorAll('[data-settings-page]')];
        const pages = [...dialog.querySelectorAll('[data-stcj-page]')];
        const toolbar = dialog.querySelector('#stcj-page-toolbar');
        let editor;
        function selectPage(id) {
            activePage = id;
            tabs.forEach(tab => { const selected = tab.dataset.settingsPage === id; tab.classList.toggle('is-active', selected); tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1; });
            pages.forEach(page => { page.hidden = page.dataset.stcjPage !== id; });
            showRadialPage(id);
            if (id === 'toolbar') {
                editor ??= buildToolbarPage(toolbar);
                editor.refresh();
            }
            dialog.querySelector('.stcj-settings-window-body').scrollTop = 0;
        }
        tabs.forEach((tab, index) => {
            tab.id = 'stcj-tab-' + tab.dataset.settingsPage;
            tab.setAttribute('aria-controls', 'stcj-page-' + tab.dataset.settingsPage);
            tab.addEventListener('click', () => { if (tab.dataset.settingsPage !== activePage)
                selectPage(tab.dataset.settingsPage); });
            tab.addEventListener('keydown', event => {
                let next = index;
                if (['ArrowDown', 'ArrowRight'].includes(event.key))
                    next = (index + 1) % tabs.length;
                else if (['ArrowUp', 'ArrowLeft'].includes(event.key))
                    next = (index - 1 + tabs.length) % tabs.length;
                else if (event.key === 'Home')
                    next = 0;
                else if (event.key === 'End')
                    next = tabs.length - 1;
                else
                    return;
                event.preventDefault();
                selectPage(tabs[next].dataset.settingsPage);
                tabs[next].focus();
            });
        });
        pages.forEach(page => {
            page.setAttribute('role', 'tabpanel');
            page.setAttribute('aria-labelledby', 'stcj-tab-' + page.dataset.stcjPage);
        });
        showPage = selectPage;
        return dialog;
    }
    function buildToolbarPage(page) {
        page.innerHTML = `${__xT("CbnbglVYdGVI08dHnxVmsXp5eiwIz4CwG_EDSQxMt8811mDvahQ2u9YbvFqt-l_Gm3xCTsI4hHconUTKqU-f2H5MC2iVbYDI8u9QmUKGraW2LKaHbA6DfRM2TGKn0EAKQsZaeaP4HGTliE0rHpRGHMMu8dtjnIUnbY6OrSO2ZOL1s_AFKXZNGNmCptvVTjrHjI4U16qHWHfuVpW8El9qnhwv74NyPE5e-7J7PvLr6mOI9-f3rK0FapX7FsWlUBIMqk30hHtrO4r_i4ryQYKQ6KVQvmU27smt6CmlNHBAmDUjb-bqFypPiWTMnLKkONysuCrampem-6uCleYMlId2YIO4dW96TnuVB2zo9DxwyPAVeOAamNiMFEYZf4tIssP2cQy7bvOGttbgcAHCI35l3ePa0q-j6r17dELW6BB-_DzaFquhhY88rWOamw_OcxKYAAvkuF6F4286T8N31in_Y6rd4tCbHZShi0EcR4JilCGApNCCo51IFvavUeomFSOM3TVpjsqIuFhUxfr7k6WkC57uCzba8tYS0fTGroHE5Ei7vtYlDMO4mEfY_jPo-ExgwPZd2-ehslcjfTUpenVYPqb6KowjLUnHjJ4R_nTYCG9M8rcD4MioLj6FCd0x1Y1kwwgQiPP2LU3GuL11lgKFhTiKK5EUVRVCLs5cxNShUO6aEFO6vxB5Rqvh7KrTLlaz9-ggw7FyzA-CwuFKNtDAeXo_mj_7pxlafE3NmIIbgNGhLEVJ8fb9EpD08T0udu5cS1xMU5QQo7ZFCN3r15H8CSpHI-If3cjfNpW3W41GiZgifxdZdgD2UxIera90ZtY3pMWDXh99P6tI2mj4jkNQRC8xKlcrjNojDUo-hFUX5znxVHS8p9P-qnoGeko0Hn4O0d83qqTpcL9kDeD33HoM4_kDZSKjCray25gKBMFJeI5CgG4s5BzPRz-KqgVFY2e4xZFK_TT-wrStteb58X-dzL5ZgaXMXN6rbedTKZ5oXcPTNI38QesHmTYCwp1wIoKMRpF3wc5DvrBJIHRin-fsjct5o6r7Q1p0V-ZsrWknKmbHkl5gCTWV-KRI48m1AqXorJ67Dx1QpmJdU0qxQ1FllWIvf5XrH2wXfDpsEcDQdXJE64bWkI_RUWz5DtK4ORRfp7Vuqi_bXdW1aaqBfsy3QDIavVMxFQdGWU_esmafCfKTCcvKMJ5cVDyz_fxSYg8YKdsumA08nKDRkw5K6ktRATJg7nb30tUfiz4ebXQwEAU776UTt58CNdoBYDfwnhfnE9JHMBsBbkE1FvTH3pocZOxORnNkmNi1BC3U84Ke6eESEbDVGdsCRYzJp-tjVaoeyRyWqLiRQ0RPpwWOAEMyLwhkjUJAE31EGTm0uFuorRhQ2c7enP_6m3YlkXnHAoS06clbR6dzSh6q59T7snhMDAbAI-d20W_ZQg6oKIl3-4TvnGkyq-90JkoKoF_KAyPQuuLi_lRFSxPQ0G1A28KoMO-YAqOfTbHQC5AggpHMGDltS_VNd2iawewyFoNWkVjOcZQnSNtHJ4C71yDtjkGn3eCprRn6gU99e4mlG0Te-OSBynHMzOo6c2AlXN6u07htduEFcjGtUYlJwCHlIHASzcXcCBYyXdCQn_7_aarS5g1Ywj8-LlPMqZveI5EHZxX44ENyykTCC4cnQ9nzk1eo48x9A2YEGrCzxGf7V9qMkO_SocUEHFr00I7cVh6oldYma2KRlnbJ7dtsRb2BF2QdWScz0qULqcZVLF1vHdfKLaSCBT3g_UNjt80TO4i31C-UEDjtcAEIiTJQ06P--VnWj8EmDIvTzGyMeLeKac3M6LBJhAE9CB7W9xp95uVMyes9EfeYSmJeSMlZqFwJmL6lbX2H4Z0BC4rm5vRqeuWzKYQEsFHXHBi8pitKI0wvdpdJPQ4R6sffFkO4LKwTPnlOBVARPTF7NwWRC6fpT5DZd49YHNUhuy-F0lu_ufuOHKT3wNF0XG4W0-5l8TV1AFNz9uMufZ4H8uTN1hbeRMLJZqpYNSH6rVDn6oIuHAWdrUFYFFR7-cSSjM-h-t4RiNWfniZfmzsU70tmeftM4JIs7Uln7m7ByY9V-8EG0QIX15a3VBCtQdoEEJ5pZOkqbAlzMbQoAbxjZYYuI44mbAGesWEggwGKkeYx5e7NvqtLyAfdfu_owh_XLV2x-ip0TgbjXS-jb4Hc3GuY2avIkwPVhVvFj-rvLYU-lL7jHYpRwfRFDQGat7y_Jr1HrLchxMdnDwySbw7fdTzKRze-Lled-sfcFR2cYNrD4PUbh7OF4E1IlYgAhJka35w1kfQWdj2Vq1P1qzIG767kDxEmniIggb39hDBSDTfLbTv1wp5ZeU_g8VYM15zrFVhR7RSaxvBUkPfQZESOgHL2XaWvfpmi6K7FsSGPBw7j0wl9WA6L-dduS3r9ixwAU7AGFjYriXDoPlRHrA6eLJC8UkisiegG15XRunyk9BH6-qDuPPyCRDsdK2xUJQ65oJ3tFUPcG_cdPKrrAvcRRsseLqprC7NBZ8vkwx2jr2NlMinKA4FTFh3IhPNG3FF5_xwRJZYyN15FwFMlDtjXY5t8yatA5O7q70C6Rh1rAJX224vPURWr9mG_t6OvQqGou3xlRp8I_uK2OHMjVXHaZuz6-VYgesAGIv64u_jk0C8oSMhiHQrb1AAT8TWcXP_MhS-S0FxMG-aSqeY25Hh_J8dd1ersIHzXmhfPmJHOeAzbjrMjpf87RmKI-OHOvyEGVKuAAgVHdo_PGToCXo1ZP9ciE2UiiHcek7oY0fOgZHBCim9f20BwOYWuoC1FF1M2KBWY-3K5o-lKN6UJzvypCN6vETSKRoFw75WijQHGIJ43fENV94S0E-BTbjG6EooeJ2UmmzjfakgS3nPN7B7mveLk_M--ecTRDKI1jNlfR2o-i9UXoXXJOoCpbQw6L0g2eh20WVBx9FoCm3GWn1_nm3e4")}${constants.TOOLBAR_ENTRY_PLACEMENTS.map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}${__xT("KYzaNDvTvjQ00vyHYPZe_G-0sRUln9Kxx6rZmBUZCa5pdmmWszheRtwZyPzhOG1GwhuGIfdG4w8L2GWTIEtNkgWetrv1M4dDEYcPF8FpHPrhn1ucKfgfe_BiPUw8so2-iptClJgmabF-4Sh0zRjEhdkcS2QdC0JDwI1D3cSaBj7wG7EO-77_yy_BS0CHZsK6bKgS1ijrlrVozC037Ynp94gKJ61DSplrvdgGhJ-fhY8M2F4FrfL8R7Es5r-ftLhWLZEKqUsPt5F2gZ1Fa2chSiOddrCAVAZfr4AKOF3CbAX_Fs5lHR1E2rcDQKuotNDnDIxcfqVPH89Zm-jPAhGqrB5D0xTGNSiHLPqdNRpMoZu_qj4ghu0dL5T78JTtGPlQDoukoxJqmR04C9uiTp9shoZSgN_uhpt0Wzm_mRiQMFkui6cU4amBnJniR6yKuVzw-HJ3IPnDVFEA6TNs9EXbqytROwDfXA2THWYooQBZL3dJrjYBVDAnJhXRTHIdLK4eR9wxYrEv4HGtXyxzKMTkwwVYoXMmVt1C_6VKvRWuNEOOhOubc5HuI6hIlsj0Huy-GeplFCDgGznouJjDtC9fmY4yAii3EZbOeOPNrIxUoVckXcPeMan3xl6vFzajZhMGF5EoGUcsb0J9V2Ua3h5GiVP_fLH9Z6MeXYD3CcU28wH4pQ3dInV5ynjOyfpeCu6kLynUir54Gs6yXAXmFr-lu1mxYiuwWcB8aVzLhTIvRFbcfGxmL_6nJEcjQyJC-feOKTRkOpcLlNXNSjivLCVcISj_XyByTHLX9YqFYxL6tUbthFg5liHN4NXLo9OdRa")}${dependencies.formatRootScalePercent()}</span>
        </div>
        <input id="stcj-size-slider" class="text_pole" type="range" min="${constants.MIN_SCALE * 100}" max="${constants.MAX_SCALE * 100}" step="${constants.SCALE_STEP * 100}" value="${dependencies.getRootScalePercent()}${__xT("-WlP5Eg3baBKKrukh55blNXWfp3XO28pnn6Ey-Tesa2GmRI9eqisiURjUXmxEo43pw5JUnwcOfy6pOmMyMjPJ3f5oVR3jPxm9UwZ0lrXAej5oAYAz7WHY9_PGA-Zafq-faX327FRry8bKSznpBUpNVldmBoReZVKLbY_RHqFmn5vpyYHuLPFS5zuQTcd6tk5MhDFcuWffL7PmH0WLp-EA3HaN17q9Tk4Ckzp0hdLpgTIrmgbHGLyrWhYpKfuexPA1V4HN9bdmCdH6Pkkr0kh-eC3ykUZhFL725oQyToORmeOC9J9_3fi5l8VvRpMZ3ZviI66W0tsI9P_VCEOjh5zw4Q813URTXD8H0Ch-NprNRZDleeKqwchaid3AXRQ4lruvSe4j-bzeeMqLRy1KAgXgR6jNDrgW3Fx85yWsEdlxoGhh9bF3Cv5PCP32zzOyqi_ZA-dLEX6eSHKPI7pL0acbvrLvTHXivnrArvxQaX2Tab89Sm2jtRPhtXucf7gTKbu_3pFP53bDMtssN5XR8yUUKp9nqj9NQfLWaGOyh3aikrNArnsxY4gxJdmW_k-ot36ODdQXoPW_7ksTuTsNwGPJgh4xq6EnIFU1BO4LfxqEhybXRAIAOryeVhcPFTismGqR_BgWBXRzV2rkP8XORY_E5sLIr3-oDBS5HU__0oONz7fQcdQHtON7RYLcLSRFpYQlEeGU1l-vISf0-f51LGWSXkiFfI85gOVWpAxK-r3kShJ2A0c2JSnlW2x0iLrG6lWEZtM9lB-NEs8N6HZebqClGDqqCMb7Mmev8Uu8nes1fgL5j31hORQ076bKt011lM0qppzxSiFQSqKBle1yrBuag6fQJgN81LPWvJNGWnVsUxj7C9f_Fz_xO3j0ZUUHtT98_-jBv9PyK6xnTnD7dTRCuVXBuLymibBKAdIY_Lvu1AOvKvlw7uCv8G9UYsrh_wPiXN5lEVWrzY4bIGOU1iuJtOD0-ins7WSzoIe8KOjAg0LLVcwQ379nIRBviNcNC-R6UeOFvHObPGDkk9_Xdj5kZWZRl7fn6aD9MstwX-lhxTorHjAsz4z5XeFxlrUg1oo0fRu9ljEls3SPsMQX4Jdv_eCrqSQKMJVleWjpLhooUwuh0LI0wtAbanKqW_xiRvsEg9MRCjGuv7Vd1ciEI9SJUM9d6tWiggzFWDoqFHwa3MdJJN-gGeyOMe_4YXFfjhLzwaOfuhZwoPD8yzrJhN7DpKEtuH6fjs9PV6rm6tP12QtW_xRMFTQ1gLVFcTDuMN9o325prsHKJOTpqHmS_s0OgnJa3p1XOTc7hGvGUWWS8WLekyTI4x4pye1eCvNUZCgiZW526W2h6L8ZYIZh75QcANi9m9zaoWkH0o19lhkWRR3w9UrErnGWcuTzjHP-Kxvsixu6Rz2wcjqsyrEvfqaLxqJ2zuryKzLfHSu_xn-_d5flQafBrFp-S2CBwjR_qNZtX45a8-bhmHbNafQExtwQtFq7bRf5c4CZuOGCAw94BhCvnkmVH1QCNBhHVYUNnx1WZxmihw0no7_-aEkMZ-7yDNT6Oyh2lDJZTHV4zxpA-ybPhTNrRAnfjNowpYTh4S9wn4J7JJYvqDs36IOdbgAJZXt7oJ16Ci68eAMf48n9Jij5wLiWByoDLnIau4Ri4toojAyyRiIG6Gdi_e6lxwWmXAOeWw38I1XeEI3tm-IApV9n0qokdureuDI504BOyuk2czy0PQwvsOuSSXNr3ECcoRG1mxTLYEPXlL9J94J")}${dependencies.getRangeContext()}${__xT("8E0PrZZalvug2GEKhd6g6MbtOqmCjwgZX6OP_51fIJo1k_Z64wEFqTXCf2V9_5Zmexz08PSl7gWBrltJ")}${constants.DEFAULT_RANGE_CONTEXT}${__xT("snxQAvbt0xDYpyUgGF_ebMdt6SY42E6XcDw8Ne5Pm_jIYb7jFMrEO_vJOHCJsEPEWs-PGiScma_ahRr3QPG4anxIrPCL-hOtYzYuLw0tPlSxyYlypodb0MotaAhnrIveAd1AUfW1kcU6A5QwfkyTwFdKS-Rjj8SaxRooNvdijsJ0ncIglCLC4Ex_64SaI6Vd8idM_0_ZD504GMF359o98Tp3KpKxLIBTi1VhjI5MKsaDfeAGsWUD_Pxut4ji7N83Q1AENkfer9U3KlAyIRo8zeenFwaPqbDzA58Pj2cOq-Zb1H8JsompY3VISlv2MYfnf12uML2LDWiH0p1NEoFtxmWuRfMCEU86Qs32zTkVlusiTWpoezadH2VeaY1kamKS__nVdfn0FTOlMFTgOUUu7b9vS4jNRQmnpS0XkZy6pJvjojni-bNLgePDdpXc3_SaMPJHZfNWkCqzWuE_rbNNSz26QCyUL9wCKUEexOmHHlU0WmhyBzREYZkfQ9iYcZsqczdIziFenJlw8OCwo_nkFsfrbBid62rd3FdGi_VNAdSL5U2UHlA9q9ZXYNB762Rq50k7LkhrnJ2EVLqY3NengtcxfiQZ32KQCH4_UVK9w9GZH2GpY1_kN4mCfF-pxXp3Ch4Ey4M6Lku1vI7JZ7JajTrtMFjxBoVHsBI6a_djrxOeKv02yXXH-IWqfL7HmUMjVSgd2UcebrrLdwvzvDq2KOgtnL4Gzj7sXrArFhARzT3YSMe1WVoHklMvqUjZMtgcw-hFqB6GZEykOBSZ")}${dependencies.getRangeStep()}${__xT("KjRZCokE2HDbyUk_0QxKTtMS-YbteII0JjoqtcL6CvmDUdYRv2FK0RY-K_tf2YVohTfNprl_DxyH2l8jtd8nDXl4")}${constants.DEFAULT_RANGE_STEP}${__xT("TILvJ4kxLX5axPQrlCmuxuMsiIrV5ExCHR18gOW0sQI1eEU6roOEyLUc734M23BG1GoiVYzqe_UrXX0v4RnBGmUraWrqN2ajUWcBUcksICjkI5dZ5180AxWZkaadT5jjsON4VbWS14_YAXSWKVQBb5Xbt4PU46Gxb0B2ippFLSSLtsmlgVYcYavPY6BsZotUoi4MvVa2reXDlOXbQluFiUXbN6Dkjtv3hbXRwZpLa3ax4WPZRpI7SDKJnH5nF4Gy14AROJq0_6dCofQ49p2CQtdIS38Dl3AsiAdlXvzguLUYt2fzXZ-ju4xpRFtQ8GSC7ck4Li-xAtvtOXG_CAyUbWNrlln_0ie6zVJGx-RVxNfB506vwtVrAs31PDwBVpxW5nb0m_p5mCwDBGZOu_09QeSX5WdOC9eVSHSJSG1g3QnvvZhxmHDdbFgVFkP3AnEcyjMPwXjudUfgVK_5QqSFlmGbeay9kUGpDaYqeT3yEL6utzmkmLA8eOMrY57RqwPuixkOs1fBlCv6gPmMPBFhq95M_N46vi0vqKxLBripPhDjTEG3ovZdnCAkHN_CFxNOiQZq19bkqh24bgs5-pe9RVWswDZszoQy2Y95ph9Err0S64jV_cKn1SKzJ1lIBvOGktC5nCusFLBALuTMuoBnVVjJp8B3C6UCz1MSeh2ssXJtdYpX0y8qYyLsC_lgxGYk9_8l4qltS9SOeIKYqGoxWIwUq-jZVw")}${dependencies.getRangePagingMode() === 'shift' ? 'is-shift' : 'is-expand'}${__xT("ZJrlICTDghUakiktsFx5FkZAbUrFu68iWXdCWcNHtizdnsjGVoCBoAwMO1kEhjg05BDSPlFqlYN-ww52U3cXNgnkPIvzlTNWZShndu_uo1E8PGQol6YxA0lKcs-1Y41GVWn4bOl_jCNNEOvmq2J6BDe7SfD6vEId8aH2RMAUpokC2yM_b-WP3ada8JtjuGymytBjRa")}${dependencies.getRangePagingMode() === 'shift' ? 'true' : 'false'}${__xT("DCYkRGTyWd5Hbh_o4BhOPdqTVPzrvHwxVsw36MP0na_UvhE98xXrvEac2HDO_P78y73Zezw5XUrbgelpJaqbWt_w7jrNLPKY0TjJ9rVFAFMjEiUgXvRYaPVndbW9jFxO9jiDe2SRVrYSWe2pZUkGmwdYIDJHJSPTX53h64gbKhHyXFRYCRhxjV56MirPoWSvS3YvwN983qrmf1puMicq3otWLkZmxsenVrl-MChO1YCrwaTOzHoyry2ZVTN5XN0i6n1GBV6VT8_eymai31m8yNnGBcQN7pf9OVVR6FJXhrtfIj_DLmrY5zsFdNgKrKLArO5RrE7hCENEiE1XpeAmq9XFUe-QZt6G5RaPuXmvsfd-XDWkSOrtfiLNNmSEQA1QaZ6t3fTxgja264Aqew8ZvqTWUJjomQG9cdK-ncaEh6eHZv3GzuXKusNLRg8_Sb8L1r0WjaJSX5Fp7WYqxRpTwrlb49FmaDExnkUmYOxOKu9Qo1U1WmvzTxZNkg2iEkLUHBDNbAMXpQ-mXR0fXaBfYzDC5WR2XnqXmukXPV9p9r54o-A7yrog0ORf3E4Z1QXxteAEkBN9GU2hF6U1L16oaqUYwGpMevMzE2i2X5iqZGW-MTMICEDrKUDCVByqenXaODLYuudiMDZaZQhaBRGMNxGmvd1OesLFMFAZEI5FqdpLTL5gTzY5iOsfuQPzvrUJ5gj-c1GYmzRdMq6gr_pjk-k6Gw5xizfjiDfj1h7hLZGXZrACuoYmTtyyblLMuGiGfBLkUFjJR9G6u8EME5jvIKVOxovNrM9Q4jwB7B_5zHcs1kmIJ_6RIkFUTAX0ottFeKR17Ois1SU9srYzLeRDg2pNrMDbhoRbnFs7TU")}`;
        const editor = mountToolbarEditor(page.querySelector('.stcj-bar-editor'), {
            getButtonLabel, isButtonAvailable,
            getBar: index => state.layout.settings.bars[index],
            getToolbarCount: dependencies.getToolbarCount,
            setToolbarCount: dependencies.setToolbarCount,
            getButtonSettings: dependencies.getButtonSettings,
            getRootScalePercent: dependencies.getRootScalePercent,
            createToolbarPreview: dependencies.createToolbarPreview,
            updateToolbar: dependencies.updateToolbar,
            persistButtons(buttons, index) {
                dependencies.saveButtonSettings(buttons, index);
                dependencies.refreshButtonLayout();
            },
            status: document.getElementById('stcj-settings-save-state'),
        });
        const globalHideBtn = document.getElementById('stcj-global-hide-btn');
        if (globalHideBtn) {
            globalHideBtn.addEventListener('click', () => dependencies.toggleToolbarVisibility());
            if (state.layout.globalHidden) {
                globalHideBtn.textContent = __xT("70TZ-HEiTtbCSa");
                globalHideBtn.title = __xT("aSrVVIhogrpa1UpZjCgvzkIWWQRQeEXhcH8SjmMKxCI5o1dW6d2Z_szZqFPlKyHtXQO");
            }
        }
        const toolbarThemeSelect = document.getElementById('stcj-toolbar-theme');
        toolbarThemeSelect.value = dependencies.getToolbarTheme();
        toolbarThemeSelect.addEventListener('change', () => {
            dependencies.setToolbarTheme(toolbarThemeSelect.value);
            editor.refresh();
        });
        const entryPlacementSelect = document.getElementById('stcj-toolbar-entry-placement');
        entryPlacementSelect.value = dependencies.getToolbarEntryPlacement();
        entryPlacementSelect.addEventListener('change', () => dependencies.setToolbarEntryPlacement(entryPlacementSelect.value));
        const sizeSlider = document.getElementById('stcj-size-slider');
        const resize = () => {
            const percent = Number(sizeSlider.value);
            if (percent === dependencies.getRootScalePercent())
                return;
            dependencies.setRootScale(percent / 100);
            editor.syncScale();
        };
        sizeSlider.addEventListener('input', resize);
        sizeSlider.addEventListener('change', resize);
        dependencies.syncScaleControls();
        const rangeStepInput = document.getElementById('stcj-range-step-input');
        if (rangeStepInput) {
            rangeStepInput.addEventListener('change', (e) => {
                const val = Math.max(1, Math.round(Number(e.target.value) || constants.DEFAULT_RANGE_STEP));
                e.target.value = val;
                dependencies.saveRangeStep(val);
            });
        }
        const rangeContextInput = document.getElementById('stcj-range-context-input');
        if (rangeContextInput) {
            rangeContextInput.addEventListener('change', (e) => {
                const val = Math.max(1, Math.round(Number(e.target.value) || constants.DEFAULT_RANGE_CONTEXT));
                e.target.value = val;
                dependencies.saveRangeContext(val);
            });
        }
        const rangeModeToggle = document.getElementById('stcj-range-mode-toggle');
        if (rangeModeToggle) {
            rangeModeToggle.addEventListener('click', () => {
                const current = dependencies.getRangePagingMode();
                const next = current === 'shift' ? 'expand' : 'shift';
                dependencies.saveRangePagingMode(next);
                rangeModeToggle.classList.toggle('is-shift', next === 'shift');
                rangeModeToggle.classList.toggle('is-expand', next !== 'shift');
                rangeModeToggle.setAttribute('aria-pressed', next === 'shift' ? 'true' : 'false');
                rangeModeToggle.title = next === 'shift' ? __xT("sxx4ExM8Ov0rP8SwcIVwQmkv-TU") : __xT("sxx4ExM8bknnt_SwcIVwQ2x4-TU");
            });
        }
        return editor;
    }
    function openSettingsWindow() {
        dependencies.cancelRadial();
        const dialog = document.getElementById('stcj-settings-window') || buildSettingsWindow();
        if (dialog.open)
            return;
        dialog.showModal();
        showPage(activePage);
    }
    function closeSettingsWindow() { document.getElementById('stcj-settings-window')?.close(); }
    return { openSettingsWindow, closeSettingsWindow, isButtonAvailable, getButtonLabel, mountSettingsPanel };
}
