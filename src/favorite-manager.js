import { T as __xT } from "./textTable.js?v=4.4.2";
import * as constants from "./constants.js?v=4.4.2";
export const requiredServices = [
    "buildFavoriteCurrentBranchBadgeHtml",
    "buildFavoriteDetailEntries",
    "buildFavoritePreviewModeSwitchHtml",
    "buildFavoritePreviewSrcdoc",
    "buildFavoriteReasoningBlock",
    "buildFavoriteSortModeSwitchHtml",
    "buildFavoriteSwipeBadgeHtml",
    "deleteFavoriteByIdWithConfirm",
    "editFavoriteNoteById",
    "ensureFavoriteResolved",
    "ensureFavoritesPreviewMessageListener",
    "escapeHtml",
    "formatFavoriteSwipeLabel",
    "formatFavoriteTimestamp",
    "formatFloorLabel",
    "getFavoriteItemById",
    "getFavoriteListSummary",
    "getFavoritePreviewFrameId",
    "getFavoritePreviewModeLabel",
    "getFavoriteResolvedSnapshot",
    "getFavoriteResolvedSwipeIndex",
    "getFavoriteStatusDescription",
    "getFavoriteStatusLabel",
    "getHostContext",
    "getIcon",
    "jumpToFavoriteItem",
    "log",
    "normalizeFavoritePreviewMode",
    "normalizeFavoriteSortMode",
    "prepareFavoritePreviewPayload",
    "renderFavoritePreviewMarkupByMode",
    "renderHtmlCodeIframesInElement",
    "resolveFavoriteTarget",
    "saveFavoritesPreviewMode",
    "sortFavoriteItems"
];
export function createFeature({ state, dependencies }) {
    function isFavoritesModalMobileLayout() {
        try {
            if (typeof window.matchMedia === 'function') {
                return window.matchMedia(`(max-width: ${constants.FAVORITES_MODAL_DRAWER_BREAKPOINT}px)`).matches;
            }
        }
        catch {
        }
        const viewportWidth = window.innerWidth || document.documentElement?.clientWidth || 0;
        return viewportWidth <= constants.FAVORITES_MODAL_DRAWER_BREAKPOINT;
    }
    function updateFavoritesSidebarToggleButton(modal, isMobile = isFavoritesModalMobileLayout()) {
        const button = modal?.querySelector('.stcj-modal-sidebar-toggle');
        if (!button)
            return;
        const isOpen = isMobile ? state.favorites.favoritesSidebarDrawerOpen : !state.favorites.favoritesSidebarCollapsed;
        const label = isOpen ? __xT("jvmZyU") : __xT("82isKD");
        button.setAttribute('title', isMobile ? `${label}${__xT("575AKw")}` : label);
        button.setAttribute('aria-label', isMobile ? `${label}${__xT("575AKw")}` : label);
        button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        button.innerHTML = `${dependencies.getIcon(isOpen ? 'sidebarCollapse' : 'sidebarExpand')}<span class="stcj-modal-sidebar-toggle-label">${label}</span>`;
    }
    function formatFavoritesModalSubtitle(text, isMobile = isFavoritesModalMobileLayout()) {
        const raw = String(text || __xT("83o12Y-ymsV"));
        if (!isMobile)
            return raw;
        const chars = Array.from(raw);
        if (chars.length <= 16)
            return raw;
        return `${__xT("jAH")}${chars.slice(-16).join('')}`;
    }
    function updateFavoritesModalSubtitle(modal, fullText) {
        const subtitleEl = modal?.querySelector('.stcj-modal-subtitle');
        const mobileSubtitleEl = modal?.querySelector('.stcj-modal-sidebar-mobile-subtitle');
        const raw = String(fullText || subtitleEl?.dataset.fullTitle || mobileSubtitleEl?.dataset.fullTitle || __xT("83o12Y-ymsV"));
        if (!subtitleEl)
            return;
        subtitleEl.dataset.fullTitle = raw;
        subtitleEl.textContent = formatFavoritesModalSubtitle(raw);
        subtitleEl.title = raw;
        if (mobileSubtitleEl) {
            mobileSubtitleEl.dataset.fullTitle = raw;
            mobileSubtitleEl.textContent = formatFavoritesModalSubtitle(raw);
            mobileSubtitleEl.title = raw;
        }
    }
    function syncFavoritesSidebarState(modal) {
        if (!modal)
            return;
        const isMobile = isFavoritesModalMobileLayout();
        if (!isMobile)
            state.favorites.favoritesSidebarDrawerOpen = false;
        modal.classList.toggle('stcj-modal-mobile-layout', isMobile);
        modal.classList.toggle('is-sidebar-collapsed', !isMobile && state.favorites.favoritesSidebarCollapsed);
        modal.classList.toggle('is-sidebar-drawer-open', !!(isMobile && state.favorites.favoritesSidebarDrawerOpen));
        updateFavoritesSidebarToggleButton(modal, isMobile);
        updateFavoritesModalSubtitle(modal);
    }
    function toggleFavoritesSidebar(modal) {
        if (isFavoritesModalMobileLayout()) {
            state.favorites.favoritesSidebarDrawerOpen = !state.favorites.favoritesSidebarDrawerOpen;
        }
        else {
            state.favorites.favoritesSidebarCollapsed = !state.favorites.favoritesSidebarCollapsed;
        }
        syncFavoritesSidebarState(modal);
    }
    function closeFavoritesSidebarDrawer(modal) {
        state.favorites.favoritesSidebarDrawerOpen = false;
        syncFavoritesSidebarState(modal);
    }
    function ensureFavoritesModalResizeListener() {
        if (ensureFavoritesModalResizeListener.bound)
            return;
        const onResize = () => syncFavoritesSidebarState(document.getElementById(constants.FAVORITES_MODAL_ID));
        window.addEventListener('resize', onResize);
        ensureFavoritesModalResizeListener.detach = () => window.removeEventListener('resize', onResize);
        ensureFavoritesModalResizeListener.bound = true;
    }
    function ensureFavoritesDetailShell(mainList) {
        if (!mainList)
            return null;
        let preview = mainList.querySelector('.stcj-modal-detail-preview');
        if (!preview) {
            mainList.innerHTML = '<div class="stcj-modal-detail-preview prose"></div>';
            preview = mainList.querySelector('.stcj-modal-detail-preview');
        }
        return {
            preview,
        };
    }
    function getFavoritesMainHeadRefs(modal) {
        return {
            title: modal?.querySelector('.stcj-modal-main-title'),
            note: modal?.querySelector('.stcj-modal-main-note'),
            actionButtons: modal?.querySelectorAll('.stcj-modal-main-actions [data-fav-id]'),
        };
    }
    function setFavoritesSidebarActiveState(modal, favoriteId) {
        modal?.querySelectorAll?.('.stcj-modal-sidebar-item[data-fav-id]').forEach((button) => {
            button.classList.toggle('is-active', button.getAttribute('data-fav-id') === favoriteId);
        });
    }
    function setFavoriteDetailPreviewLoading(modal) {
        const mainList = modal?.querySelector('.stcj-modal-main-list');
        const refs = ensureFavoritesDetailShell(mainList);
        const previewEl = refs?.preview;
        if (!previewEl)
            return;
        previewEl.classList.add('is-loading');
        previewEl.scrollTop = 0;
        previewEl.innerHTML = `
      <div class="stcj-preview-skeleton" aria-hidden="true">
        <span class="stcj-preview-skeleton-line short"></span>
        <span class="stcj-preview-skeleton-line"></span>
        <span class="stcj-preview-skeleton-line"></span>
        <span class="stcj-preview-skeleton-line medium"></span>
        <span class="stcj-preview-skeleton-block"></span>
      </div>
    `;
    }
    function renderFavoritesSidebarList(modal, detailEntries) {
        const sidebarList = modal?.querySelector('.stcj-modal-sidebar-list');
        if (!sidebarList)
            return;
        if (!detailEntries.length) {
            sidebarList.innerHTML = __xT("NW2R_gkWG570Y76X8t-xOEVOH779bhOjTSOs7N7NmKhDz2CCq3U9yroBtCYmFlO5f1OkqGllMfuVsG1BUlXC6x40C20wRjDSQxuOqI-gKuxIW7upXF3_A9QkprH");
            return;
        }
        const sidebarEntries = dependencies.sortFavoriteItems(detailEntries, state.favorites.favoritesModalSort);
        sidebarList.innerHTML = sidebarEntries.map((entry, index) => {
            const snapshot = dependencies.getFavoriteResolvedSnapshot(entry.item, entry.resolution);
            const floor = entry.resolution.status === 'missing' ? __xT("XEcTEwnh") : dependencies.formatFloorLabel(entry.resolution.mesId);
            const swipeIndex = dependencies.getFavoriteResolvedSwipeIndex(entry.item, entry.resolution);
            const summary = dependencies.escapeHtml(dependencies.getFavoriteListSummary(entry.item, entry.resolution));
            const currentBranchBadge = dependencies.buildFavoriteCurrentBranchBadgeHtml(entry.item, entry.resolution, detailEntries);
            const active = entry.item.id === state.favorites.favoritesModalActiveId ? 'is-active' : '';
            const status = dependencies.getFavoriteStatusLabel(entry.resolution.status, snapshot);
            const statusHtml = status ? `<span class="stcj-modal-sidebar-status" title="${dependencies.escapeHtml(dependencies.getFavoriteStatusDescription(entry.resolution.status, snapshot) || status)}">${dependencies.escapeHtml(status)}</span>` : '';
            return `
        <button class="stcj-modal-sidebar-item ${active}" data-action="focusFavoriteCard" data-fav-id="${entry.item.id}">
          <span class="stcj-modal-sidebar-copy">
            <span class="stcj-modal-sidebar-topline">
              <span class="stcj-modal-order">${index + 1}</span>
              <span class="stcj-modal-sidebar-floor">${dependencies.escapeHtml(floor)}${dependencies.buildFavoriteSwipeBadgeHtml(swipeIndex)}${currentBranchBadge}</span>
            </span>
            <span class="stcj-modal-sidebar-summary">${summary || __xT("uBbCEtRe")}</span>
          </span>
          ${statusHtml}
        </button>
      `;
        }).join('');
    }
    function hydrateFavoritePreviewByMode(mode, container, previewEntries) {
        if (!container)
            return;
        dependencies.ensureFavoritesPreviewMessageListener();
        if (mode === constants.FAVORITES_PREVIEW_MODES.SWIPE_HTML) {
            previewEntries.forEach(({ entry, previewResult }) => {
                const frame = document.getElementById(dependencies.getFavoritePreviewFrameId(entry.item.id));
                if (!frame)
                    return;
                const payload = previewResult.payload;
                const reasoningBlock = dependencies.buildFavoriteReasoningBlock(payload.processedReasoningHtml);
                const previewBody = payload.processedPreviewHtml || __xT("LzUjHP-HkOsgm2-GGgE3jq1O29Fu7l1Wo9VhhdJAJPj8JVAt69TF4WUBhLoBAVoKP6X6lb02Enl0XzhFKUPWeNxf7m4xVr3vkev6SHwFre3cMOtfXj6mfU");
                frame.style.height = '160px';
                frame.setAttribute('srcdoc', dependencies.buildFavoritePreviewSrcdoc(`${reasoningBlock}<div>${previewBody || __xT("LzUjHP-HkOsgm2-GGgE3jq1O29Fu7l1Wo9VhhdJAJPj8JVAt69TF4WUBhLoBAVoKP6X6lb02Enl0XzhFKUPWeNxf7m4xVr3vkev6SHwFre3cMOtfXj6mfU")}</div>`, state.favorites.favoritesPreviewIframeToken, entry.item.id));
            });
            return;
        }
        if (mode === constants.FAVORITES_PREVIEW_MODES.STAR_MAIN) {
            container.querySelectorAll('.stcj-star-preview').forEach((el) => dependencies.renderHtmlCodeIframesInElement(el));
        }
    }
    async function buildFavoritePreviewEntries(detailEntries, mode) {
        const result = [];
        for (const entry of detailEntries) {
            const payload = await dependencies.prepareFavoritePreviewPayload(entry.item, entry.resolution);
            result.push({
                entry,
                previewResult: dependencies.renderFavoritePreviewMarkupByMode(mode, entry.item, payload),
            });
        }
        return result;
    }
    function ensureFavoritesModalRoot() {
        let modal = document.getElementById(constants.FAVORITES_MODAL_ID);
        if (modal)
            return modal;
        modal = document.createElement('div');
        modal.id = constants.FAVORITES_MODAL_ID;
        modal.className = 'stcj-modal-overlay';
        modal.innerHTML = `${__xT("0TXygC9H3j63WTt5uGLoK2HyNT7VLVJuI2_Z-d78erLBA9vyTCDy_6jzMwsgYQEETF7M2ykfbMZPmBHqMajusQurQNprhoDLhBCc12sAkL2wOo9s_7_xArJ4SPHFn-WM7UbQcFpFW4yOIZOC_gqtUyJiGhEDeCaE07YYN-TJn_6mkRaaYtWTgVIhCc2ZdAgstetk9Bk8tDNo-Rg13dENBUICzFdI3OpiHOyCtkuPrHBmsWZIyvHgjp7-kK1IVgrRSWk5p_fdYiKe2nHmeb2tynKkiB2kYGOGBk3GaHoTrhTUfZrGoC3xiwuCeuNYCttJLKAsrg64vxqX1lTMy9hqCyCGQYm30ZL_V6vfoilYak6yccEbHQTuo0InyQQytFfOdre0cVAbgwKpgWXE3vfDBHHQeonZtGWdvm8ykWeQdv35tYd2B2D3Ew-8XX90FK0vtEiC1fjSxzChdJA6_ikZAsQMTLeklncEiy5xM_9z3Rb1NM0qjvIAVEv3pyl5gugxlgv8ZDUZKOFGpbI3OYB95K2haeed4bD0IjrX_B1oVeYrNv02d0g_0U55pEPXmR0Ms4FI5_Uy_WK6HTdypLfx7dwAqxJNOl4eUk9c8sye7d2TRZuDd-P-VYUwv_RJf648M2pIb4vFPx4njZG9mn4vi1Swvtacm6-Q7oHGy5fzLrXiFOXEXrfdQn7rBnjbfvL6_uQ5rUB9lKpXFzom3yKDq8nsFMl3KhGzaoRiuMvWZnDevv9ad1Wn6ybII1Hi_AHQ3vi1GVoK-SerV4F4Mftt-Ja4Iupqi99JTD9QWoPQ3RKAAA6GjD3mrurZC0rY_yMVP3McE1RMncuo1wX4_Z8Ki4wsCc9D94c3RhtZOfttagdLlYpi1AcZEh1QHwLUgEisUNtLGK83oJKxycLlbwBUKsSaLThYATgDRMvpsIvaIYcietwMP7VbSSPJV11-5Cv1MMqEGqTFy5pc0DpRVJdrCEnqMfTkaLtatlySDGetoFmvuM_If29RfSw4mGUQM8TX1zcVDzyyJSae_tD29qixkyt37XK1_9PW0XSfzu5kMQiR2vRIjFkUvCrBheUu54vzmKeVVw70o8GbA4afnEh2LEHR-4cBfNUdppU9UPDXEDH_txc2jLn-B-IgQkhDyx6b0iA-sefqPOJ_lgAD6UQ2sUWfYeZ--_seTgnzqGPSJwykwS2BtZXbeIpMBzfhclDBqYdCy_HEqzEehDuoe942nhszlfYQoQhn28fDl4_xaS8TJtwdTegIcKm1Nn-IrAmTRdOkuS0c5Yg4-roFcY4vaKO9lvXydrav2Axj-RGutfLXV9dpPtU3GV7YcxhGBI7tDzMVNhRETmmQXjzr4nGOa1IQ2468GdNxESOsAeT7nfgMyrKEbttP0r_H0GvBLVX6tVxwG6vbeGRrxpyxqfJX9dggEUlOR7x4m8y7nkN8-rcIYrCzgHUi90BDUVEHSlpLouWiMz0pV-d9cfrMvRymt3rn25xH_lW0Y5CMwnaigUPUVVfV9y3Ehtcvf0ReAwf1W8ZPTiD-dtbs7srP7571aOUrLw_0zS3KRGKc6WQzYpg-xy2f8_OcVJkd9XxX6qv5y7c3iVOVCxe6hyHzY0NXToIRYFAq_4eWQw8sHovCsJzD1O3aN74ldVSWX9nOJQnW8oybRZaqzI9Nq56U2hBJXoMjEpdyLJrckN7j8pLyHXB56YnE1HllrQ_9-rY3G8Sxm6_5IWjcjy3FAmx0EbxAOlWaRhWv3GZReD7OBZBIwZJoSJah3CLgd-H7KvSJbaWwZVgeztEHc3mXIkgE4sID2wajVqVj9YbbF0G9fBUu4Dw_C957NHpF4UALeH1hzc8sJkzddknEEgtxfJSS8_3lYPO4iaX7Cp_Xy96mLtJDgxx9V39qbrEb0vNztlA0fgmuflc6DCsYw0_e6xlZCGkZL1g-2DdVvlGjSKFvbAVIpazzMvwEhsPVbZBiSLS6eQZeFZfQI4mw1spaxqrfPsohElH95tbWvRJCU1JTHk1GOWFkP0y5fBGkdmTu3JfdaHkintrMBMMJyD0K_XPurweqnstntr7B0RCL3QoQqk3T3qc7Y8j93tFMYNghoR0Jb2wn4U65toX9VInu0TpAtpH4zwnTHrvXzN3u")}${constants.ICONS.close}${__xT("xywCcBD10-2ix4YdqdwtiWHaH2Q6K4hjFVdEmMytORqnDPg5TZznLi_3nJjvwKoco6E6WCjK8nQjnxwUkwYiwowKOW7KlyAd76YZHzpv2RFYcwqHdIcVEsupzOzLy5JxbP4nv30c4WHulai6lxBjT-GIF4-RdF-MqFL2MZHq3ZXGpVstUStbX_jYFvd0y6Fgu8qKjlvG6UQaPVNoK-ObR8rOavEopLCFfZjwsyjoHfZIdGIYqfYKJ5jeWT5820ZQz4T2ar6GPj5MYODPNBIKKkBo42PvLkwVqfQ7nvZimhuTGX8BVLnDxklGZ75PiaBEIDFRq4TSracse3zJxgM3HxxyxCtgcLcSzr5oLqNaIKD1lI_tfsbAYV3uOnOdcjVM_sUMqu3f-EiOhMPW9doS4vZuni4hcVuFB0F90vyYIgVk2XGOhRLmNB_cHuHUvRtGQAF_n0LpMd0em2rqdRuf0B0pMwGcNu7Hx1nSKYbl5-GTMbPjlsf69cKEdDEsLRZwvrWNn9FliazO4FPS0C7EBMuIQ0B74XKx5Q4va5JB1Rx6EaFZKooZ-eSmw22Z1wB_DS-j67zsfN7zNTB_xP2ZBB5NmK0_8RJqQYfCivPrRgvwo4dskkhSN9047bBpdL_6bzL2nyG7tv3wZsuIaQmX4RVvrg1dpYuNnWJsmnddY9QgR4_1rnq4-ZMd-gXzHnwehKqL9YZs558QHLyIhnl4iELYtb9yqmI8OxNGypzl4_i7pdKpJCh1aAqWNXFehZLM3nwa6KfcHwXM2CmiOQYx6xgta1RWYGtkW5Q9EATCjh_JIDVEOINiIQuCL0t26LkYXXDXX0X7zR8yOKVSFQNZJar0CycsyID8f1All-k64_pCb6SZWHMepbKFlPn4urS9Rzz9MkQzskcxSEJX0PElGkD6vpDr1wbf73wlXxtv7sP9NqvHZZ6WYBy7WKOHEQFatHnK1BM3zAZveJpB9zQLh0xMTywaeoEuc91B_HlfB5nvuKqPCk5PlmpzX2MyQqHpIc-qhaljMDLz-nXKWped4fA-z2edQ-_K26vWBBjXUxIa2jK2vtwavi2UeQpcflm6dv3wBMtY5C8Jiwpe5kFydd8hmNiGob6yKTanjLDPMIAZ9V2xG_2sfSo6UM4S45_6JofBYC5vmEv4pFNKEJvxuR2txXvfinBdvD45DWt49sSH-2ONOJur9psGjQYZMVaM4fBt6xD8rEoX1fSb4IQs8ySydC4-YPQHGUqYVPG9n7-iNOX5wURc9HEPAAKmdEdTFCU4yed2CYpBHHTUkV7QzFJaDuA9564zZ-upYc_vZyMGqj7SUYYbWVGRisLyEo3MpgNgOY873wDXlEgwMFmaJwnsyG40oK7RYBoHa-DJd4RaytxYbWhn6y_nMnMUlOLzpv7dF1eTMYpvaqn9P7wjHnzX0Svtv4FkiLyvdQ5CuMS1Egi4E1H7OYjDjgr5IHzcfHWHK2CjmWeU7u90bu_Pxt8SwWQWSCZ_HRpU6s7JrVB_af16V22JRK1Dbr8WpVCZo-mhIbDidUf1LPA6lEs0vscQy-R0WpbFWO-NSZbVvSzlfvtRG_OJhoHX5FNcfaC_y2By23O1tKQld_qDBYuKDvy0hFmuZ8SBNxiselEY_2gEeAawJRoOkGYnzlUfiqShnS6e5XEvtIQeRNWh6ErAJKp9MPF9Yh4PS-9ry9y840SPa4iw3MtgMmRXUlsJZWyKh75MDZHHRqbnAEVJ93s391MB9FelRWGEzXPy-ssPVwHwwu7eUYmRaKnhKOUlF3041_N5kc1nDg47dJ3fkr36W8FZvn9CpDPiMQADeD5oSWWNbI9mlRApdRunJOgDLhxGdnKn5WllWKRcyikx4ISoqLMrBAPCNxXSCPRXq-vCNJo7WfWNifGxlxiTYheeOfDCDUucz-Nx4kNTYi-gS7daQ-LQaz6xDDPoTGjRdArnynI7y2JDVMsDvQLtfPEcb6DSqJgAYlpazpTWT0QQBtHUoQtGvRIFzqyJ9ifQskU9R_yBKmfUB9lHofJRbwE2-N5eA23Wu1zgSe1YkeyE9WUgODnjlmmuzcA7oBZJuB78mxzmnlDw3nhI7_coHxLo_986qr3NNapPmuevQxJSVHMeXJWVz6-5OLIgZNHBW0ICbOUzeSWDTIwBkfC6b8cl77riocxlCmIm-vJuXjOf2bSXy-j2ySbNXwdcOv89zINcfC8kbTX77PQvEcV-BggcxqcIfHydIe4wzK5DqygGAd6ctS6-FlARazCf3Zqxpbv8-hoHb2Titpb45lACKYjecA36rnSLvh_OfMbgeNkiquH9kphIRk6SCAAiniXL-W_jLmZrGtFnp6gn3HkHxLvtuUmigWjOgq_Iw-FdOkcUKUWvWlDsZxHAs28xFWK3p1_PQIH-ZCcoBmbjzXLEd9RLaFl4X-rki3Gn9zuohvt3rxzuNd4KHRvmECu1nzSFoIp_gNwRzkPnSgBYlhJMO5trKEznodmgX_3XK5NyrTu-dB5hOE5FKiY-SikNFifuljwR3keikd_4zSkmzUsRQegXY1CKZGnhp4hHKbmBSGDypAKIhmeLBAdNYXp-gR0f05KF-Mvh595SNG-zajLuB-na9f2zQneQ8S8cuQH7iyDB2efWrPQsKABNz7Wg9HzJUQXHR42uqwXNTt9DB7e8TzZPFdLCLSrskMD0g7RDCviQzcOEd4_P4EUBE-aSnZDPf-sQLSBFog5q1QuQ3OF_8INJ5vZnbnZy73wy5kaARSJx9Qrfsp7GwSAQK8gX25dusLG-fq4WiRii_JtiBJJzDEQieolgk00ypQ2punevg-rJPi6ApjyKipk5wyN3_t8DFCAXwUSfQuvjUf5rP77QYSs74z8H1yTmkl9THGYvRvk_GNEFYP1c1dBPOP5xbaPWIAU3CEQvmnS4VQ9lEMehHtJ6HFsit66k7VKBx-akLDW1JuPKE3qmak3dGuioRxrgkf6EycnZuwXbpmKO8oI_WtWMc9JYF2kqPHaVTW8WCCdgeHTkxuETASRHg2efU3HpX18O7fyawaM876D9YeqFFB5xzqeB_BksV0nqVenx8lBV7iYLTU")}${constants.ICONS.arrowUpRight}${__xT("bcOYpJsN6jBPP7RYCzgmc8_qkbZl30UfCAupLokoeYs50Jbx2aQzLWupaqV3TU09tRKk-13MTpMrCLZVo3RD2vDIojEI7iLwBrYdkumTp6NC_lGZtTIMu38twc8VEHcJEmAI42Ld056upzv2XaTcgTWmdGO5Fcfnw7Pq_p6sS8oh-Qjvs3pi5-B3qhazp2elV6ybzP2PJhqnw69dvfkp00ufVgXFpgPKXdBpQf6YcqXbA1gT06Z6_wmW7Wom1cAn8rb9u-EpHTPZ7fX24tYYrqyW4u4zUSog2TTkba-tH4LINhwaVRmJBwgMaWeB1mjACsFb9C6P20VhEOdPzI5LOW7sq5kZSlQLHptmVE37npa")}${constants.ICONS.note}${__xT("zFsQjy9zleHxHobUNDkUvrR-I-uwJk4bdoa_p3n5gzGyw31Vm50ngOrsEy2qxtsCv6EvPlGLdBieyPbo-Dg7BuXbtJ3JgTed2lOSboedbh3BupIlbgqcNSTanAkRqgIThS1kslKBjk5nzSndXXyXIFitnL3NiiNJTrWJzMciMsyfcxj8ZE8LSb4Rf_sV17Q1iFBC76EpISkNfDz038L9ilj89tkNaBCEd8rLK6L8HNX99iC94imcW5pLDQ5WSID83179t5CMnueUuIR3pioCAzrrWgXk81aANYvj-8EM9auBqqBq6l6h2ZsfSdhtDnr6i0v21lBtIDqk3QA34lIB2cKGRMdBQ-UPsrM7eZDjjjRKj6Opxp9RBhy1")}${constants.ICONS.trash}${__xT("7BMi2G3nKKyMylmbaB7kCxzBa2VRP0R_jXjVIObaAQ7dr0NVMyN9Vf5n4OLgY__yPoMDjGOmUUdRr3HfaedbSmqQqqxBlgE7f_favVLr_-_irduTxksiADLou3XJx-QL9SXMopq2fwkoqoGRO44IJYSK9jHcLPx-ZE4p09tNCFbY49AhU6mRcpW4EyggLmbnElxXjWJYUPEbVq4BY8pEP8FwGUezy3juN5prn6C1fLM47n5S51VcqFBgfNEqUIw6IEslpw2NihfdoR2Cr0_EVAlo9oBHiO5iJJR_dtWZAiz_tZfAkz1gM8oiPipYtdgMZVYk_aFITlaZjvBHq7j7yq7LhcLcmmdoXNmdu1ktECbHbcn9FsQNyxRbVUHSwRXQe806HrhaXN68biqpuj2a3z0gu0aZm819g-3XxCVfFY40CMtvic7bgxE1cjEeziev")}`;
        modal.addEventListener('click', async (e) => {
            if (e.target === modal) {
                closeFavoritesManager();
                return;
            }
            const actionEl = e.target?.closest?.('[data-action]');
            const action = actionEl?.getAttribute('data-action');
            if (!action)
                return;
            if (action === 'closeFavoritesManager') {
                closeFavoritesManager();
                return;
            }
            if (action === 'toggleFavoritesSidebar') {
                toggleFavoritesSidebar(modal);
                return;
            }
            if (action === 'closeFavoritesSidebar') {
                closeFavoritesSidebarDrawer(modal);
                return;
            }
            if (action === 'setFavoritesPreviewMode') {
                state.favorites.favoritesPreviewMode = dependencies.normalizeFavoritePreviewMode(actionEl.getAttribute('data-preview-mode'));
                dependencies.saveFavoritesPreviewMode(state.favorites.favoritesPreviewMode);
                setFavoriteDetailPreviewLoading(modal);
                await renderFavoritesManager();
                return;
            }
            if (action === 'setFavoritesSortMode') {
                state.favorites.favoritesModalSort = dependencies.normalizeFavoriteSortMode(actionEl.getAttribute('data-sort-mode'));
                const sortWrapEl = modal.querySelector('.stcj-modal-sort-wrap');
                if (sortWrapEl)
                    sortWrapEl.innerHTML = dependencies.buildFavoriteSortModeSwitchHtml();
                const detailEntries = dependencies.buildFavoriteDetailEntries();
                renderFavoritesSidebarList(modal, detailEntries);
                setFavoritesSidebarActiveState(modal, state.favorites.favoritesModalActiveId);
                syncFavoritesSidebarState(modal);
                return;
            }
            if (action === 'focusFavoriteCard') {
                const favoriteId = actionEl.getAttribute('data-fav-id');
                if (!favoriteId)
                    return;
                state.favorites.favoritesModalActiveId = favoriteId;
                setFavoritesSidebarActiveState(modal, favoriteId);
                setFavoriteDetailPreviewLoading(modal);
                await renderFavoritesManager();
                return;
            }
            const favoriteId = actionEl.getAttribute('data-fav-id');
            if (!favoriteId)
                return;
            if (action === 'favoriteJump') {
                const item = dependencies.getFavoriteItemById(favoriteId);
                const jumped = await dependencies.jumpToFavoriteItem(item, 'start');
                if (jumped)
                    closeFavoritesManager();
                return;
            }
            if (action === 'favoriteEditNote') {
                await dependencies.editFavoriteNoteById(favoriteId);
                return;
            }
            if (action === 'favoriteDelete') {
                await dependencies.deleteFavoriteByIdWithConfirm(favoriteId);
            }
        });
        ensureFavoritesModalResizeListener();
        syncFavoritesSidebarState(modal);
        document.body.appendChild(modal);
        return modal;
    }
    function closeFavoritesManager() {
        state.favorites.favoritesModalOpen = false;
        state.favorites.favoritesSidebarDrawerOpen = false;
        const modal = document.getElementById(constants.FAVORITES_MODAL_ID);
        syncFavoritesSidebarState(modal);
        modal?.classList.remove('is-open');
    }
    async function renderFavoritesManager() {
        const modal = ensureFavoritesModalRoot();
        if (!modal)
            return;
        syncFavoritesSidebarState(modal);
        const renderSeq = ++state.favorites.favoritesRenderSeq;
        state.favorites.favoritesModalSort = dependencies.normalizeFavoriteSortMode(state.favorites.favoritesModalSort);
        const previewMode = dependencies.normalizeFavoritePreviewMode(state.favorites.favoritesPreviewMode);
        const detailEntries = dependencies.buildFavoriteDetailEntries();
        const sidebarList = modal.querySelector('.stcj-modal-sidebar-list');
        const mainList = modal.querySelector('.stcj-modal-main-list');
        const headerTitleEl = modal.querySelector('.stcj-modal-title');
        const sortWrapEl = modal.querySelector('.stcj-modal-sort-wrap');
        const subtitleEl = modal.querySelector('.stcj-modal-subtitle');
        const previewSwitchEl = modal.querySelector('.stcj-modal-preview-switch');
        const mobileSummaryTitleEl = modal.querySelector('.stcj-modal-sidebar-mobile-title');
        const headRefs = getFavoritesMainHeadRefs(modal);
        const modalTitleText = `${__xT("W9G-s8hrnMhLBEKakxT")}${state.favorites.favoriteItems.length}${__xT("DrrvCD")}`;
        if (headerTitleEl)
            headerTitleEl.textContent = modalTitleText;
        if (mobileSummaryTitleEl)
            mobileSummaryTitleEl.textContent = modalTitleText;
        if (sortWrapEl)
            sortWrapEl.innerHTML = dependencies.buildFavoriteSortModeSwitchHtml();
        if (previewSwitchEl)
            previewSwitchEl.innerHTML = dependencies.buildFavoritePreviewModeSwitchHtml();
        if (headRefs.title)
            headRefs.title.textContent = `${__xT("mqPmp4ugiXkLBUhnkxT")}${dependencies.getFavoritePreviewModeLabel(previewMode)}`;
        if (headRefs.note) {
            headRefs.note.hidden = true;
            headRefs.note.textContent = '';
        }
        try {
            const ctx = window.SillyTavern?.getContext?.();
            const chatName = ctx?.chatId || ctx?.chatName || ctx?.chat_file_name || __xT("83o12Y-ymsV");
            updateFavoritesModalSubtitle(modal, chatName);
        }
        catch {
            updateFavoritesModalSubtitle(modal, __xT("83o12Y-ymsV"));
        }
        if (!detailEntries.length) {
            if (sidebarList)
                sidebarList.innerHTML = __xT("NW2R_gkWG570Y76X8t-xOEVOH779bhOjTSOs7N7NmKhDz2CCq3U9yroBtCYmFlO5f1OkqGllMfuVsG1BUlXC6x40C20wRjDSQxuOqI-gKuxIW7upXF3_A9QkprH");
            if (mainList)
                mainList.innerHTML = __xT("jGaM5L_VHTj_Y7QcaBmH5hEU7H43XrK1-15s0GPTEZvYOJtaqMwWLZUVtRmRMlJjvunPdZVTzscu7c4AnFXmZK_zPEUNc0aYkMQGDjlyj7aKm8jNK9PqLSeIx68urhD2JIZUyXlwTBDdAvQ0QhoM4se5nZSeXMV3AjBtOfkXJaB");
            return;
        }
        if (mainList)
            mainList.classList.add('is-single-view');
        if (!state.favorites.favoritesModalActiveId || !detailEntries.some((entry) => entry.item.id === state.favorites.favoritesModalActiveId)) {
            state.favorites.favoritesModalActiveId = detailEntries[0].item.id;
        }
        const activeEntry = detailEntries.find((entry) => entry.item.id === state.favorites.favoritesModalActiveId) || detailEntries[0];
        const previewMessage = activeEntry?.resolution?.message;
        if (window.__TAURITAVERN__ && previewMessage?.tt_swipe_cold) {
            const metadata = dependencies.getHostContext()?.chatMetadata;
            const isCurrentRender = () => renderSeq === state.favorites.favoritesRenderSeq
                && state.favorites.favoritesModalOpen && dependencies.getHostContext()?.chatMetadata === metadata;
            try {
                const { hydrateMessageSwipes } = await import("../../../../chat-payload-transport.js");
                if (!isCurrentRender())
                    return;
                await hydrateMessageSwipes(previewMessage);
                if (!isCurrentRender())
                    return;
                activeEntry.resolution = dependencies.ensureFavoriteResolved(activeEntry.item, dependencies.resolveFavoriteTarget(activeEntry.item));
            }
            catch (error) {
                if (!isCurrentRender())
                    return;
                dependencies.log(__xT("-eOjC4V-LCTbCex10RpjMgY626s"), error);
                if (mainList)
                    mainList.textContent = __xT("vV7rvzQeJZfA4G4vY86oHbgyP7_xjiTLaPu34prUjkyvBaffHR4-a4IVtFXmK1LWwNTnUOsne7u");
                return;
            }
        }
        if (activeEntry && headRefs.title) {
            const activeSnapshot = dependencies.getFavoriteResolvedSnapshot(activeEntry.item, activeEntry.resolution);
            const activeFloor = activeEntry.resolution.status === 'missing' ? __xT("q0F17ds-D2F2HU") : dependencies.formatFloorLabel(activeEntry.resolution.mesId);
            const activeSwipe = dependencies.formatFavoriteSwipeLabel(activeSnapshot?.swipeIndex ?? activeEntry.item.swipeIndex);
            const activeSendDate = dependencies.formatFavoriteTimestamp(activeEntry.item.sendDate || activeEntry.resolution.message?.send_date || '');
            const statusLabel = dependencies.getFavoriteStatusLabel(activeEntry.resolution.status, activeSnapshot);
            headRefs.title.textContent = `${activeFloor}${activeSwipe ? `${__xT("EQTl2SLn")}${activeSwipe}` : ''}${__xT("EQTl2SLn")}${activeSendDate}${statusLabel ? `${__xT("EQTl2SLn")}${statusLabel}` : ''}`;
        }
        renderFavoritesSidebarList(modal, detailEntries);
        if (mainList) {
            const previewEntries = await buildFavoritePreviewEntries(activeEntry ? [activeEntry] : [], previewMode);
            if (renderSeq !== state.favorites.favoritesRenderSeq)
                return;
            if (!previewEntries.length) {
                mainList.innerHTML = __xT("NW2R_gkWG570Y76X8t-xOEVOH779bhOjTSOs7N7NmKhDz2CCq3U9yroBtCYmFlO5f1OkqGllMfuVsG1BUlXC67LMUKFeYVU-3qm_-3X4KuxIW7upXF3_A9QkprH");
                return;
            }
            const { entry, previewResult } = previewEntries[0];
            const { item, resolution } = entry;
            const refs = ensureFavoritesDetailShell(mainList);
            if (!refs?.preview)
                return;
            const note = String(item.note || '').trim();
            const previewHtml = previewResult.html || __xT("LzUjHP-HkOsgm2-GGgE3jq1O29Fu7l1Wo9VhhdJAJPj8JVAt69TF4WUBhLoBAVoKP6X6lb02Enl0XzhFKUPWeNxf7m4xVr3vkev6SHwFre3cMOtfXj6mfU");
            if (headRefs.note) {
                if (note) {
                    headRefs.note.hidden = false;
                    headRefs.note.textContent = note;
                }
                else {
                    headRefs.note.hidden = true;
                    headRefs.note.textContent = '';
                }
            }
            headRefs.actionButtons?.forEach((button) => {
                button.setAttribute('data-fav-id', item.id);
            });
            refs.preview.classList.remove('is-loading');
            refs.preview.innerHTML = previewHtml;
            mainList.scrollTop = 0;
            hydrateFavoritePreviewByMode(previewMode, mainList, previewEntries);
        }
    }
    function openFavoritesManager(targetId = null) {
        state.favorites.favoritesModalOpen = true;
        if (targetId)
            state.favorites.favoritesModalActiveId = targetId;
        if (isFavoritesModalMobileLayout()) {
            state.favorites.favoritesSidebarDrawerOpen = false;
        }
        const modal = ensureFavoritesModalRoot();
        syncFavoritesSidebarState(modal);
        renderFavoritesManager();
        modal?.classList.add('is-open');
    }
    return { isFavoritesModalMobileLayout, updateFavoritesSidebarToggleButton, formatFavoritesModalSubtitle, updateFavoritesModalSubtitle, syncFavoritesSidebarState, toggleFavoritesSidebar, closeFavoritesSidebarDrawer, ensureFavoritesModalResizeListener, ensureFavoritesDetailShell, getFavoritesMainHeadRefs, setFavoritesSidebarActiveState, setFavoriteDetailPreviewLoading, renderFavoritesSidebarList, hydrateFavoritePreviewByMode, buildFavoritePreviewEntries, ensureFavoritesModalRoot, closeFavoritesManager, renderFavoritesManager, openFavoritesManager };
}
