import { T as __xT } from "./textTable.js?v=4.3.3";
import { ICONS } from "./constants.js?v=4.3.3";
export const ICON_PATHS = Object.freeze({
    star: [__xT("WCJrtw"), 'M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z'],
    heart: [__xT("TzIGKD"), 'M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z'],
    bookmark: [__xT("p3KMiD"), 'M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z'],
    folder: [__xT("jqpsl5pc"), 'M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z'],
    search: [__xT("WlxQZU"), 'M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z'],
    tune: [__xT("HKukUa"), 'M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z'],
    refresh: [__xT("jtVcCU"), 'M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z'],
    bolt: [__xT("9S288U"), 'M11,15H6L13,1V9H18L11,23V15Z'],
    chat: [__xT("J2nNYD"), 'M20,2H4A2,2 0 0,0 2,4V22L6,18H20A2,2 0 0,0 22,16V4A2,2 0 0,0 20,2Z'],
    copy: [__xT("32QiOa"), 'M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z'],
    clipboard: [__xT("xrhkCPvd"), 'M19,3H14.82C14.4,1.84 13.3,1 12,1C10.7,1 9.6,1.84 9.18,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M12,3A1,1 0 0,1 13,4A1,1 0 0,1 12,5A1,1 0 0,1 11,4A1,1 0 0,1 12,3Z'],
    undo: [__xT("AlxsIU"), 'M12.5,8C9.85,8 7.45,8.97 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z'],
    redo: [__xT("mJG9Ow"), 'M18.4,10.6C16.55,8.97 14.15,8 11.5,8C6.85,8 2.92,11.03 1.53,15.22L3.9,16C4.95,12.81 7.96,10.5 11.5,10.5C13.46,10.5 15.23,11.22 16.62,12.38L13,16H22V7L18.4,10.6Z'],
    play: [__xT("y7xMCU"), 'M8,5.14V19.14L19,12.14L8,5.14Z'],
    pause: [__xT("svgLOw"), 'M14,19H18V5H14M6,19H10V5H6V19Z'],
    upload: [__xT("Q3MHPD"), 'M9,16V10H5L12,3L19,10H15V16H9M5,20V18H19V20H5Z'],
    download: [__xT("QoKRyD"), 'M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z'],
    eye: [__xT("4s008D"), 'M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z'],
    lock: [__xT("Btu"), 'M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z'],
    trash: [__xT("T1tUr0el"), 'M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z'],
    plus: [__xT("UkIZOD"), 'M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z'],
    minus: [__xT("mtlZOD"), 'M19,13H5V11H19V13Z'],
    check: [__xT("J2nMOa"), 'M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z'],
    close: [__xT("22AZOD"), 'M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z'],
    home: [__xT("SoK8dw"), 'M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z'],
    tag: [__xT("vCWMiD"), 'M5.5,7A1.5,1.5 0 0,1 4,5.5A1.5,1.5 0 0,1 5.5,4A1.5,1.5 0 0,1 7,5.5A1.5,1.5 0 0,1 5.5,7M21.41,11.58L12.41,2.58C12.05,2.22 11.55,2 11,2H4C2.89,2 2,2.89 2,4V11C2,11.55 2.22,12.05 2.59,12.41L11.58,21.41C11.95,21.77 12.45,22 13,22C13.55,22 14.05,21.77 14.41,21.41L21.41,14.41C21.78,14.05 22,13.55 22,13C22,12.44 21.77,11.94 21.41,11.58Z'],
    flag: [__xT("fC2LKa"), 'M14.4,6L14,4H5V21H7V14H12.6L13,16H20V6H14.4Z'],
    clock: [__xT("NvzgIw"), 'M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M16.2,16.2L11,13V7H12.5V12.2L17,14.9L16.2,16.2Z'],
    bulb: [__xT("Pcevow"), 'M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z'],
    wand: [__xT("8d6xCD"), 'M7.5,5.6L5,7L6.4,4.5L5,2L7.5,3.4L10,2L8.6,4.5L10,7L7.5,5.6M19.5,15.4L22,14L20.6,16.5L22,19L19.5,17.6L17,19L18.4,16.5L17,14L19.5,15.4M22,2L20.6,4.5L22,7L19.5,5.6L17,7L18.4,4.5L17,2L19.5,3.4L22,2M13.34,12.78L15.78,10.34L13.66,8.22L11.22,10.66L13.34,12.78M14.37,7.29L16.71,9.63C17.1,10 17.1,10.65 16.71,11.04L5.04,22.71C4.65,23.1 4,23.1 3.63,22.71L1.29,20.37C0.9,20 0.9,19.35 1.29,18.96L12.96,7.29C13.35,6.9 14,6.9 14.37,7.29Z'],
    grid: [__xT("uzbOtw"), 'M3,3H11V11H3Z M13,3H21V11H13Z M3,13H11V21H3Z M13,13H21V21H13Z'],
    save: [__xT("1mPwMD"), 'M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z'],
    send: [__xT("q2YlVw"), 'M2,21L23,12L2,3V10L17,12L2,14V21Z'],
    user: [__xT("Fs2Zca"), 'M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z'],
    image: [__xT("gQgrua"), 'M8.5,13.5L11,16.5L14.5,12L19,18H5M21,19V5C21,3.89 20.1,3 19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19Z'],
    music: [__xT("LM0zPa"), 'M12,3V13.55C11.41,13.21 10.73,13 10,13A4,4 0 0,0 6,17A4,4 0 0,0 10,21A4,4 0 0,0 14,17V7H18V3H12Z'],
});
const TOOLBAR_ICON_LABELS = Object.freeze({
    chevronUp: __xT("dXq0VgIc"), chevronDown: __xT("dxq0VgIc"), chevronLeft: __xT("8rw0VgIc"), chevronRight: __xT("c1H0VgIc"), fastBackward: __xT("9tbsVw"), fastForward: __xT("9tp0yD"),
    head: __xT("jkvDVw"), tail: __xT("4Q8DVw"), pin: __xT("XQ6IPD"), folder: __xT("lEppoKpc"), pencil: __xT("7JxqiD"), trash: __xT("Dk5BIa"), range: __xT("SQAuIU"), restore: __xT("avXIMU"),
    note: __xT("5oPMiD"), minus: __xT("jvmZyU"), horizontal: __xT("FvS7Rw"), vertical: __xT("IzM7Rw"), eyeOff: __xT("EdN5AU"), more: __xT("NlJ9MU"), check: __xT("GkFzca"), warning: __xT("p46YRw"), arrowUpRight: __xT("_QvMIw"),
});
export const ICON_PATH_MAX = 4000;
const PATH_RE = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,+\-\s]+$/;
export const USER_ICON_PATH_MAX = 20000;
export const USER_ICON_ID_RE = /^user:[a-z0-9_-]{1,40}$/;
export function sanitizeIconPath(value, max = ICON_PATH_MAX) {
    if (typeof value !== 'string')
        return '';
    const d = value.trim().replace(/\s+/g, ' ');
    return d && d.length <= max && PATH_RE.test(d) && /^[Mm]/.test(d) ? d : '';
}
export function sanitizeViewBox(value) {
    const parts = String(value ?? '').trim().split(/[\s,]+/).map(Number);
    if (parts.length !== 4 || !parts.every(Number.isFinite) || parts[2] <= 0 || parts[3] <= 0)
        return '0 0 24 24';
    return parts.map(n => +n.toFixed(3)).join(' ');
}
export function normalizeUserIcon(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !/^[a-z0-9_-]{1,40}$/.test(raw.id))
        return null;
    const d = sanitizeIconPath(raw.d, USER_ICON_PATH_MAX);
    if (!d)
        return null;
    const icon = { id: raw.id, name: String(raw.name || raw.id).slice(0, 40), d, viewBox: sanitizeViewBox(raw.viewBox), mode: raw.mode === 'stroke' ? 'stroke' : 'fill' };
    if (icon.mode === 'stroke')
        icon.strokeWidth = Math.min(8, Math.max(.25, Number(raw.strokeWidth) || 2));
    return icon;
}
const userIcons = new Map();
export function setUserIcons(list) { userIcons.clear(); for (const raw of Array.isArray(list) ? list : []) {
    const icon = normalizeUserIcon(raw);
    if (icon && !userIcons.has(icon.id))
        userIcons.set(icon.id, icon);
} }
export function getUserIcons() { return [...userIcons.values()]; }
export function getUserIcon(id) { return userIcons.get(String(id || '').replace(/^user:/, '')) || null; }
export function listIconChoices() {
    const lib = Object.entries(ICON_PATHS).map(([id, [label]]) => ({ id: `lib:${id}`, label, group: __xT("hSXD8U") }));
    const tb = Object.entries(TOOLBAR_ICON_LABELS).filter(([id]) => typeof ICONS[id] === 'string').map(([id, label]) => ({ id: `tb:${id}`, label, group: __xT("qvAiPa") }));
    return [...getUserIcons().map(i => ({ id: `user:${i.id}`, label: i.name, group: __xT("_sEJ0lYNw3U") })), ...tb, ...lib];
}
export function iconLabel(id) {
    return listIconChoices().find(c => c.id === id)?.label || (USER_ICON_ID_RE.test(String(id)) ? __xT("DQsPEPRhTa-BW9ohJ2BofcEf") : '');
}
export function isIconId(id) {
    if (typeof id !== 'string')
        return false;
    if (USER_ICON_ID_RE.test(id))
        return true;
    const [kind, name] = id.split(':');
    if (kind === 'lib')
        return Object.prototype.hasOwnProperty.call(ICON_PATHS, name);
    if (kind === 'tb')
        return Object.prototype.hasOwnProperty.call(TOOLBAR_ICON_LABELS, name) && typeof ICONS[name] === 'string';
    return false;
}
export function resolveIconSource(item) {
    const path = sanitizeIconPath(item?.iconPath);
    if (path)
        return { path };
    if (isIconId(item?.iconId)) {
        if (item.iconId.startsWith('user:')) {
            const icon = getUserIcon(item.iconId);
            return icon ? { path: icon.d, viewBox: icon.viewBox, mode: icon.mode, strokeWidth: icon.strokeWidth } : null;
        }
        const [kind, name] = item.iconId.split(':');
        return kind === 'lib' ? { path: ICON_PATHS[name][1] } : { markup: ICONS[name] };
    }
    return null;
}
const num = v => { const n = Number.parseFloat(v); return Number.isFinite(n) ? n : 0; };
const f = n => +n.toFixed(3);
function shapeToPath(el) {
    const a = name => el.getAttribute(name);
    switch (el.localName) {
        case 'path': return a('d') || '';
        case 'rect': {
            const x = num(a('x')), y = num(a('y')), w = num(a('width')), h = num(a('height'));
            return w > 0 && h > 0 ? `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z` : '';
        }
        case 'circle':
        case 'ellipse': {
            const cx = num(a('cx')), cy = num(a('cy')), rx = el.localName === 'circle' ? num(a('r')) : num(a('rx')), ry = el.localName === 'circle' ? rx : num(a('ry'));
            return rx > 0 && ry > 0 ? `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx - rx)} ${f(cy)}Z` : '';
        }
        case 'line': return `M${f(num(a('x1')))} ${f(num(a('y1')))}L${f(num(a('x2')))} ${f(num(a('y2')))}`;
        case 'polyline':
        case 'polygon': {
            const pts = String(a('points') || '').trim().split(/[\s,]+/).map(Number);
            if (pts.length < 4 || pts.some(n => !Number.isFinite(n)))
                return '';
            let d = `M${f(pts[0])} ${f(pts[1])}`;
            for (let i = 2; i + 1 < pts.length; i += 2)
                d += `L${f(pts[i])} ${f(pts[i + 1])}`;
            return el.localName === 'polygon' ? d + 'Z' : d;
        }
        default: return '';
    }
}
const SHAPES = 'path,rect,circle,ellipse,line,polyline,polygon';
export function svgTextToIcon(text, parser, name = __xT("Bft17dzwUC11jU")) {
    if (typeof text !== 'string' || !text.trim())
        throw new Error(__xT("sH-TfI9erts"));
    if (text.length > 300000)
        throw new Error(__xT("eYu-xpp00ZqQVZJYi4DBHCDBnywWnWR-"));
    const trimmed = text.trim();
    if (!trimmed.startsWith('<')) {
        const d = sanitizeIconPath(trimmed, USER_ICON_PATH_MAX);
        if (!d)
            throw new Error(__xT("QcCpjvdHbktc4Y4tXSI5BeCk0JFIydQT5YXghC4UI-xLqwbvuhfP55fKjjB"));
        return { icon: { name, d, viewBox: '0 0 24 24', mode: 'fill' }, warnings: [] };
    }
    const doc = parser.parseFromString(trimmed, 'image/svg+xml');
    const root = doc.documentElement;
    if (!root || root.localName !== 'svg' || doc.getElementsByTagName('parsererror').length)
        throw new Error(__xT("2SIH5NsOlCs3tAseFgnlHiuBjy06cOT1"));
    const warnings = [];
    let viewBox = root.getAttribute('viewBox');
    if (!viewBox) {
        const w = num(root.getAttribute('width')), h = num(root.getAttribute('height'));
        viewBox = w > 0 && h > 0 ? `0 0 ${w} ${h}` : '0 0 24 24';
    }
    const parts = [];
    let skipped = 0, strokeHint = null;
    for (const el of root.querySelectorAll(SHAPES)) {
        if (el.closest('defs,clipPath,mask,symbol,pattern,marker'))
            continue;
        if (el.getAttribute('transform') || el.closest('[transform]') !== null && el.closest('[transform]') !== el) {
            skipped++;
            continue;
        }
        const d = shapeToPath(el);
        if (!d)
            continue;
        parts.push(d);
        if (strokeHint === null) {
            const fill = el.getAttribute('fill') ?? el.closest('[fill]')?.getAttribute('fill');
            const stroke = el.getAttribute('stroke') ?? el.closest('[stroke]')?.getAttribute('stroke');
            const width = el.getAttribute('stroke-width') ?? el.closest('[stroke-width]')?.getAttribute('stroke-width');
            strokeHint = fill === 'none' && stroke && stroke !== 'none' ? { strokeWidth: num(width) || 2 } : false;
        }
    }
    if (skipped)
        warnings.push(`${__xT("NopW7whM7fD")}${skipped}${__xT("SfXu80iSl6C0BdbXCene2rG2oqP7XrRPFr5qT_Kf-0QCoD")}`);
    const d = sanitizeIconPath(parts.join(' '), USER_ICON_PATH_MAX);
    if (!d)
        throw new Error(parts.length ? __xT("FkGyllPqVdkCZAj7RPzapQjrEVsPK7TQ") : __xT("zxc062EvhOlDyCa53CNhPGe0LQL57w"));
    const icon = { name, d, viewBox: sanitizeViewBox(viewBox), mode: strokeHint ? 'stroke' : 'fill' };
    if (strokeHint)
        icon.strokeWidth = Math.min(8, Math.max(.25, strokeHint.strokeWidth));
    return { icon, warnings };
}
