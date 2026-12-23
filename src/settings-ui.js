import { T as __xT } from "./textTable.js?v=4.4.1";
import { isPanelId } from "./panel-buttons.js?v=4.4.1";
import { RADIAL_CONFIG_VERSION } from "./radial-config.js?v=4.4.1";
import { mountToolbarEditor } from "./toolbar-editor.js?v=4.4.1";
import * as constants from "./constants.js?v=4.4.1";
import { findCatalogAction } from "./action-catalog.js?v=4.4.1";
export const requiredServices = [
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
        const html = `${__xT("UCQWkG4it4qrEOCcR1haYoOtuItK_jhuKeMvIvyqIlTWl6YpXtE8S8NvLB7qZprDIu_xqVsxKyroq184dqG9JL8q7LkXpd2fzBTsLYeS1igQUbYMSwCqMRvKtgIng9QZ73AMoX6YaaNBGilmVuWbiD9_BsLtN77LeZuW0lPEKvGjE-GxvDyySWOP63UJYwCFsG-5cSEQ0--GVQ2jT8ah6Zv4_WANvB38PFdc1xBWRT-TW8QLLI6IuDLwz3Br2JaYXKt5NSm8XG9bMQiuMaRrzP8SUNn7QmJKo7WNkplpZYwqPBbbT5uvWER4sgVjdXtGpnn5B95iU29v0wvcm1WhJ3s7s3_A2-c4jeyS7NKq_RdktszVoOlaHA2OAwP15nybazzkHMniDOGkQt3tYxLYtwhGB48GMXRmWJ7os5Hv64q7caeL_nWv4kYDFnsVNLGNZirCAvOprr0vxBnTlRRedQa6Rd7Q_C4I5tXpcexPKPf-Qid6chi_c_1EN_l_mZV3kQYdYRlGbIObtMdi-LwwYIoBTVWX7id51AM6SllAZovwr8ubjAIm5o3fBjq_0F5jc2RVUinEiMZU_PSMfGUG1h3FgFBPVoxT3OFduMBANsbxIfHtJOTRYH5lzwJ_xVNaBl_YYQXs9oUZa9drb_PyCvqXBDybtRDDfc6Xa-fn4sOa31SWAj4R3OX5j9ZURqLER_uCbxrvg9smkH8MVM8jshA2wtP_x6jDi1KhaykDgHf1-M3ZJqaLzRGcQ4sTxkfRwK1l_wqHlBfogJkBZKAh3ponUapf6cba6zkcb415Z8ZtHOhGZ5NHe1LbxZp2H-uXcbCLgyIpPZB1h7JbB5JQmOaJMB2hAwGctgS8qYUNG8vCKOfbwzdSsCyC58XPBhdx8gzhmd_XgwHE5Wqwl2BZXzkHtwjrItg5NzBGZfsugX5oxKkLsKgX79_EteVOeGOiF0puQzOarvi-heeCnZOFNsDwKSVnrV1Yyt3Pm0_zv_nwPmwEeJBkZ6znod8nNyx_rAfPWCwFFtXpRKZpG7XSIKrKfRB02hk0oLlS0tAIT6dlvqlqPQzHlpmM0WdLBIGNiaOROWt7WnC--A3QzjiifU4PnMYrinsW-06zR1qrsLD5R8nk3G3w5q2uZYlmWhTGbxursFgd7e_lVyqbC5RDeAjWOgh-cPsvPZhwXwWmvFw1GOTRevgKIxL0T7ZbPPJAlw4I-EkF26dgzoePkXmymPuhEciTA9Vl1_zbZjF8tFzlsx2X75lRp6ir5Z9tcUlq0z2MPHXwPbHxAs0-of7BYKbtca28kOrNIba_tDmyPjlRUGtc6z65CGl2i3P1uBU8ThPXYGZDX42mu8Rwj2iVTVmRXB09FhWRw6C6BjVAzFoTEcdgwudTTKrwVrKeMzJelWl8uv8R4u5Q3E6TMxUxksfjFspMFi7-y-gucOt319KwXwps5LtuOUnPypHtyiayU4AAvzwt-kmf6RBnZdTTMXY41mRGnx_GLv4jgB1o0bVC5755eUon0fIgPP_sxx-Y1lzAZ56LrqkriVqlmFxjoSbJClsAIFikS5K0yjFyCRMHhb2doLJ2gq7ijH_n2ff5ybbJ-L8ChfBQiZSrzJwaYOdJPJmnqOE7Rywm5qvilzTvGTI0WI4laKBAcrmNgaYZp_RTdGQI-wzuf70kR_CKnGhVgYqnkmu55mNURQdEz9yk5UITpG9RFa2zLifiZ7TPtH0qaT24faN9oH-DRFYjqvgoOtioJyYJbtEp2YUsH0c9l6jJjPwxv7qzAOTzd3Sc5o6JlBl7NHWMWPQIUKJIEJF3qb3hosDDm63Ol3czVlbSbgacIoy-qDCE_EHmo3esFt9sCgsilkh1Jc7HaFxzRcL1kUwEq7igL7vhJS4lDggZm_v3pKo8Lc7J0eY5Aw52SAAf29prCtWT5ZQEbWu0OHgoxZ2Vh1RvH9BEMWOl-3-d1e_e3FyNb2IubbVqM9DaG1DBZCZ_RNvjVo8QzIJsMTpfptfHTJ_gvjHgJjS8K98I7POpntf6c-tYydxqMFcORm-_med8mX72HtlU198RqQck-zLOJakXFEu72UjbXKQ1tbucdv1-D1e0sQRwakcdkKhXaIfmGG03dgM60nrluv5dQWaILipUCI239UEMRfVcVMN0Fy-ifh4vjKXR-D-6hrB22F4m6nRONM4xuFGltAAfszmi9TQz40p3Xi3X2irkHMS8u6ModjnCFqawmRYXUwrRZ36OxJieahh7nKNMaAWJDjhoMcZokQooUCtDAY7g7A53XZyFmhyKJwAoyp3ynjdWZrEE7ij9rDetaZxpnecvEuIXUo035XNJe_iA58t2yVelYQkRYJR2MbMpNYU1gntCEO05zxtQ-gdHMjz0TcJ_AFdDWTqV5iWCc3iDeH2igNahSxMlFmtFz0fr6d1Xm0pvWr3RcCsfXkmY5nQDo1hwlonFwbuEpcnyVyY5wV6QwyBZJ5gZgV7Gu_d_Wl9tRWLPXIVaFhVNxHri788qI63fanJ7RniARN67vxZSgGm2wP8U60ouceVYH3aHxaQkzmkUESbIP6r8lY_mAT7QAz_rX-7qaYcW2AQk6ZUP99Nyq0HQLrHYA8z_MreRHFulO9gv0sekD_k2ufAGNOagQ2y8uYGxPUSZi216CJ71btQ1TtSGTjli6AytJWZcQE3Z6d4xLZo2E5UTNoykne-dXfZhyJE3PF9RLl-72Da3YTZ-djJW7xjuM9HkxO6ZYsjUgMe8RiZvAtJWkjNY7WsWIJN4WshOCpiHdKqxTWmR98WaO1ua2veWpnTaxenPWRLU7weekPQDMNGiBZxq9GOpnHXCqbKAN4QhAVLqNxH0HD3lh59DjCcD6Wg8gWrTUEssDPy2HEjg1dVrN1s8onkCEwT79jmwfyEb7OUVc4qUIorlDZb13cT_NWlrH4aLb2W80fvVEbS6Bu_E4A3LW3zuwnFOKrUKEzbuxGMg2lFh7W6sH-PfE0itx_FC4t_lqgByW9JRaJP62pQt8PUNKwe1MMNU56Z7P7BnoGR0qX5Z13WhmMwlLFt9DyeF8x9PWD8XkfqNxVmgOI6BugBFAiXGqtRu7vJzVBDxuIiUkX9itD5UX9yfm779M_S6WcaajB3PxjtEDrBkE0j9lxXkw4wxylPBiu5zbCQqbyS8dLCGNG6DuE6dyU-OjOeT03uCkkVRbmy0iVB2owLIChNKSsA79kGe4yCy5qW7g8Km3pqgClsjY4WM8mDj9VG-TSrMJy1qZDhPBMBzJI1zr4G2CJQqtSOZdt2DqbOASy97Wo-A-eGazspXEB5Ks-rmMPNb356mMhpig2qQdyX1ESsgjlsVD0I2CJVWcwEZkiVa6Xz-R07ml6LBqszU6CgSDW3hUIkkQIY5p4fwDkkTS9rn0TfIohzA7PDpgro1S3YG5sMKIYbrH1ydxtRGBtqxmZ9XL9saZItfDfij59sfeeVnrccdv4SdEIpJO-bLCcKLrij7zl3EU_WGyccxSei8Lqht_2Bo4Zk0KNZhZrFytDWIW6-eTR0TE3_y5FSuT18WyKJ6hSSZ5_9EG-9UWxm6thzi4HuldrwEAWmItDmwRgCZJiVgb1bdLYvQ2OEmbIn-ECnl6dj9W5ReMRrirdSy0yclQJaAdl8nAdX0Bl7PPfuvtjYkbyKDOwvoZVev6kIZm1b9hHsEPcTZol3wKhj3ewuXeAsVMkAzx-cIe6gJAlnkxj7RtAS0a7alZjX_HgvVqi49YIXTKwMrBiBpw6tSLgYt9fT-a-rnDcvtUZ-ZRR32OZA3mbnVioxivNuQr7FwzudSTGmZjn_NI71yQc47NvlUxa6iaVWH59ciM4jmX09YTTe_ml8SqML6BhxqPdbtb-CtBRh8OCXqTFETfceODJOXxP6WIyV0m3YiXUukoIcNNE_RpHJfxKO2q98P3mYrVFvBASGGEvfUpmGNPx_30GHDrYQGRAmFJjEF8JxkBZQT17PA1bVI0TnRpbq9c1cCf78kq_viyvGirjIIBt6dRbdCEpSntx8fCI1TBxbKE1MAI1pCHi5tn9bgU_d5_0FipIXbbnJWE0Ws6FyAqYkXUBV7r6vEiiEweLOJ7Ky_uira8tzSMkzAJAlBzWoXfqlMilCFkiQHHTObJic68xNNEdpcIluCLxJ_W8oqr_7u-_3C0PIrRA9sZrIOSmJnPPBJ9irSD2ETIeTfntRyksEP3qGvfjdxKRgg-Cl6vwBv5NQZNejTJHLl-Vf2P9GDtbjHr52uLjnKIjw4PCRtDOjXcaXaOlazCeTAecQBgp8vkPb-6NEObfRmd-MAWfJyuef9vlSDLfLT7su77z4C29CldyH8c13W8yhio5Yz3NMOcgh2Ja4-UWnHkzAJ50sy4yVtOOG1e9dfWTVFnVviWOWzBJoxFqFUcpt0lKczuIBTnIV7OBujonNM7Y9kmtqjjs-lY-pN1p7_2yHX1im0VPGE-edMXI203Zh8v-pWU-E9OHGZDtL3RKP1CJlV3kIAmBrOMZCITKr6rYL0Qx-4ayxzOkc2jWDwLNCeVJRxEeFLrMfZ4AEpCzXlHpLG36M3mx7QeAmt7oubjeLH5pCUaEdzks8MOkYwucux5VdFUKHXdKr36nKy0PCB31kInGIhD-EfK_-TcYxI9GtaUzfk6h4dPNzBhoeXwGkh59gmD9P2KXJvP7iGSTVkqCHuBOfo7O0JkViWJGyXO_hP93IjvUUl-PRUJp3v68NLW6iAGE14kHqNRNglIbUtPYpHtxk68m7VFVxmjwdGzP2GzA0JhgorPc1TXPgb9bOLdxMb_ylaGf0qk-bOgpIz7ZbwbVnhg7PqIVmB7_jYFZiGTHfgvDYxuP3NYFPRueUSy6RuXXpt2Uxk02RbEqrMbIeuxJ5NwBh6XCHj8WWNTNyEcAYT35QJTBgbqXznYcnfWyQdi5DsEhjr1YMiJ9PirYxVIzfB2sZyNeMpmGg7rKyqP1mrys7nccVFIT07uuiATq1vlJ-yjLlF-MaZy7jUHgmIjx7M9eDWEwP1Ohe0jwfdOsQi1ueUYptwkNbMA5uG6dlpFyuzm3NWNNNspNuVVloRZUmmNLdYvulncfTsnxWE_OVqN3uVWN9OLkCVRZiucXPN6Y9lGZ-xFxeuwNk5qWoh8L6JX5OKJJTKxFkuKfPxWq1OqFBDfzwt9PrHLMc8QZEVEKcpcb3vmcCO7fHcCWI-u_Zgf_0h6MfrJN7BIn_6nUyYgnXrCYKx1k9gXNSogh2GcJKaYbamhhB7ggXg21bPF1HHcaI3pt0zPVx2NZAOT428KMkuiWqL4h8UHNfoYFEhYKYepL_sYYdRNOvkUkgLshNBEixMwrKpRDvCkRVZKl4hVAA4itesm_k_IkKRVSKp18aD-YImkJL1-Pe2nAnWz8jabqOFY9_CL4cnkzIn6Uf8MG9I8WPq1EhS-m3mOdw7I8q4SsQW5DKnvJNBvfActsp0yvF7vQb_ReBpRIkn0rr4_XUbxY8luOq1vpAqkdKZq4Qr9dCRjfFuL4WEDKg80RvFvSQaSqM7LoUz-Jo7TgKdmkb5TQuVxPdKVboISs9zvKIhh9veGYxO3AnOwcGz-zEGjNQynt4YemptpLTmceCSeplnM4oG9JxCXPbZ1aNulhpmXMrJGy6b47HzVofAc1SZlNu651hOb05xgCwDujARs_YMXBNlSZkiV1OOuuZ7dmMFq3oD9CVK72UgUZq6OUg1mIhnhatDHexpcWNPPBgnqFv2fku5veWEg_WikZM4ukypgX8qP8clWJIyu-SXH5rBXng2MJ2fgHEM0MicoXKEnar90p3AKWrDK-2WfMG2IgyBTc7FjLq0djfJAafDUSa7J5iLBarjl6mGiexfTfLdO7VSodMIyDKQsU5kjh_CNbTpfscEPX6Ap9RgfhydKiKNQJSGBazwlspA743fUOpxDUEHPW6cxrETu6eh6eLmLSGq0yZK0Ccd5rw2DOpgPzDYxE8rS-aZ6nHlFU73O_RPjsQ585bqsQfciuNWwQztay32Nd09quC_wTTfONiPR7LPNWAhrBIrkcUAOIpiudz0Dz-bhRvcHUG3Anr0VNA9g_4-RQIE_6EbZwUQLhvWJlo8nLBS-_POHUT47iI6BDBGUDzI2T2HRr9zkXKi0sRnDSE9fFZOMclmeusxqTwV6kobSSQJPWsl0lhYrNt1Zunq4PT1Ix7MiXQ2Ye-tzEUm6ZhJVX55oj8lgCMsQDx8kOfN3NEdwvnVWCogWqTpO37JN6PB3i2T8LJ0iBR7cWGM6GJtQwxTUR0xLuQe2bnJq5JlXP2NOPLf0bJYxJgPMaZUxsuLRTanX0EW5vj9u1sJnc7EMNJj0HhdgC1vf7WUb6vMGAAc1c2QNsyVF3G10p31U_P2fBGWcMOaMMer4zwXyQRw9qEnlnOJs9_u1zKFIxAD1l_gD_phFvuXdqbVbTLbbUS5t2k96LcYeY4RW4d_9m84mh2D0nOfI4BhjwQBo0gC4i4-RxSoPKoExCh889jBSp0nce-lUK-awDrNDEetoiW_MNi6DzMWop1AVqwroyamHEyW4O0dWFtGsPsNy6JgR1UNIQ6FpWICRPhri1lHaJlWDg0EXCWLV9hT6UUoJhlDwsrYvGTnTXbOVi-AoZyJ1tYRlnWq2U6KiHBA6fvYhUcKBsPfyTUDZYsega0UBlKQagGN4e14KF818iLA8XiinOCEcU6EHwZUerQgNFQaw91_OWsqOgBR6vqQrv-puw7lS0V57DJFOeqUnfoqygydLd_NL1LAGLke7xATRSXkHOr0gd4H7awt5Sp-PN0vMFFDpY2xH8XUK7fSkV8aTH_NiRu9ihlWj_Ahjar7tb14TdPWNk_bPp_aMEXoDWNIOE6AEh4j0vesEf7hqHc-tdF1Tdzo7QhUgwxvS8Jj7Vv9tb3NlqTHB1A5U2ckfKkPYFXcPeP9-K5L7rctAoibuNJZkCKPxUiI5UpSrhdv5V4SzpugkCK1j816sYjeww6RiywV_Ct1Z9jEO5KsA8tVguqU07s9hS4_xEe9BxgVaQsDFoSLxLpIvckag4TfNw98mD2FkNldFkW88ShU9FXtZxiD_rqCE5JZh8QoHh_GQp3h-ewUHV0XypVko7vzSy5qyOBf_r5nNXQOIcFTvLiNEvzZ3_Qv_MjonKQDLFAyJ1E8h3KULcPdLeeDmsX2Up_dOnywnZ0dUuypVRnqVhIvZx3Q8J8M15i7pah66Y3JiQwVdFIOD0wmU5rG5VUia5Pgjy9JTI2ARUcDi3I_st5B96VEiQnblYnmcS8P_mpv0YqSoj2Bc2MYlMKoAGZlClrnLvYnMTepzQH8jVAJrY_emxIsHghXKpHDoKqDatgWSKnuz1z19osqyR18MlXS7RMHpf6LRZNnbQ7h1NU")}${RADIAL_CONFIG_VERSION}${__xT("ELyrCA8Yywx6gPJkhpBdHqcOD8_h726H9oXppAhv4UWswO_ldSLtxqFzlW_awsrK-SkmhVjFDGhtyCvpGHUzEjOL9IxnX2rRy4wGlJDOmBkWA4NJy2SlXKIOkcV2AgdzAuXYLCGi7b63WAj_UD88-qz34Mq0QO0d4I2cylvXRAg9o6-4sjK9Sabt-bG-mwmdzyy4fBJ9vrxENISCIrbD294lv5gEEWqDWpk7hZqphvZeNZd_9nfz0HKq5Osvdr0iDttCdmzA-QCWmkfzNBJbwcC85PvB_i0u1v1d2WElVQBkE9WPJzUYnWfpnj492llRtNaLOZoPn_nfpAhFVtNuy9chB6dcu2z7P5pyXMUUpOjtAd0wUlSOWnAaWfc3TLDFhGbNiwTEsjhJm3nIGIa9w14zlKv_Bce8DDVA68BXED5Ybe81JSrdHSkJjbRINsR1RTBqkfHD0Q4WcIvxFSfPZvMakXPyGl64P8xZ9uf0c4wD4lAqByL9k37fP_TFVXuxkCxQ2_YAOcPD6OTAkKMtkPDD3CFDIK5SR3lJouJh-v8cJVm2t6Xa8zr7qzh8ZEd8Bc95b_TqAK-HqkKuvykNciHeWZ4PspgzY0N4fTQ7toOvXZ1mSeKxzMFo4xwfQnnTrWo1_GbsbqTbqUUCqE8O-S--tBx4MPy-8W_R2-dkbCharx0VfP6fIqR3NqswR2VMkWE_E3shoUgmD0EzKLVlLsY4XecV3SXaMw8IVAZ2Jdtq1El9238A02l2ix_sxNbmSn0-ulkBdUIKbzBqgtSop-GlMh-nY-fiAbAAPipyHbtq-zn-MEeQjUM3IQ-3L0CxxxNNBnRouItZkOh4HWxHkDz8OjozS8hbitw5rJdVyhE7PM4BazUqsqNosjHvJSG-iCgTNiNgEWTalcZ1-tnsnAl5V1NbgAZKZyiPR0cBfCX4Kch5Xl3P_6x-7NvS9tj8ONQIpygum5lj2_iiH10wNqUgbSZ18UtlBKYWfpYFYhNo-AIR82pjhKVJunRZ-XSBUX0D4Gwyyzx-3t5ZJoy3E7KW_vP-YcQPmgeOQRVtLdaOzUckhbND9aIs1RT6B6G3KiVrg4SAw1V9p23Pidvpz963UJxZe3GhYeowV3h2xnBR4QGPdIXsikuGye1SSW65EZwI7eq24Ns45UfeDDqe_n1vldIiTAFfbjUxH8ABLSwRH6UYe5GKzzIS_vxoeIx4RVoWcuTmb96nJjxNnn-JxxjtqjG7PgaZpvJ74DroS8U-YijMsgw7MLIJDUPwa-pPgmXAWME6QJaxOFU6XnPzQZYFM3QjVW9M1p7FwRToHoYU-yxLY6TA7Mch_cglXdWtNsSlCf6mis74t3kikee9kHgZQ6ZftJFemZ7aTB42ZuvTstk234mRzdea6QUCewFyPRurh3Vr_xTzIdROKWjEGrUvg6bFIFk2ug0bv2SZNnSzefTDBpED0TvbuhbwZXvNzAFBu1acw2zITLKipzRuZ401o7rnOrd8iR2ZIgqHdOQ05Pq500cVajyL8qZAkI0vTZ2J2hn89NEpepHtj6dZsHYVqOJ9JWKC8LPNgwZ-")}${RADIAL_CONFIG_VERSION}${__xT("Yl-onA-S3iCz-WD66GWj0oGwpX7dSsl13SFxVHtITrFjuKSa2xuxOtBH18DCAtO7HKxFF64Qi0cGxqbnIziTQ1GsNCXljaMSIEhYYK63EFVN1wEq5zLvT7NgBMWB3Z1z86Q6Xy--OIEjuQsQxTX6Bv9N7MZ-rKYXFXuOynJASiT5QFAE-DrvXGqdEtA3--98bb08ziq-dFDk59dgu6Q7EaMWXYoxbn3SkXfk_LwD1lykqdQNmVdISnlQNw0wGjhk08JmsHMkYPAl0db4blqg-skDyhVHo1sQ5xtl5mQaHL6l4bGiPeZKkqD_2Usxtxq7_n8Njq0RKl3u2SVQzyYRzqEjQQBMg-fdHDm9ljtPNR533ylW_j4HuxwuPu3U7GvlK95MOcpwa-ZVxKMwWW6LRIegpPiotBgoKQPm4NIjUHrJHOig0YHMA6sXpg47DeL55YFmBrB6m1n3HTMYmS54zUZEq-z4rDyvbOmyXT4TO1lz2xa6EDcR5Vf8Btwzs98tN9Z4LsY6s68M5DLfVl9eBhMnLCi7OBzH40-E2xMNFTWf4KiOG9oyaGvRyXaijnTUBw7nMZ2G")}`;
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
            if (id === 'buttons')
                dependencies.showButtonLibrary(dialog.querySelector('#stcj-page-buttons'), showRadialPage);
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
