import { T as __xT } from "./textTable.js?v=4.3.3";
export const PRIMARY_COUNTS = [4, 8, 12];
const copy = value => JSON.parse(JSON.stringify(value));
export function selectedChild(config, index) {
    const parent = config.menus.find(m => m.id === 'main')?.items[index];
    return config.menus.find(m => m.id !== 'main' && m.id === parent?.submenu) || null;
}
export function archivedChildren(config) {
    const used = new Set(config.menus.find(m => m.id === 'main')?.items.map(i => i.submenu));
    return config.menus.filter(m => m.id !== 'main' && !used.has(m.id));
}
function nextId(config) {
    if (config.menus.length >= 17)
        throw new Error(__xT("kOFgVMJLjfhFsx5abfh78htws97y7m3KtWvibQW1-BQ1Wu6DC7SROuwwl9-Kay6kJ1H"));
    let n = 1;
    while (config.menus.some(m => m.id === `child-${n}`))
        n++;
    return `child-${n}`;
}
export const blankCell = () => ({ label: __xT("XEcUc9_x"), showLabel: false });
export function clearCell(item) {
    for (const key of Object.keys(item))
        if (key !== 'submenu')
            delete item[key];
    Object.assign(item, blankCell());
}
export function ownChild(config, index) {
    const main = config.menus.find(m => m.id === 'main'), parent = main?.items[index];
    if (!parent)
        throw new Error(__xT("xLtEXNRHL3z_UEL8WqEZma"));
    let child = selectedChild(config, index);
    if (!child)
        throw new Error(__xT("jPrJYtq7xLJNMWdfzOYZkXSHVZU"));
    if (main.items.filter(i => i.submenu === child.id).length > 1) {
        child = { ...copy(child), id: nextId(config) };
        config.menus.push(child);
        parent.submenu = child.id;
    }
    return child;
}
export function addChild(config, index, archiveId = null) {
    const parent = config.menus.find(m => m.id === 'main')?.items[index];
    if (!parent)
        throw new Error(__xT("xLtEXNRHL3z_UEL8WqEZma"));
    let child = selectedChild(config, index);
    if (child) {
        if (child.items.length >= 12)
            throw new Error(__xT("aXLUBZRGhnY8gl-bU2OU8fhuAkVCfw"));
        child = ownChild(config, index);
        child.items.push(blankCell());
        return child;
    }
    const archived = archiveId && archivedChildren(config).find(m => m.id === archiveId);
    if (archiveId && !archived)
        throw new Error(__xT("KlQ4UU96Vc7pUJuemWn5ww"));
    child = archived || { id: nextId(config), label: __xT("k2uR-E2-d7q"), appearance: null, items: [blankCell()] };
    if (!archived)
        config.menus.push(child);
    parent.submenu = child.id;
    return child;
}
export function removeChild(config, index, subIndex) {
    const child = ownChild(config, index);
    child.items.splice(subIndex, 1);
    if (child.items.length)
        return child;
    delete config.menus.find(m => m.id === 'main').items[index].submenu;
    config.menus = config.menus.filter(m => m !== child);
    return null;
}
function replaceContent(item, next) {
    const binding = item.submenu;
    for (const key of Object.keys(item))
        delete item[key];
    Object.assign(item, next);
    if (binding)
        item.submenu = binding;
}
const contentOf = item => { const { submenu, ...rest } = copy(item); return rest; };
export function swapCells(config, from, to, link = true) {
    const main = config.menus.find(m => m.id === 'main');
    const menuOf = cell => cell.tier === 'sub' ? ownChild(config, cell.parent) : main;
    const fromMenu = menuOf(from), toMenu = menuOf(to);
    const a = fromMenu.items[from.index], b = toMenu.items[to.index];
    if (!a || !b || a === b)
        return false;
    if (fromMenu === toMenu && (from.tier === 'sub' || link))
        return swapSlots(fromMenu.items, from.index, to.index);
    const next = contentOf(b);
    replaceContent(b, contentOf(a));
    replaceContent(a, next);
    return true;
}
export function resizePrimary(config, count) {
    if (!PRIMARY_COUNTS.includes(count))
        throw new Error(__xT("mEIfFfNffGW8T6i4tDUK1BNaDUIwaXbaTFB"));
    const main = config.menus.find(m => m.id === 'main');
    main.items = Array.from({ length: count }, (_, i) => main.items[i] || { label: `${__xT("hWWFlJLn")}${i + 1}` });
}
export function swapSlots(items, from, to) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= items.length || to >= items.length || from === to)
        return false;
    [items[from], items[to]] = [items[to], items[from]];
    return true;
}
export function affectedByShrink(config, count) {
    const main = config.menus.find(m => m.id === 'main');
    return main.items.slice(count).map((item, i) => {
        const child = selectedChild(config, count + i);
        return `${__xT("6sFHDw")}${count + i + 1}${__xT("EQSYUTT-")}${item.label}${__xT("WaH")}${child ? `${__xT("hBL")}${child.items.length}${__xT("cssavsOwsOG0VMT8qv2ToYtfPC_Bpw")}` : item.action ? __xT("b9h-nPQq1q7QV6R9") : __xT("LtAZ-zqEHzo-Ua")}`;
    });
}
