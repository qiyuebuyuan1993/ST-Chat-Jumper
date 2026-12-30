function viewport(scroll) {
    const rect = scroll.getBoundingClientRect();
    const visual = window.visualViewport;
    const top = visual?.offsetTop || 0;
    const bottom = top + (visual?.height || window.innerHeight || rect.bottom);
    const scale = scroll.offsetHeight && rect.height ? rect.height / scroll.offsetHeight : 1;
    const inner = rect.top + (scroll.clientTop || 0) * scale;
    const end = scroll.clientHeight ? inner + scroll.clientHeight * scale : rect.bottom;
    return { top: Math.max(top, inner), bottom: Math.min(bottom, end), scale };
}
function firstVisible(rows, top) {
    let low = 0, high = rows.length;
    while (low < high) {
        const mid = (low + high) >> 1;
        let i = mid, box;
        for (; i < high; i++) {
            box = rows[i].getBoundingClientRect();
            if (box.bottom > box.top)
                break;
        }
        if (i === high || box.bottom > top)
            high = mid;
        else
            low = i + 1;
    }
    return low;
}
export function measureReadingFloor(chat, scroll, explicitRow = null) {
    if (!chat || !scroll)
        return null;
    const vp = viewport(scroll);
    if (!(vp.bottom > vp.top))
        return null;
    if (explicitRow) {
        if (explicitRow.parentElement !== chat || !explicitRow.matches('.mes[mesid]'))
            return null;
        const box = explicitRow.getBoundingClientRect();
        return box.bottom > box.top ? { row: explicitRow, scroll, vp, box } : null;
    }
    const rows = chat.children;
    const center = (vp.top + vp.bottom) / 2;
    const rect = chat.getBoundingClientRect?.();
    if (rect && document.elementFromPoint) {
        const row = document.elementFromPoint(rect.left + rect.width / 2, center)?.closest?.('#chat > .mes[mesid]');
        if (row?.parentElement === chat && /^(0|[1-9]\d*)$/.test(row.getAttribute('mesid'))) {
            const box = row.getBoundingClientRect();
            const height = Math.min(box.bottom, vp.bottom) - Math.max(box.top, vp.top);
            if (height * 2 > vp.bottom - vp.top + 0.5) {
                return { row, id: Number(row.getAttribute('mesid')), scroll, vp, box };
            }
        }
    }
    let best = null;
    for (let i = firstVisible(rows, vp.top); i < rows.length; i++) {
        const row = rows[i], box = row.getBoundingClientRect();
        if (box.bottom <= box.top)
            continue;
        if (box.top >= vp.bottom)
            break;
        if (box.bottom <= vp.top || !row.matches('.mes[mesid]'))
            continue;
        const raw = row.getAttribute('mesid');
        if (!/^(0|[1-9]\d*)$/.test(raw))
            continue;
        const start = Math.max(box.top, vp.top), end = Math.min(box.bottom, vp.bottom);
        const height = end - start;
        const distance = Math.abs((start + end) / 2 - center);
        if (!best || height > best.height + 0.5 ||
            (Math.abs(height - best.height) <= 0.5 && distance < best.distance)) {
            best = { row, id: Number(raw), height, distance, scroll, vp, box };
        }
        if (end >= vp.bottom || best.height > vp.bottom - end + 0.5)
            break;
    }
    return best;
}
