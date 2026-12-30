import { T as __xT } from "./textTable.js?v=4.5.1";
import { pickedActions } from "./picked-buttons.js?v=4.5.1";
import { listScriptButtons } from "./script-buttons.js?v=4.5.1";
import { listQuickReplies, resolveQr } from "./quick-replies.js?v=4.5.1";
import { ACTION_CATALOG, toolbarTarget } from "./action-catalog.js?v=4.5.1";
export const requiredServices = ['getHostContext', 'getReadingMessage', 'handleAction', 'replaceSelectionPunctuation', 'isSelectionCurrent', 'isSwipePreviewerAvailable', 'toastInfo', 'getToolbarCount', 'refreshButtonLayout'];
export function createFeature({ dependencies }) {
    const actions = new Map();
    const requirements = { swipePreviewer: () => dependencies.isSwipePreviewerAvailable() };
    function registerShortcutAction(action) {
        if (!action || !/^[\w-]+$/.test(action.type) || typeof action.id !== 'string' || !action.id || typeof action.execute !== 'function')
            throw new TypeError('Invalid shortcut action');
        const key = `${action.type}:${action.id}`;
        if (actions.has(key))
            throw new Error(`Duplicate shortcut action: ${key}`);
        const entry = { ...action };
        actions.set(key, entry);
        return () => actions.get(key) === entry && actions.delete(key);
    }
    for (const item of ACTION_CATALOG)
        registerShortcutAction({
            type: 'plugin', id: item.id, label: item.label, icon: item.icon, requires: item.requires, floorTarget: item.floorTarget,
            execute: options => dependencies.handleAction(item.run || item.id, options),
        });
    function publishButtonApi() {
        if (window.STChatJumper)
            return () => { };
        const removals = new Set();
        let live = true;
        function registerButton({ id, label, icon, execute }) {
            if (!live)
                throw new Error('ST Chat Jumper has been unloaded');
            if (!/^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)+$/.test(id) || typeof id !== 'string' || id.length > 100 || typeof label !== 'string' || !label.trim()) {
                throw new TypeError('Expected namespaced button id (extension.button) and label');
            }
            const remove = registerShortcutAction({ type: 'external', id, label: label.trim(), icon, execute });
            removals.add(remove);
            dependencies.refreshButtonLayout();
            return () => { if (removals.delete(remove) && remove())
                dependencies.refreshButtonLayout(); };
        }
        const api = Object.freeze({ registerButton });
        window.STChatJumper = api;
        window.dispatchEvent(new CustomEvent('stcj:ready'));
        return () => {
            live = false;
            for (const remove of removals)
                remove();
            removals.clear();
            if (window.STChatJumper === api)
                delete window.STChatJumper;
        };
    }
    const picked = () => pickedActions(dependencies.getHostContext?.(), dependencies.getReadingMessage, dependencies.toastInfo);
    function resolveShortcut(ref) {
        if (ref?.type === 'external' && ref.id?.startsWith?.('dom:'))
            return picked().find(a => a.id === ref.id);
        if (ref?.type === 'script')
            return listScriptButtons().find(a => a.id === ref.id);
        if (ref?.type === 'qr')
            return resolveQr(ref.id);
        return actions.get(ref?.type + ':' + ref?.id);
    }
    function listShortcutActions(includeQr = true) { return [...actions.values(), ...picked(), ...listScriptButtons(), ...(includeQr ? listQuickReplies() : [])].map(({ type, id, label, icon }) => ({ type, id, label, icon })); }
    function isShortcutActionAvailable(ref) {
        const action = resolveShortcut(ref);
        return !!action && (!action.requires || !!requirements[action.requires]?.());
    }
    async function executeShortcutAction(ref, selectionInfo, heldRow) {
        const action = resolveShortcut(ref);
        if (!action) {
            dependencies.toastInfo(__xT("vXT0Fgr1TLbjXRaxvok2Mzt142H_ga"));
            return false;
        }
        if (action.floorTarget && selectionInfo && !dependencies.isSelectionCurrent(selectionInfo)) {
            dependencies.toastInfo(__xT("51iC40BWGuo6-708RSBXLoLnlmvPzwaboq9UsU"));
            return false;
        }
        try {
            const index = toolbarTarget(ref);
            if (typeof index === 'number' && index >= dependencies.getToolbarCount()) {
                dependencies.toastInfo(__xT("stAxEifPVYhBJCWnXlyvJQ-R") + (index + 1) + __xT("cf9gD_vOhZjgX62f"));
                return false;
            }
            if (heldRow && action.type === 'plugin' && ['ext-tuiqiao-lens', 'ext-baibai-tag'].includes(action.id)) {
                const row = heldRow();
                if (!row) {
                    dependencies.toastInfo(__xT("TjpCMXhReDLYtayejmBtHGteivpjqeh5FK3Ggp3iCQZD-lsPLJR8Orhe"));
                    return false;
                }
                return (await action.execute({ row })) !== false;
            }
            if (index !== undefined)
                await action.execute({ index });
            else if (action.type === 'script' && action.requiresSelection) {
                try {
                    await action.execute({ selectionInfo, replaceSelection: dependencies.replaceSelectionPunctuation });
                }
                catch (error) {
                    dependencies.toastInfo(error.message);
                    return false;
                }
            }
            else if (action.floorTarget)
                return (await action.execute({ selectionInfo })) !== false;
            else
                return (await action.execute()) !== false;
            return true;
        }
        catch (error) {
            console.warn('[STCJ] Shortcut action failed', error);
            dependencies.toastInfo(__xT("uXtT1sldDjkyBHJV5bbnJq3eBxZAi9XWUEHnKkb9EsD"));
            return false;
        }
    }
    function shortcutIcon(ref) { return resolveShortcut(ref)?.icon; }
    return { shortcutIcon, publishButtonApi, registerShortcutAction, listShortcutActions, isShortcutActionAvailable, executeShortcutAction };
}
