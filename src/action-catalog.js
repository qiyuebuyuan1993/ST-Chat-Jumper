import { T as __xT } from "./textTable.js?v=4.5.1";
import { ICONS, MAX_TOOLBARS } from "./constants.js?v=4.5.1";
export const ACTION_CATALOG = Object.freeze([
    { id: 'prev', label: __xT("dXxilyjs"), icon: 'chevronUp' },
    { id: 'next', label: __xT("dxxilyjs"), icon: 'chevronDown' },
    { id: 'recent1', label: __xT("VBcXyPjs"), icon: ['num', 1] },
    { id: 'recent2', label: __xT("JP6LBUEjPudTjw"), icon: ['num', 2] },
    { id: 'recent3', label: __xT("JP6LBUEjPBdTjw"), icon: ['num', 3] },
    { id: 'render', floorTarget: true, label: __xT("uoHjD6_dXhCtkIzt"), icon: 'eye' },
    { id: 'quickEdit', floorTarget: true, label: __xT("_Ha7yD"), icon: 'pencil' },
    { id: 'quickDelete', floorTarget: true, label: __xT("03teQTt-sLc"), icon: 'trash' },
    { id: 'quickPage', label: __xT("17zZIRa5TGezRQZ9rEjSba"), icon: 'fastForward' },
    { id: 'confirmReroll', label: __xT("JCnSi7-vQnYXaowF1vRnQHMk"), icon: 'restore' },
    { id: 'quickPageLeft', label: __xT("zADAeDya-1XqBI3usXT"), icon: 'fastBackward' },
    { id: 'showRange', label: __xT("xEvbkf9rY6nUlzG5ECU"), icon: 'range' },
    { id: 'rangePrev', label: __xT("zwPpQFLwZzi_7U"), icon: 'chevronLeft' },
    { id: 'rangeNext', label: __xT("zwPpQFwwZzi_7U"), icon: 'chevronRight' },
    { id: 'resetRange', label: __xT("pcd1zR9wBLO"), icon: 'restore' },
    { id: 'currentHead', floorTarget: true, label: __xT("HD-NHAuEb7DamU"), icon: 'head' },
    { id: 'currentTail', floorTarget: true, label: __xT("HD-NHAuEaCOamU"), icon: 'tail' },
    { id: 'currentFloor', label: __xT("THho_av8juFCUuri"), icon: 'hash', live: 'floor' },
    { id: 'toggleOutline', label: __xT("Mz6w7TS28tz"), icon: 'outline' },
    { id: 'swipePreview', floorTarget: true, label: __xT("wj523rNN9VkYzihvPUG4cRsV5JF_ydQT05P-c4FM6lvCGn08z2TzL4L9tUU"), icon: 'layers', requires: 'swipePreviewer' },
    { id: 'toggleCollapse', defaultTarget: 0, label: __xT("m0vbBDAxQlKzHa"), icon: 'minus' },
    { id: 'toggleOrientation', defaultTarget: 0, label: __xT("H9OpvFKREPgOoGWP2cH"), icon: 'horizontal' },
    { id: 'togglePin', floorTarget: true, label: __xT("5ldmQjFSFjO"), icon: 'pin' },
    { id: 'toggleFavPanel', label: __xT("vz7y_NFSFjO"), icon: 'note', run: 'openFavoritesManager' },
    { id: 'openFavoritesManager', label: __xT("Tc-fWuicwta"), icon: 'folder' },
    { id: 'toggleToolbar', label: __xT("5jEGogWcnmsgeuc6ouzXLa"), icon: 'eyeOff', defaultTarget: 'all' },
]);
export function toolbarTarget(ref) {
    const fallback = ref?.type === 'plugin' ? findCatalogAction(ref.id)?.defaultTarget : undefined;
    if (fallback === undefined)
        return undefined;
    const target = ref.target;
    return target === 'all' || (Number.isInteger(target) && target >= 0 && target < MAX_TOOLBARS) ? target : fallback;
}
export const ACTION_TYPES = Object.freeze({
    empty: { label: __xT("2eEJXAjh") },
    plugin: { label: __xT("fclTfE2-d7q") },
    external: { label: __xT("fbwEq7zo8klM2U") },
    qr: { label: __xT("StATUHxhdFhSrlbRwxJgs2RR") },
    script: { label: __xT("Bft17dzwCOyOSa") },
});
export function actionTypeOf(item) {
    if (item?.action)
        return item.action.type || 'plugin';
    return item?.submenu ? 'submenu' : 'empty';
}
export function actionTypeLabel(item) {
    const type = actionTypeOf(item);
    if (type === 'submenu')
        return __xT("RpdFwzqEHzcqDD");
    const label = ACTION_TYPES[type]?.label || `${type}${__xT("EQTJXAjh")}`;
    return item?.submenu ? `${label}${__xT("cf-ACNzLZBYtVCr0")}` : label;
}
const byId = new Map(ACTION_CATALOG.map(entry => [entry.id, entry]));
export function findCatalogAction(id) { return byId.get(id) || null; }
export function actionLiveKind(actionRef) {
    if (!actionRef || (actionRef.type && actionRef.type !== 'plugin'))
        return null;
    return byId.get(typeof actionRef === 'string' ? actionRef : actionRef.id)?.live || null;
}
export function formatLiveFloor(floor) {
    return Number.isInteger(floor?.id) ? String(floor.id) : __xT("vnH");
}
export function iconSvg(icon) {
    const [name, arg] = Array.isArray(icon) ? icon : [icon];
    const value = typeof name === 'string' && Object.prototype.hasOwnProperty.call(ICONS, name) ? ICONS[name] : '';
    return typeof value === 'function' ? value(arg) : value || '';
}
export function actionIconSvg(actionRef) {
    if (!actionRef || (actionRef.type && actionRef.type !== 'plugin'))
        return '';
    const entry = byId.get(typeof actionRef === 'string' ? actionRef : actionRef.id);
    if (entry)
        return iconSvg(entry.icon);
    const id = typeof actionRef === 'string' ? actionRef : actionRef.id;
    if (typeof id !== 'string' || !id.startsWith('ext-'))
        return '';
    const panel = globalThis[Symbol.for('st.chat-jumper.buttons.v1')]?.get?.(id);
    return panel ? iconSvg(panel.icon) : '';
}
