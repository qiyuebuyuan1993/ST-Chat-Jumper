import { T as __xT } from "./textTable.js?v=4.4.1";
import { normalizeRadialConfig } from "./radial-config.js?v=4.4.1";
import { readUserJson, writeUserJson } from "./user-file.js?v=4.4.1";
export const SCHEME_FILE = 'stcj-radial-schemes.json';
export const SCHEME_LIMIT = 30;
export const SCHEME_FORMAT = 'stcj-radial-schemes';
export const requiredServices = ['getRadialConfig', 'saveRadialConfig'];
const ID_RE = /^[\w-]{1,40}$/;
const label = (value, fallback) => String(value || fallback).trim().slice(0, 40) || fallback;
export function newSchemeId(prefix, existing) {
    const used = new Set(existing.map(s => s.id));
    let id;
    do
        id = prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    while (used.has(id));
    return id;
}
export function normalizeActionScheme(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.menus))
        return null;
    return { id: ID_RE.test(raw.id) ? raw.id : '', label: label(raw.label, __xT("ymrXffxSymU")), menus: normalizeRadialConfig({ menus: raw.menus }).menus };
}
export function normalizeAppearanceScheme(raw) {
    if (!raw || typeof raw !== 'object' || !raw.appearance || typeof raw.appearance !== 'object')
        return null;
    const normalized = normalizeRadialConfig({ appearance: raw.appearance, radius: raw.radius });
    return { id: ID_RE.test(raw.id) ? raw.id : '', label: label(raw.label, __xT("BonwB8xSymU")), appearance: normalized.appearance, radius: normalized.radius };
}
function normalizeList(list, normalize, prefix) {
    const out = [];
    for (const raw of Array.isArray(list) ? list : []) {
        const scheme = normalize(raw);
        if (!scheme)
            continue;
        if (!scheme.id || out.some(s => s.id === scheme.id))
            scheme.id = newSchemeId(prefix, out);
        out.push(scheme);
        if (out.length >= SCHEME_LIMIT)
            break;
    }
    return out;
}
export function normalizeSchemeLibrary(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    return { actions: normalizeList(r.actions, normalizeActionScheme, 'a'), appearances: normalizeList(r.appearances, normalizeAppearanceScheme, 'p') };
}
export function splitLegacySchemes(schemes) {
    const actions = [], appearances = [];
    for (const s of Array.isArray(schemes) ? schemes : []) {
        if (!s || typeof s !== 'object')
            continue;
        if (Array.isArray(s.menus))
            actions.push({ label: s.label, menus: s.menus });
        if (s.appearance)
            appearances.push({ label: s.label, appearance: s.appearance, radius: s.radius });
    }
    return normalizeSchemeLibrary({ actions, appearances });
}
export function mergeSchemeLibrary(base, incoming) {
    const result = normalizeSchemeLibrary(base);
    const add = normalizeSchemeLibrary(incoming);
    let added = 0, skipped = 0;
    for (const [kind, prefix] of [['actions', 'a'], ['appearances', 'p']]) {
        for (const scheme of add[kind]) {
            if (result[kind].length >= SCHEME_LIMIT) {
                skipped++;
                continue;
            }
            let name = scheme.label, n = 2;
            while (result[kind].some(s => s.label === name))
                name = `${scheme.label.slice(0, 34)} (${n++})`;
            result[kind].push({ ...scheme, id: newSchemeId(prefix, result[kind]), label: name });
            added++;
        }
    }
    return { library: result, added, skipped };
}
export function readSchemeImport(raw) {
    if (!raw || typeof raw !== 'object')
        throw new Error(__xT("1mVuARY1gpqY9DKwJsRY-5so"));
    if (raw.format === SCHEME_FORMAT || Array.isArray(raw.actions) || Array.isArray(raw.appearances))
        return normalizeSchemeLibrary(raw);
    if (Array.isArray(raw.schemes))
        return splitLegacySchemes(raw.schemes);
    throw new Error(__xT("fXpshCcEcqsz1i0u45xobw3YZT4Ngqq3WqrkxU"));
}
export function schemeExport(library, icons = []) {
    return { format: SCHEME_FORMAT, version: 1, actions: library.actions, appearances: library.appearances, icons };
}
export function createFeature({ dependencies }) {
    let library = { actions: [], appearances: [] }, loading = null, loaded = false, lastError = '';
    const listeners = new Set();
    const notify = () => listeners.forEach(fn => { try {
        fn();
    }
    catch { } });
    async function persist(next) {
        const normalized = normalizeSchemeLibrary(next);
        await writeUserJson(SCHEME_FILE, { version: 1, ...normalized }, __xT("5s02LhSSBCz"));
        library = normalized;
        loaded = true;
        lastError = '';
        notify();
        return getSchemeLibrary();
    }
    async function loadSchemeLibrary(force = false) {
        if (loaded && !force)
            return getSchemeLibrary();
        if (loading && !force)
            return loading;
        loading = (async () => {
            try {
                library = normalizeSchemeLibrary(await readUserJson(SCHEME_FILE, __xT("5s02LhSSBCz")));
                loaded = true;
                lastError = '';
                const config = dependencies.getRadialConfig();
                if (config.schemes.length) {
                    await persist(mergeSchemeLibrary(library, splitLegacySchemes(config.schemes)).library);
                    dependencies.saveRadialConfig({ ...dependencies.getRadialConfig(), schemes: [] });
                }
            }
            catch (error) {
                lastError = error.message || String(error);
            }
            finally {
                loading = null;
                notify();
            }
            return getSchemeLibrary();
        })();
        return loading;
    }
    function getSchemeLibrary() { return JSON.parse(JSON.stringify(library)); }
    function saveSchemeLibrary(next) { return persist(next); }
    function onSchemeLibraryChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
    function schemeLibraryStatus() { return { loaded, error: lastError, actions: library.actions.length, appearances: library.appearances.length }; }
    return { loadSchemeLibrary, saveSchemeLibrary, getSchemeLibrary, onSchemeLibraryChange, schemeLibraryStatus };
}
