import { T as __xT } from "./textTable.js?v=4.4.1";
import { ACTION_CATALOG, toolbarTarget } from "./action-catalog.js?v=4.4.1";
export const requiredServices = ['handleAction', 'isSelectionCurrent', 'isSwipePreviewerAvailable', 'toastInfo', 'getToolbarCount'];
export function createFeature({ dependencies }) {
    const actions = new Map();
    const requirements = { swipePreviewer: () => dependencies.isSwipePreviewerAvailable() };
    function registerShortcutAction(action) {
        if (!action || !/^[\w-]+$/.test(action.type) || typeof action.id !== 'string' || !action.id || typeof action.execute !== 'function')
            throw new TypeError('Invalid shortcut action');
        const key = `${action.type}:${action.id}`;
        if (actions.has(key))
            throw new Error(`Duplicate shortcut action: ${key}`);
        actions.set(key, { ...action });
        return () => actions.delete(key);
    }
    for (const item of ACTION_CATALOG)
        registerShortcutAction({
            type: 'plugin', id: item.id, label: item.label, icon: item.icon, requires: item.requires,
            execute: options => dependencies.handleAction(item.run || item.id, options),
        });
    function listShortcutActions() { return [...actions.values()].map(({ type, id, label, icon }) => ({ type, id, label, icon })); }
    function isShortcutActionAvailable(ref) {
        const action = actions.get(`${ref?.type}:${ref?.id}`);
        return !!action && (!action.requires || !!requirements[action.requires]?.());
    }
    async function executeShortcutAction(ref, selectionInfo, heldRow) {
        const action = actions.get(`${ref?.type}:${ref?.id}`);
        if (!action) {
            dependencies.toastInfo(__xT("PxwqzapsZXSNK90Gid1xs4Dnvde863Qd8pV"));
            return false;
        }
        const usesSelection = action.type === 'plugin' && ['quickEdit', 'quickDelete', 'swipePreview'].includes(action.id);
        if (usesSelection && selectionInfo && !dependencies.isSelectionCurrent(selectionInfo)) {
            dependencies.toastInfo(__xT("BVXo87MX6jesOXP0gzBRXcOj1VfoQ0uJod5-KeoXoy17Dw"));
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
            else if (usesSelection)
                await action.execute({ selectionInfo });
            else
                return (await action.execute()) !== false;
            return true;
        }
        catch (error) {
            console.warn('[STCJ] Shortcut action failed', error);
            dependencies.toastInfo(__xT("2Kfu6gmMD1JNcd8CGeMsVxnfzQo7VacJLh96Ld_oyGTtsBWw"));
            return false;
        }
    }
    return { registerShortcutAction, listShortcutActions, isShortcutActionAvailable, executeShortcutAction };
}
