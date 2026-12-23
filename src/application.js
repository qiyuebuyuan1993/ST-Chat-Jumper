import * as panels from "./panel-buttons.js?v=4.4.0";
import * as settings from "./settings.js?v=4.4.0";
import * as icons from "./icons.js?v=4.4.0";
import * as iconStore from "./icon-store.js?v=4.4.0";
import * as utilities from "./utilities.js?v=4.4.0";
import * as host from "./host.js?v=4.4.0";
import * as navigation from "./navigation.js?v=4.4.0";
import * as editing from "./editing.js?v=4.4.0";
import * as selection from "./selection.js?v=4.4.0";
import * as messageContent from "./message-content.js?v=4.4.0";
import * as range from "./range.js?v=4.4.0";
import * as actions from "./actions.js?v=4.4.0";
import * as toolbar from "./toolbar.js?v=4.4.0";
import * as favoritePreview from "./favorite-preview.js?v=4.4.0";
import * as favoriteManager from "./favorite-manager.js?v=4.4.0";
import * as favoriteStore from "./favorite-store.js?v=4.4.0";
import * as favoriteActions from "./favorite-actions.js?v=4.4.0";
import * as favoritePanel from "./favorite-panel.js?v=4.4.0";
import * as chatLifecycle from "./chat-lifecycle.js?v=4.4.0";
import * as settingsUI from "./settings-ui.js?v=4.4.0";
import * as lifecycle from "./lifecycle.js?v=4.4.0";
import * as radialConfig from "./radial-config.js?v=4.4.0";
import * as schemeStore from "./scheme-store.js?v=4.4.0";
import * as actionRegistry from "./action-registry.js?v=4.4.0";
import * as radialView from "./radial-view.js?v=4.4.0";
import * as radial from "./radial.js?v=4.4.0";
import * as radialSettings from "./radial-settings.js?v=4.4.0";
import * as outline from "./outline.js?v=4.4.0";
import * as toolbarEntry from "./toolbar-entry.js?v=4.4.0";
import * as swipePreviewer from "./swipe-previewer.js?v=4.4.0";
import * as frameBridge from "./frame-bridge.js?v=4.4.0";
import { createState } from "./state.js?v=4.4.0";
const features = [panels, frameBridge, radialConfig, schemeStore, iconStore, actionRegistry, radialView, radial, radialSettings, settings, icons, utilities, host, navigation, editing, selection, messageContent, range, actions, toolbar, toolbarEntry, outline, swipePreviewer, favoritePreview, favoriteManager, favoriteStore, favoriteActions, favoritePanel, chatLifecycle, settingsUI, lifecycle];
export function createApplication(hostImports) {
    const state = createState();
    const dependencies = Object.create(null);
    for (const feature of features) {
        const injected = Object.create(null);
        for (const name of feature.requiredServices) {
            Object.defineProperty(injected, name, { enumerable: true, get: () => dependencies[name] });
        }
        const services = feature.createFeature({ state, dependencies: Object.freeze(injected), hostImports });
        for (const [name, service] of Object.entries(services)) {
            if (name in dependencies)
                throw new Error('Duplicate STCJ service: ' + name);
            dependencies[name] = service;
        }
    }
    for (const feature of features) {
        for (const name of feature.requiredServices) {
            if (typeof dependencies[name] !== 'function')
                throw new Error('Missing STCJ service: ' + name);
        }
    }
    Object.freeze(dependencies);
    state.layout.settings = dependencies.loadSettings();
    return { start: dependencies.start, services: dependencies, state };
}
