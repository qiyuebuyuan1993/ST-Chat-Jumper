import { T as __xT } from "./textTable.js?v=4.5.1";
import { isPanelId } from "./panel-buttons.js?v=4.5.1";
import { navigationRenderEnabled } from "./render-message.js?v=4.5.1";
import { mountButtonDiscovery } from "./picked-buttons.js?v=4.5.1";
import { resolveQr } from "./quick-replies.js?v=4.5.1";
import { closeScriptReview, mountScriptButtons } from "./script-buttons.js?v=4.5.1";
import { RADIAL_CONFIG_VERSION } from "./radial-config.js?v=4.5.1";
import { mountToolbarEditor } from "./toolbar-editor.js?v=4.5.1";
import * as constants from "./constants.js?v=4.5.1";
import { isProviderButton } from "./provider-buttons.js?v=4.5.1";
import { findCatalogAction } from "./action-catalog.js?v=4.5.1";
export const requiredServices = [
    "getHostContext", "getReadingMessage",
    "createToolbarPreview",
    "formatRootScalePercent",
    "mountRadialSettings",
    "showButtonLibrary",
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
    "isShortcutActionAvailable", "listShortcutActions",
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
    let activePage = 'triggers', showPage, stopPicking;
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
        const html = `${__xT("VM5YH6YQY9NcqfiLEIdAW0DyqXMJ7sYNrPTG7hq-cHfSQ0CDZQw7rK475mFVA6BeT8xg_rgOUI_pDjIdDajsi31-12TvHGQsn0FK26Cr4HlDvhvMzrM5Fn75vQMKQRZrA0honiR5e0SnelJtUUTUgpN-Mrb9xLgOpL31Ob_LxEm_iRomL8VmuGAgeu-cej1ew00wBG2_0Lb3NHRU_CCx8JzRXA6eJ3K7yDwQmbkibGzazheowqfJGwXcdnrQDbAY3xm1G-siLIgd-bcfn3B0sh2UGwjX5ClDSvydnDnjqz8HG9e54LnD9DMMX_Pkb4YyN6JeQx8nUHARcnmIjn1Bc3k-hAYPK1gNTeLMLYDaEaUwnekvvm7IdBNLZBK255mHrFzr2tsqYZOhN8rDMqC5zDFxpyWx18H-g3fEbZq17AbAaq5aTxnAMBtSqc3GTjiCu52u3IdSseanrtJY2VvwCODivYq61bBz_t3Dp-CwLxZZEgkeC4kBzCd7g2_VlU6ud5M4mWt0prU_stZ1VdfFvrskaXKR_-OCz19f2rbpTu8hbB3ySZ53pk63XEyyAFBxRVgJo1ryBIcO-QpKtupdliRL3JsHgQJ_aoBDYbvqwmEXsg6HB71PB13bDPVkjaMrVXhXqQHhxbRQDzKRgsW7fcOlcg-iS-GsqcLZ24L9H3UKZLWxzWkL24fQ1v4xyFXia1kGSPXvqpumTaFvDsJEM3VyCG-5CmnAzQQbgZaB5yhSz4nPp-OJkYa7Gsu4e0fXMfGgmJzG93Esj8gPikK5JBLVGdW1riIwfIftX_PGPEOPjW7ZGPAGMv03cqVE--eWLQ9tHJVH7K_MJ8elCNW2HeY_9e2rmE7T_7mmg3OT6KZgx3f5RXwZYmLuzM4A6jR1ol8nOJp6cKXmhWt-H_jj5Jbe1RcgL9FyTKsKa55STHxB8fAW4BOtPcheBN77qlMb1_urmfMGqLWGlZDVBs0tqrZrROmas1Lolwu701zKzjWW9euxSONr4oIw5VZMdga9EUlDnv0Iiswimog9imlIKO9Q11XuHhprNIVP69TzScSnjawdibzD0edFGo2WHRd0B5DIjgYznvFdQQVX3c6UZwzHJ06XM1-2GOdgGW_jZKi_V3dPWuhpAT0JNDCbvtUxANhoOtXq9gnYm9OcrXQ4ckUfMNVqsLycRBkuHEY_7SqmIGM0CovZ5F41TMd_En6APZcqTqKzYiYnxtOVTwb3SVhFa1B_CJCsP3Jmqxx3EulFGuf-PDITGelxmNxwMKMpEoVqqSuipMFUbYfSKzwnBGcN7ZczURuB90p9UD7JTnxChefVc_xUnkzEzrv84FqidIR3rV-D6tadjTrA4YNue-83oIglkgcbKQVxeJWkJIgFUAZ6AmLaEgzbpbgVsurwvfyuU0wnbj4aZPTv6ocMdOP4iiywk_utWFbt5sSZpjyM5FYjNBmdNuPYaYb4u3VEtOfuq-PxExV_z6ndBHOSN9bo9rXvUyhnw3PzGZzv4kb22723BVFd_fOWWkvEtzij4swsDTS1Eq6CToI9hELwCcfWOgAJxDaUHNYeD-gB3vklz2-jP1Ip_IfSJdiHcYwDCrWGg3SODJABzuRucliBOjASVOURFJ8XsFxyWmn1Rv3JBPFqayDBKzweCyw6nnD6lHik-ONf3tasrTs3-Ch3wlgYO1SqnIZi2HsWOfR2-iB4aEC6wLdr82JFNfL3oTyWFk9lx0IbRcKX0vda28RHuh23MAtog95UGtuhzKb6OdzstVi2TbLtLQ4CECsP2eobzR9ZAPv5zSAck7Ica1OGbEOTD9PRbsuSHIag8FGCTecPx0lazmyNHt7t5hgiRM21ge341jibQSPkuyP3oxxrax_xNrhoXV3ffaRgsYTIxrimg3uj3X14DtxZYkghn6iDWBJWyMkvOdqc785zibBt3uj4Neco80XnPEgN9Wh3LruSlvGq2KemWzIT3hMrC87VsI21jXbd_0Ma1QlwrUvE3FrZ9Ya3U3xWc73toUJjauCyB3g1JABo1Qg5-FzKf94t_a73E2RCv_2Q8grbwH1tmqpU_GNZQus48SW0sF6fRuc7TtaQXEkKLSgjm4UdFpYlZSbX2wvypMRO9l70DOeAxiOsbF9kzhumHlBGitTNuV09t0cQG5Yo1rOoP81wnsEElg-E4O5IdxRdCfC_HvqhRvVRHwsdjLT8rfkCH3jGTSXlDGDXrrptcpChzTMpJURX7BP8kEPOXbngbbI4sJ9fRc8aq4N0UAd8-wRuTyCPhOXdQpbUEN3yo3AhBTP2Q5CL0pzJwALe94XzbP0auaLb9MKo7bSPs_jYKUSU6BROSxWvxQRhU-gLTVBlT_UBFaRg8BX9iQkK2apT8F6WNfgSrNxg3dioeJPho_q6yx0377U-71wOVDPxyHhsjTvuGJuMzcO3PFe_JDln30wJdRjvVB6MEi3L9k3zjetSJ1_kNGEu9q0ImXZy88kZRlocqXCkN0yiRQzCZWnG08bez6lho3uoOFfisPwK_xzok2nc-H98j4g8K12m2Xc6wzv4S8nE-B8EaEcZGBi1H-1TWJ8kxiV0ikLX9I2yTzTRmFnkS-td5ysExLbfNVBBujcDNUtiURU_DsjaLO_3dwLH_oU9hZaKyuZZqiI3FrBN5tZ1OWIQegM64k5UgQlo2GPgBBb06rU6mqDXCHtHbuOBkH3bqb225D26UDn3ssvyYpZPDVjNzUw-PpL3NUHWr_dlNT8TWZOlPUs0lkxTukJ5h1kBaHnH4faUISwKSN5FKR_JUiQt-wybsx1nv96C0uP8Se0LGojIegZi_fJD0QaXurgtyT0Q1RFslaKZi5xeypeadoff6wTFWp-vvBVJz-1YgpRCzMA5dyg1JdzSwp_SQzAactAWHq_KjhFGXpmLPZWx0loM7wdBGUxNlx-BXDTp5a5m8ZLdVDxT7jPL8I1FNjEwCBhUMuoYf_vVunGxZ1iv730Pl14AGqcTK64Cx_yKCNQ8-BcOa27J7kbq5Xp4OtGccy9enBivkRHa9hnZk-SLchkxul0TlAxlgPS-vNOpGpKxlRzhYLnv4tAFSdvPaMzLlMXR2mX04mB0VQg1wipZXwWB1I94beIJXve1J3_v4cm-sBguyA6bOL66lsuk-_BKbWD0ZVde6DWi2pn5g5el4SrvGgiPItUi1uypAnCTkkrIx83jsUHgKqMKqzwsl-JMsbX_jVuRZUNMDKes1LmpmsOUnas3RQ0K2gSDLl85cPmgEmXrCYEjJM6NoUX96CDQGqsjHdRvZ-N9WatIhpOXMCoF-GPjcZEUZfaolrHMz9wEKCUOpMTXjB_TzprprFijV6ibx-BeuRUn1J-prIfgs36REZ4T551EJy94ciDqajTR-LCfS3MgnPgUV3LLqD6RxPZr7wuRQBo-yLnpPG1ZNRrDbAsyfwPYR1yislDcUcWp3xF2uQzRVvg28ez4rJo1E2C7JMpMUPwAZeMSPlUiJtv6wenL3owvrnupdpG0lNbUTASKD3yUx4TiH69G1irVO6YyGk7kaxCmmE9Lzd6JzjNyCr2zuHqXWgefp_4rbOm37lcWEtVNmlGhbzOzNMR5DFrHbJ3K59744x912zGnm8UXAu5VtUdO-jZx8pe3jrUmTdc3wafmdqN__MXZjAqLjSJdISNrsgRu5aggHInqBdihjuNr06OG26QRGZzgQUmNh37rf0F6oeG2Ym_hrWAIC5H_sVgtBi2xXkOOvNvpdQWfGsX6YQ97m6POtruY_lI1N81wthuFc5olv-RrtbHzWJ3TN3A2V-qk01a_o8Pyrisg9EAxbq8JS5LSsK7ca4jN_ROd0yvnkZ33J6Xj8padWPLR2FTQnJTCPZaIKKMoI5oEp4P_M42FeDgV7Y8MLEUBA_EOpki3tDk5mbyeZAd6yD638yg-CCGaew0rIz649anOOAKVLfOkkzHUC1lBeTY0vgt8mjeKIJdAJaoh_qDKdrkc977xjde-yJ5hEzCtxRk8HUnSSDvxTWEqGFJF1xq7kAgfyXdS8v0m4Pd9qd7r3BYqbiUIjSG-HIReHlkZIj0yW7Q2FGbDjCl2LlNR_rSixgr0uTniMcoX0VD3lQcfygNslfivOzQCHCPbpX_W7tiOR4FoJa5MxWGBOECSPFApCvkOwI1Kqdj5mIqHMJWhH--43qAue57Lj8rcozSt64AiMafatDzVDlSLiJkCDvr3KapF19QhDBri6gN6pMASOY3PjzarqUQ1mOSX7A5lWh2yXjdbszXMP4fMLAoo2ZPVAeva5gu3cowIfxwPNfV27mCzAOujwaHQWtkrPjqoyf7XcZ4Z7aNrpiKmnhYzlDaqXolVgSA-3EFrXGU5eA8bg8XWQedoDMHwpwPahwmKFEEXg32G8yPvO904PSlvq9f8W9PvTbQwVFPxlTMmwSn-2uKaWH-9ziu5myCX81H3lxt5wUfuLDg4GF6bFrAb1bPzHGKLmeSzW9ZltgSVOLURIFm1FUTG8AmH-hRRq4iap6_hirmGd9Q98eq1fyn_nFij7BIm4wcZ7evyfXAWxHq-tGgre0lBm50Wdr7wfob_7to3QypybML-gb_jQgVivWbFG3bTM7oAiTJVX-1N8GvQ8_9kDaM52lTZ15Ihm6IQsNJJuuum09Mb5vaMFUQ7shGeE3rdd7ekfNkL50DtrZnBIATDDqpWL17WTOXtvPyffiP_E46Ebo7lQ_-OGOb8q5iZKylc3b22hdY4VeyRLu5KXoAxue2ZvTNFvhj-4TJKdBHn0TyIxYB2HtKV7f41n5uyYKl-FdBV1F5x_pXo2ig2iQcsV2xSIlN7Rw0yrSz6TftKY6SkQzeB8suRvH_37dm7UHO-7r_ltH5cXtZfCLoymKbXBpiis4wIH0g25xz2bn7pxu-2rrpe3ZO8-Pi1KLzZJkuHoFvqBxwKilaqLhnTxooMtjbhILTEJ4kgJYq8isTjOYJbT8XU5ZUsuB_leyx-o8xN8srB6F3JtvNsnNEzI4u9LxswZYeMdgLyC4xdQUrrmn_N00-YJKN-zCTE7z1rZK9i3Yw5DZeUpOLJ2WBkdeE-E8lKpXivXzrhF9R_M-MxcD2aT3r7_5-CuvbE1bUhNZIK4nY61mcFnQwQ3rDsUX_Z8-lAogmTKYZXDToqJd9CB6ZQ1Aq1fnuX1DkauW3vmVKVX38DHZ0fSO4SxaTRVDBT06vmU9aTGi2p7SFRv36cDqcj9qbNdkCelSRkmpa701t8-1w7Kiyuz4NzWPeLp0YFazhzFQ-vgsn98HuBw_1Y-ev7YD8B1hlqKktzS__m_Ug9uPsg3WZDZpbMoDMimreQRqeSZgJZ-H4xxjXreqQTLt2MBeZE3Krg7UbHRXgUmS37sXTQDlgGdQHNJ1aV1nM0iXIOGpzKGSzr3GKhN9BnS1OazprOHW_X2D6mPNflg-zF6L_QPBR1EGUGMw9fXLBlrlkD-bWULp3zNJ9YIHs6W0VM5aq2howd3hotbtaSde7Q1TghrK2wVPoZjKUMTg6VT-OePpGvo6JRXnUktv47UpQ_v7kEQfFBv3q1sY4Zt8KVFILGx7Bhej2meLv3IlSjL3H5Ud8cPiA0Sr08cBPnY-py-jFIrg82SNutnctj6TicIJWtxXOjvu0f1vjuOfcZpGoSnnbbphbTibQGVoxnw-EaWGdlDo1TEYqJ5A0ALLomJvWFc8OaZOQlWnldTEXNYITuSPlh4Um3QXitVEH8AYK_g1gxWPhYbCEUq1vt6sxQv3RAUS8-b3WiD1qt1N-f90j_SSEk03EMJS6Opw-zh3PjWLt2ME411kJvWyC93lnR8OIQCHGxIvDfhyGAHuWicYtbF1RYPqRWHhMnn79DXBnHaziCbqKBQJlkbTQRbzAtoZVCjI75vDCJVBlq96s-ggdboNWEbN6YsBEHd6Dok6Irk3xE_QKzu8FwL69R71XU5r8fKAlmfIsB_DUMI0U64TqoLqT1soDuF-JKGpbgS_MWMBVyfYqjqHUxsDF_RTTpJztKIEFUueVbdlovs-QD6xaWYQgDmDmDZq4ylP_KLAlfR-HAvWn5bAtoxTK7o2ekCFPWGS6ZwH41gckX8Mnojz2evFOufOe5imKnrdD_zfEWdP4gzGm9qbggLkKZNAZOlTV674yrOinRbUQvHA9WDVysKHruYZxqAfWG1QX4b26sHhkd7RVuCZ50ACEg5FMQCK615RDXbFm1wZzxLZY8EgKIbPBfM2mN5YglwpMjbxI1VjlIrx57vjjSB5ZS2lRk9OLT2N_n_AWOhuUKDs0YKZ92UjPIQth09bKcxFVV-OqhEXORNfqY6JjkpKiKktVoxFRKd9Rwb_v-vbO9qnBpnQ_jDYXGU8nqYqjRyVwBr73XKU8zMPyfbpD45mPB7vHxS3orG5Ug_vMLwBOkLgoldrM4OxapWgcQjPz4IVQB1rKd3tFahD7Et4YqcCwR3flDJcjTTFEuljkNFZV3CJTW-XVdK22jKEKV0bBifq5rLLZ8JpH8yA9hYupNW36KeB_rS73Y8LV_9lE2lvqBqFkOQ04GtVYxm4LuirkFAlQkZQqfkSaXZfYii9nJeOwl2Cp3JfsMvjBlGYasthFeNQBlGVGH-LKx4UzVvauAcKqilJroXSG_NpknHWgV_iDzCNzs-4gvngOfIGhlyKABC5g2YEcKTaL3e3IqfZ_-iw2wVClDoNXIiYBEQyOJmLTavrACdPy4w8Q9kHuNmIZWh2RIBfE6Z89_-fUFN_TwL9pT3uzdICy4lKQ5plK6GC9NLe1eZxnnulz0dwFX4fksWOZ3lydcHol35pFbw7BW0lCFa-M0Pe7ht4egJQkXotv2fGgmUC3wuveeNOpnfIzIt-_CjJFFDGwVNClKtFdJ78UWjdPzoQmn6yrDSkoz2GdCbUzscK5mv1bNDWnfu7ZThdep7blSu_iXKcKcqdsnh-d8ZNmdAg4P69FLmZ2KnPTzGvh_O8nE5UMbzfSuAgdp4p0mZN-umuMkC8NDqe8atYPP-TcTL1-uQuXx0pn286jUG0tU7lff39eNPiB1hkAZgSB1l-NEM9TY3U1EghHf1xzOST7TwOMOdtSNCXnorJ76ZQXn7wXM7528VDz6qHI8qEEZAHjAbYuUCSCXHGBOvf4i3VaXrbnwKuqdqvECR5D1Nmb7PlOe3QsCltVJ-pOehIVQw-orQSeNd2LIxY76zuer45jz1WRXfp68ynNcmiF0T9RgPuHQIdVEZBeId-hJFPwjgHaSRzxID5-f4hivVKd_OjnR2xS2dovtnpE4p5HHnvHRgdxWZrZfsMOse8-ptCJEKdRxBRw2OgCa615lA2JREhDlp6IDcqcs8WYUqiE9tVkIAS4Hlpqe3_DtooI9YCfhpqFKxDHrOpn3qeOHpqkIwU")}${RADIAL_CONFIG_VERSION}${__xT("ELyrCA8Yywx6gPJkhpBdHqcOD8_h726H9oXppAhv4UWswO_ldSLtxqFzlW_awsrK-SkmhVjFDGhtyCvpGHUzEjOL9IxnX2rRy4wGlJDOmBkWA4NJy2SlXKIOkcV2AgdzAuXYLCGi7b63WAj_UD88-qz34Mq0QO0d4I2cylvXRAg9o6-4sjK9Sabt-bG-mwmdzyy4fBJ9vrxENISCIrbD294lv5gEEWqDWpk7hZqphvZeNZd_9nfz0HKq5Osvdr0iDttCdmzA-QCWmkfzNBJbwcC85PvB_i0u1v1d2WElVQBkE9WPJzUYnWfpnj492llRtNaLOZoPn_nfpAhFVtNuy9chB6dcu2z7P5pyXMUUpOjtAd0wUlSOWnAaWfc3TLDFhGbNiwTEsjhJm3nIGIa9w14zlKv_Bce8DDVA68BXED5Ybe81JSrdHSkJjbRINsR1RTBqkfHD0Q4WcIvxFSfPZvMakXPyGl64P8xZ9uf0c4wD4lAqByL9k37fP_TFVXuxkCxQ2_YAOcPD6OTAkKMtkPDD3CFDIK5SR3lJouJh-v8cJVm2t6Xa8zr7qzh8ZEd8Bc95b_TqAK-HqkKuvykNciHeWZ4PspgzY0N4fTQ7toOvXZ1mSeKxzMFo4xwfQnnTrWo1_GbsbqTbqUUCqE8O-S--tBx4MPy-8W_R2-dkbCharx0VfP6fIqR3NqswR2VMkWE_E3shoUgmD0EzKLVlLsY4XecV3SXaMw8IVAZ2Jdtq1El9238A02l2ix_sxNbmSn0-ulkBdUIKbzBqgtSop-GlMh-nY-fiAbAAPipyHbtq-zn-MEeQjUM3IQ-3L0CxxxNNBnRouItZkOh4HWxHkDz8OjozS8hbitw5rJdVyhE7PM4BazUqsqNosjHvJSG-iCgTNiNgEWTalcZ1-tnsnAl5V1NbgAZKZyiPR0cBfCX4Kch5Xl3P_6x-7NvS9tj8ONQIpygum5lj2_iiH10wNqUgbSZ18UtlBKYWfpYFYhNo-AIR82pjhKVJunRZ-XSBUX0D4Gwyyzx-3t5ZJoy3E7KW_vP-YcQPmgeOQRVtLdaOzUckhbND9aIs1RT6B6G3KiVrg4SAw1V9p23Pidvpz963UJxZe3GhYeowV3h2xnBR4QGPdIXsikuGye1SSW65EZwI7eq24Ns45UfeDDqe_n1vldIiTAFfbjUxH8ABLSwRH6UYe5GKzzIS_vxoeIx4RVoWcuTmb96nJjxNnn-JxxjtqjG7PgaZpvJ74DroS8U-YijMsgw7MLIJDUPwa-pPgmXAWME6QJaxOFU6XnPzQZYFM3QjVW9M1p7FwRToHoYU-yxLY6TA7Mch_cglXdWtNsSlCf6mis74t3kikee9kHgZQ6ZftJFemZ7aTB42ZuvTstk234mRzdea6QUCewFyPRurh3Vr_xTzIdROKWjEGrUvg6bFIFk2ug0bv2SZNnSzefTDBpED0TvbuhbwZXvNzAFBu1acw2zITLKipzRuZ401o7rnOrd8iR2ZIgqHdOQ05Pq500cVajyL8qZAkI0vTZ2J2hn89NEpepHtj6dZsHYVqOJ9JWKC8LPNgwZ-")}${RADIAL_CONFIG_VERSION}${__xT("Yl-onA-S3iCz-WD66GWj0oGwpX7dSsl13SFxVHtITrFjuKSa2xuxOtBH18DCAtO7HKxFF64Qi0cGxqbnIziTQ1GsNCXljaMSIEhYYK63EFVN1wEq5zLvT7NgBMWB3Z1z86Q6Xy--OIEjuQsQxTX6Bv9N7MZ-rKYXFXuOynJASiT5QFAE-DrvXGqdEtA3--98bb08ziq-dFDk59dgu6Q7EaMWXYoxbn3SkXfk_LwD1lykqdQNmVdISnlQNw0wGjhk08JmsHMkYPAl0db4blqg-skDyhVHo1sQ5xtl5mQaHL6l4bGiPeZKkqD_2Usxtxq7_n8Njq0RKl3u2SVQzyYRzqEjQQBMg-fdHDm9ljtPNR533ylW_j4HuxwuPu3U7GvlK95MOcpwa-ZVxKMwWW6LRIegpPiotBgoKQPm4NIjUHrJHOig0YHMA6sXpg47DeL55YFmBrB6m1n3HTMYmS54zUZEq-z4rDyvbOmyXT4TO1lz2xa6EDcR5Vf8Btwzs98tN9Z4LsY6s68M5DLfVl9eBhMnLCi7OBzH40-E2xMNFTWf4KiOG9oyaGvRyXaijnTUBw7nMZ2G")}`;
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
        const { activate: showRadialPage, pickIcon } = dependencies.mountRadialSettings(dialog.querySelector('#stcj-radial-settings-mount'));
        dialog.addEventListener('close', () => {
            if (dialog.open || dialog.dataset.picking)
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
            if (id === 'buttons')
                dependencies.showButtonLibrary(dialog.querySelector('#stcj-page-buttons'), showRadialPage);
            if (id === 'toolbar') {
                editor ??= buildToolbarPage(toolbar, pickIcon);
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
    function buildToolbarPage(page, pickIcon) {
        page.innerHTML = `${__xT("CbnbglVYdGVI08dHnxVmsXp5eiwIz4CwG_EDSQxMt8811mDvahQ2u9YbvFqt-l_Gm3xCTsI4hHconUTKqU-f2H5MC2iVbYDI8u9QmUKGraW2LKaHbA6DfRM2TGKn0EAKQsZaeaP4HGTliE0rHpRGHMMu8dtjnIUnbY6OrSO2ZOL1s_AFKXZNGNmCptvVTjrHjI4U16qHWHfuVpW8El9qnhwv74NyPE5e-7J7PvLr6mOI9-f3rK0FapX7FsWlUBIMqk30hHtrO4r_i4ryQYKQ6KVQvmU27smt6CmlNHBAmDUjb-bqFypPiWTMnLKkONysuCrampem-6uCleYMlId2YIO4dW96TnuVB2zo9DxwyPAVeOAamNiMFEYZf4tIssP2cQy7bvOGttbgcAHCI35l3ePa0q-j6r17dELW6BB-_DzaFquhhY88rWOamw_OcxKYAAvkuF6F4286T8N31in_Y6rd4tCbHZShi0EcR4JilCGApNCCo51IFvavUeomFSOM3TVpjsqIuFhUxfr7k6WkC57uCzba8tYS0fTGroHE5Ei7vtYlDMO4mEfY_jPo-ExgwPZd2-ehslcjfTUpenVYPqb6KowjLUnHjJ4R_nTYCG9M8rcD4MioLj6FCd0x1Y1kwwgQiPP2LU3GuL11lgKFhTiKK5EUVRVCLs5cxNShUO6aEFO6vxB5Rqvh7KrTLlaz9-ggw7FyzA-CwuFKNtDAeXo_mj_7pxlafE3NmIIbgNGhLEVJ8fb9EpD08T0udu5cS1xMU5QQo7ZFCN3r15H8CSpHI-If3cjfNpW3W41GiZgifxdZdgD2UxIera90ZtY3pMWDXh99P6tI2mj4jkNQRC8xKlcrjNojDUo-hFUX5znxVHS8p9P-qnoGeko0Hn4O0d83qqTpcL9kDeD33HoM4_kDZSKjCray25gKBMFJeI5CgG4s5BzPRz-KqgVFY2e4xZFK_TT-wrStteb58X-dzL5ZgaXMXN6rbedTKZ5oXcPTNI38QesHmTYCwp1wIoKMRpF3wc5DvrBJIHRin-fsjct5o6r7Q1p0V-ZsrWknKmbHkl5gCTWV-KRI48m1AqXorJ67Dx1QpmJdU0qxQ1FllWIvf5XrH2wXfDpsEcDQdXJE64bWkI_RUWz5DtK4ORRfp7Vuqi_bXdW1aaqBfsy3QDIavVMxFQdGWU_esmafCfKTCcvKMJ5cVDyz_fxSYg8YKdsumA08nKDRkw5K6ktRATJg7nb30tUfiz4ebXQwEAU776UTt58CNdoBYDfwnhfnE9JHMBsBbkE1FvTH3pocZOxORnNkmNi1BC3U84Ke6eESEbDVGdsCRYzJp-tjVaoeyRyWqLiRQ0RPpwWOAEMyLwhkjUJAE31EGTm0uFuorRhQ2c7enP_6m3YlkXnHAoS06clbR6dzSh6q59T7snhMDAbAI-d20W_ZQg6oKIl3-4TvnGkyq-90JkoKoF_KAyPQuuLi_lRFSxPQ0G1A28KoMO-YAqOfTbHQC5AggpHMGDltS_VNd2iawewyFoNWkVjOcZQnSNtHJ4C71yDtjkGn3eCprRn6gU99e4mlG0Te-OSBynHMzOo6c2AlXN6u07htduEFcjGtUYlJwCHlIHASzcXcCBYyXdCQn_7_aarS5g1Ywj8-LlPMqZveI5EHZxX44ENyykTCC4cnQ9nzk1eo48x9A2YEGrCzxGf7V9qMkO_SocUEHFr00I7cVh6oldYma2KRlnbJ7dtsRb2BF2QdWScz0qULqcZVLF1vHdfKLaSCBT3g_UNjt80TO4i31C-UEDjtcAEIiTJQ06P--VnWj8EmDIvTzGyMeLeKac3M6LBJhAE9CB7W9xp95uVMyes9EfeYSmJeSMlZqFwJmL6lbX2H4Z0BC4rm5vRqeuWzKYQEsFHXHBi8pitKI0wvdpdJPQ4R6sffFkO4LKwTPnlOBVARPTF7NwWRC6fpT5DZd49YHNUhuy-F0lu_ufuOHKT3wNF0XG4W0-5l8TV1AFNz9uMufZ4H8uTN1hbeRMLJZqpYNSH6rVDn6oIuHAWdrUFYFFR7-cSSjM-h-t4RiNWfniZfmzsU70tmeftM4JIs7Uln7m7ByY9V-8EG0QIX15a3VBCtQdoEEJ5pZOkqbAlzMbQoAbxjZYYuI44mbAGesWEggwGKkeYx5e7NvqtLyAfdfu_owh_XLV2x-ip0TgbjXS-jb4Hc3GuY2avIkwPVhVvFj-rvLYU-lL7jHYpRwfRFDQGat7y_Jr1HrLchxMdnDwySbw7fdTzKRze-Lled-sfcFR2cYNrD4PUbh7OF4E1IlYgAhJka35w1kfQWdj2Vq1P1qzIG767kDxEmniIggb39hDBSDTfLbTv1wp5ZeU_g8VYM15zrFVhR7RSaxvBUkPfQZESOgHL2XaWvfpmi6K7FsSGPBw7j0wl9WA6L-dduS3r9ixwAU7AGFjYriXDoPlRHrA6eLJC8UkisiegG15XRunyk9BH6-qDuPPyCRDsdK2xUJQ65oJ3tFUPcG_cdPKrrAvcRRsseLqprC7NBZ8vkwx2jr2NlMinKA4FTFh3IhPNG3FF5_xwRJZYyN15FwFMlDtjXY5t8yatA5O7q70C6Rh1rAJX224vPURWr9mG_t6OvQqGou3xlRp8I_uK2OHMjVXHaZuz6-VYgesAGIv64u_jk0C8oSMhiHQrb1AAT8TWcXP_MhS-S0FxMG-aSqeY25Hh_J8dd1ersIHzXmhfPmJHOeAzbjrMjpf87RmKI-OHOvyEGVKuAAgVHdo_PGToCXo1ZP9ciE2UiiHcek7oY0fOgZHBCim9f20BwOYWuoC1FF1M2KBWY-3K5o-lKN6UJzvypCN6vETSKRoFw75WijQHGIJ43fENV94S0E-BTbjG6EooeJ2UmmzjfakgS3nPN7B7mveLk_M--ecTRDKI1jNlfR2o-i9UXoXXJOoCpbQw6L0g2eh20WVBx9FoCm3GWn1_nm3e4")}${constants.TOOLBAR_ENTRY_PLACEMENTS.map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}${__xT("KYzaNDvTvjQ00vyHYPZe_G-0sRUln9Kxx6rZmBUZCa5pdmmWszheRtwZyPzhOG1GwhuGIfdG4w8L2GWTIEtNkgWetrv1M4dDEYcPF8FpHPrhn1ucKfgfe_BiPUw8so2-iptClJgmabF-4Sh0zRjEhdkcS2QdC0JDwI1D3cSaBj7wG7EO-77_yy_BS0CHZsK6bKgS1ijrlrVozC037Ynp94gKJ61DSplrvdgGhJ-fhY8M2F4FrfL8R7Es5r-ftLhWLZEKqUsPt5F2gZ1Fa2chSiOddrCAVAZfr4AKOF3CbAX_Fs5lHR1E2rcDQKuotNDnDIxcfqVPH89Zm-jPAhGqrB5D0xTGNSiHLPqdNRpMoZu_qj4ghu0dL5T78JTtGPlQDoukoxJqmR04C9uiTp9shoZSgN_uhpt0Wzm_mRiQMFkui6cU4amBnJniR6yKuVzw-HJ3IPnDVFEA6TNs9EXbqytROwDfXA2THWYooQBZL3dJrjYBVDAnJhXRTHIdLK4eR9wxYrEv4HGtXyxzKMTkwwVYoXMmVt1C_6VKvRWuNEOOhOubc5HuI6hIlsj0Huy-GeplFCDgGznouJjDtC9fmY4yAii3EZbOeOPNrIxUoVckXcPeMan3xl6vFzajZhMGF5EoGUcsb0J9V2Ua3h5GiVP_fLH9Z6MeXYD3CcU28wH4pQ3dInV5ynjOyfpeCu6kLynUir54Gs6yXAXmFr-lu1mxYiuwWcB8aVzLhTIvRFbcfGxmL_6nJEcjQyJC-feOKTRkOpcLlNXNSjivLCVcISj_XyByTHLX9YqFYxL6tUbthFg5liHN4NXLo9OdRa")}${dependencies.formatRootScalePercent()}</span>
        </div>
        <input id="stcj-size-slider" class="text_pole" type="range" min="${constants.MIN_SCALE * 100}" max="${constants.MAX_SCALE * 100}" step="${constants.SCALE_STEP * 100}" value="${dependencies.getRootScalePercent()}${__xT("-WlP5Eg3baBKKrukh55blNXWfp3XO28pnn6Ey-Tesa2GmRI9eqisiURjUXmxEo43pw5JUnwcOfy6pOmMyMjPJ3f5oVR3jPxm9UwZ0lrXAej5oAYAz7WHY9_PGA-Zafq-faX327FRry8bKSznpBUpNVldmBoReZVKLbY_RHqFmn5vpyYHuLPFS5zuQTcd6tk5MhDFcuWffL7PmH0WLp-EA3HaN17q9Tk4Ckzp0hdLpgTIrmgbHGLyrWhYpKfuexPA1V4HN9bdmCdH6Pkkr0kh-eC3ykUZhFL725oQyToORmeOC9J9_3fi5l8VvRpMZ3ZviI66W0tsI9P_VCEOjh5zw4Q813URTXD8H0Ch-NprNRZDleeKqwchaid3AXRQ4lruvSe4j-bzeeMqLRy1KAgXgR6jNDrgW3Fx85yWsEdlxoGhh9bF3Cv5PCP32zzOyqi_ZA-dLEX6eSHKPI7pL0acbvrLvTHXivnrArvxQaX2Tab89Sm2jtRPhtXucf7gTKbu_3pFP53bDMtssN5XR8yUUKp9nqj9NQfLWaGOyh3aikrNArnsxY4gxJdmW_k-ot36ODdQXoPW_7ksTuTsNwGPJgh4xq6EnIFU1BO4LfxqEhybXRAIAOryeVhcPFTismGqR_BgWBXRzV2rkP8XORY_E5sLIr3-oDBS5HU__0oONz7fQcdQHtON7RYLcLSRFpYQlEeGU1l-vISf0-f51LGWSXkiFfI85gOVWpAxK-r3kShJ2A0c2JSnlW2x0iLrG6lWEZtM9lB-NEs8N6HZebqClGDqqCMb7Mmev8Uu8nes1fgL5j31hORQ076bKt011lM0qppzxSiFQSqKBle1yrBuag6fQJgN81LPWvJNGWnVsUxj7C9f_Fz_xO3j0ZUUHtT98_-jBv9PyK6xnTnD7dTRCuVXBuLymibBKAdIY_Lvu1AOvKvlw7uCv8G9UYsrh_wPiXN5lEVWrzY4bIGOU1iuJtOD0-ins7WSzoIe8KOjAg0LLVcwQ379nIRBviNcNC-R6UeOFvHObPGDkk9_Xdj5kZWZRl7fn6aD9MstwX-lhxTorHjAsz4z5XeFxlrUg1oo0fRu9ljEls3SPsMQX4Jdv_eCrqSQKMJVleWjpLhooUwuh0LI0wtAbanKqW_xiRvsEg9MRCjGuv7Vd1ciEI9SJUM9d6tWiggzFWDoqFHwa3MdJJN-gGeyOMe_4YXFfjhLzwaOfuhZwoPD8yzrJhN7DpKEtuH6fjs9PV6rm6tP12QtW_xRMFTQ1gLVFcTDuMN9o325prsHKJOTpqHmS_s0OgnJa3p1XOTc7hGvGUWWS8WLekyTI4x4pye1eCvNUZCgiZW526W2h6L8ZYIZh75QcANi9m9zaoWkH0o19lhkWRR3w9UrErnGWcuTzjHP-Kxvsixu6Rz2wcjqsyrEvfqaLxqJ2zuryKzLfHSu_xn-_d5flQafBrFp-S2CBwjR_qNZtX45a8-bhmHbNafQExtwQtFq7bRf5c4CZuOGCAw94BhCvnkmVH1QCNBhHVYUNnx1WZxmihw0no7_-aEkMZ-7yDNT6Oyh2lDJZTHV4zxpA-ybPhTNrRAnfjNowpYTh4S9wn4J7JJYvqDs36IOdbgAJZXt7oJ16Ci68eAMf48n9Jij5wLiWByoDLnIau4Ri4toojAyyRiIG6Gdi_e6lxwWmXAOeWw38I1XeEI3tm-IApV9n0qokdureuDI504BOyuk2czy0PQwvsOuSSXNr3ECcoRG1mxTLYEPXlL9J94J")}${dependencies.getRangeContext()}${__xT("8E0PrZZalvug2GEKhd6g6MbtOqmCjwgZX6OP_51fIJo1k_Z64wEFqTXCf2V9_5Zmexz08PSl7gWBrltJ")}${constants.DEFAULT_RANGE_CONTEXT}${__xT("snxQAvbt0xDYpyUgGF_ebMdt6SY42E6XcDw8Ne5Pm_jIYb7jFMrEO_vJOHCJsEPEWs-PGiScma_ahRr3QPG4anxIrPCL-hOtYzYuLw0tPlSxyYlypodb0MotaAhnrIveAd1AUfW1kcU6A5QwfkyTwFdKS-Rjj8SaxRooNvdijsJ0ncIglCLC4Ex_64SaI6Vd8idM_0_ZD504GMF359o98Tp3KpKxLIBTi1VhjI5MKsaDfeAGsWUD_Pxut4ji7N83Q1AENkfer9U3KlAyIRo8zeenFwaPqbDzA58Pj2cOq-Zb1H8JsompY3VISlv2MYfnf12uML2LDWiH0p1NEoFtxmWuRfMCEU86Qs32zTkVlusiTWpoezadH2VeaY1kamKS__nVdfn0FTOlMFTgOUUu7b9vS4jNRQmnpS0XkZy6pJvjojni-bNLgePDdpXc3_SaMPJHZfNWkCqzWuE_rbNNSz26QCyUL9wCKUEexOmHHlU0WmhyBzREYZkfQ9iYcZsqczdIziFenJlw8OCwo_nkFsfrbBid62rd3FdGi_VNAdSL5U2UHlA9q9ZXYNB762Rq50k7LkhrnJ2EVLqY3NengtcxfiQZ32KQCH4_UVK9w9GZH2GpY1_kN4mCfF-pxXp3Ch4Ey4M6Lku1vI7JZ7JajTrtMFjxBoVHsBI6a_djrxOeKv02yXXH-IWqfL7HmUMjVSgd2UcebrrLdwvzvDq2KOgtnL4Gzj7sXrArFhARzT3YSMe1WVoHklMvqUjZMtgcw-hFqB6GZEykOBSZ")}${dependencies.getRangeStep()}${__xT("KjRZCokE2HDbyUk_0QxKTtMS-YbteII0JjoqtcL6CvmDUdYRv2FK0RY-K_tf2YVohTfNprl_DxyH2l8jtd8nDXl4")}${constants.DEFAULT_RANGE_STEP}${__xT("yXSW_Wygh1Yud3UqPM3TlwBqyxRhnncW4DsrTf09f9qu1hI3dW8iuCKiIR8Qb48p3Za2MvhGtUbB60YW1gj1b9XFv9hIdkC_guXfi6ain5X2z-fTtmE2MpYPeDn39Tn_XmSJFy917sk557-Zvk4w76NLVzYvAhwJj-jH5wTPJb5rkd6vOmaPN5uATXSts55lP1DUDiIqhW7f67lytyMlwsI3huVv9q9KLlgpawCnWqzWDYjRiOwki0nbVzP3s7hrn7KU4dRqtt5wqOzJCyq8xthN12ogK5exlCBIo-y6aFe0Rwmi_oS1PyWA6JA4XCrLw9hpgth31wfTWAbeC9sD404h19sgrFbMDqpFj4HF84pnv1COgyFR8JuwVxP654jraZt6UQ53JlkhfvhsXFYfypTaAaHIx6KMX76PhFFTKk8_mk8aLeIgM6muUWmwXhrH90smC2Qpbm95L6GMqZRp1xqMVxNLmrlGJVc59VT40lNNqWgb410CMbt9ARdQ087KDGRLKkilPAxThJRu7I2ecH0BX7Yx8dsRmUCPUOl_xJYppVzvKvRdcc5ATVoYJeGDWajAHPsgYAok-qNJuh30MaShvu152fDynMpvUOPOl_JGQNfOTOJVC9o2dfsfnMgO2EP4Jhih6OPlIJnBQU5T9EK7hLGfixVPhmFqRqgm2VNa4I0RNBZSBIb4speohDArZfDxaOFxYgoQuewBMiwuZ6LW0TeQKIcN_oBzcC1uzQEMZ2x5IgzTRxPxkZh8_dfzJ9OPSkBgzXmCdjNO3C7wNGTnlzMFaS20lBtnDygIQZ5oWtPQ9a_X0nofCfk0WqQTlsdp786ca_Mqy9YuENL6n0YF4m1aQIg0HyAD_HoA0BHYCEM0TST-iA_GgqcXCWaNUrun39aqlRsVkIhBaluJzyoW4C2bq5OvEXRoHdq69Bhy7IM3-B8kG4S-6gnuJoUIP8Gos4LpaRHUl9wWiazcYsQyPgZ1B6BJZ7X5Cy5aRJJJxWVFql9nCzJaDXHw6uK1O3ZVeunra5PRzliTLVM6lAwK49r_VaJRByUCYP1X-YDAa0RLF5087Hq5o1PtPmIm2ALouSV377cMnwf7QRinY9hkduRsLKaKTixzCAmC04VSHyq5sL1Gr88I11SP7ssyTUlY7PU6xzXjZwbFqvLxLw43vQAGRzL_MmdTTjykWh6YR-Kvn3VpwN1LTlWOge0d8paE6AtnSU09Bk5qnB8eYBCyFyKj0qcyae_zxKCaRR0HIoqjAgPoRO-7zuKY66SgS-XAJNjwwvCcFnWF6z_8Tj3wt0TEFwHj0GEMs305Ub_wuUxusbnWR8YMxTZBUgLN8eOEJBeUX04Fp-GdoC8G-z3KDlccOP9adUksBSTA5yN74usgnESCdMPzOSFxkUWHxPb8F-Q-BpCYgqchIjo6Iz9fNbpqCsUK4JhaLI0kbOufN5wL_E93a4KcwfpxeqLz5oVDpsy0DhRJsNAR4jkm1uW8agw0BysprdWUz3VeV7liaVUMeCrd9UMqBKu4Y0ISUgwtM5JM53giREPyARy2aJf95AqJ_x1oLAJOhnyWPoqVeZ5L8fYDcddtilkfw_PZZp-dOLbiwVjOd2L0F9zF2zKVZ37nehKyK9jsCWNuxPnihUs_d1z4N2-tFcmSsUWe4PgrAe4Y7aPxRzUafrXzZ4tbag5f2UcvAPAH4q1C13hYNZRz4acf-4uatC6ERDikIRZjy9j23NER9jdQ44RqI83-Yq6bkvOtE-JSjU1MB6BT-HIPYH8t2hF0CwJmOcFpxOmLJ69lJ3mozmWMwUuLgpnm9gdZzIYImJf25en1lA6z_-s7LU1_7pLL71vyRpbrZOfZPjN2WseVDV_7QpfikZtElHPynzPPzYSxQygs54bdqw")}`;
        const autoRender = page.querySelector('#stcj-navigation-render');
        autoRender.checked = navigationRenderEnabled(dependencies.getHostContext());
        autoRender.onchange = () => {
            const ctx = dependencies.getHostContext();
            const settings = ctx.extensionSettings[constants.EXT_SETTINGS_KEY] ??= {};
            settings.renderOnNavigation = autoRender.checked;
            ctx.saveSettingsDebounced();
        };
        const discovery = mountButtonDiscovery(page, dependencies.getHostContext, dependencies.getReadingMessage, refreshProviders);
        stopPicking = discovery.stopPicking;
        const providers = new Map();
        const editor = mountToolbarEditor(page.querySelector('.stcj-bar-editor'), {
            pickIcon, removePicked: discovery.remove,
            getButtonLabel: id => providers.get(id) || getButtonLabel(id), isButtonAvailable,
            getBar: index => state.layout.settings.bars[index],
            getToolbarCount: dependencies.getToolbarCount,
            setToolbarCount: dependencies.setToolbarCount,
            getButtonSettings(index) {
                providers.clear();
                const buttons = dependencies.getButtonSettings(index);
                const saved = new Set(buttons.map(b => b.id));
                for (const action of dependencies.listShortcutActions(false)) {
                    const id = action.type + ':' + action.id;
                    if (!isProviderButton(id))
                        continue;
                    providers.set(id, action.type === 'qr' ? action.label : (action.type === 'script' ? __xT("wfcvJU8x9B5cZU") : __xT("E6Rwza8x9B5cZU")) + action.label);
                    if (action.type !== 'qr' && !saved.has(id))
                        buttons.push({ id, enabled: false, order: buttons.length });
                }
                const choices = buttons.filter(b => !b.id.startsWith('external:dom:') || providers.has(b.id));
                for (const { id } of choices) {
                    if (isProviderButton(id) && !providers.has(id))
                        providers.set(id, (id.startsWith('qr:') && resolveQr(id.slice(3))?.label) || __xT("Nob6zb2Sgbq") + id);
                }
                return choices;
            },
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
        const modes = page.querySelectorAll('#stcj-range-mode-toggle button');
        function showMode(mode) {
            modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
        }
        showMode(dependencies.getRangePagingMode());
        modes.forEach(button => button.addEventListener('click', () => {
            const mode = button.dataset.mode;
            if (mode === dependencies.getRangePagingMode())
                return;
            dependencies.saveRangePagingMode(mode);
            showMode(mode);
        }));
        function refreshProviders() {
            dependencies.refreshButtonLayout();
            editor.refresh();
        }
        mountScriptButtons(page, refreshProviders);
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
    function closeSettingsWindow() {
        stopPicking?.();
        closeScriptReview();
        document.getElementById('stcj-settings-window')?.close();
    }
    return { openSettingsWindow, closeSettingsWindow, isButtonAvailable, getButtonLabel, mountSettingsPanel };
}
