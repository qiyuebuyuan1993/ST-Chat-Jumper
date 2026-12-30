import { R as __xR } from "./textTable.js?v=4.5.1";
import * as constants from "./constants.js?v=4.5.1";
export const requiredServices = [
    "clamp",
    "getCurrentChatId",
    "getHostContext",
    "getMessageElement",
    "isChatFrame",
    "getMessageTextContainer"
];
export function createFeature({ state, dependencies }) {
    function getSelectionContextInElement(containerEl, env) {
        try {
            const win = env?.win || window;
            const doc = env?.doc || document;
            const sel = win.getSelection?.();
            if (!sel || sel.rangeCount <= 0 || sel.isCollapsed)
                return null;
            const range = sel.getRangeAt(0);
            if (!containerEl.contains(range.commonAncestorContainer))
                return null;
            const fullRange = doc.createRange();
            fullRange.selectNodeContents(containerEl);
            const displayText = fullRange.toString();
            const preStart = doc.createRange();
            preStart.selectNodeContents(containerEl);
            preStart.setEnd(range.startContainer, range.startOffset);
            const start = preStart.toString().length;
            const preEnd = doc.createRange();
            preEnd.selectNodeContents(containerEl);
            preEnd.setEnd(range.endContainer, range.endOffset);
            const end = preEnd.toString().length;
            const selectedText = range.toString();
            const before = displayText.slice(Math.max(0, start - 60), start);
            const after = displayText.slice(end, end + 60);
            return { selectedText, before, after, displayText, start, end };
        }
        catch {
            return null;
        }
    }
    const MESSAGE = '#chat .mes[mesid]';
    const CONTROL = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]';
    function captureFloorTarget(mesEl, selectionCtx = null, frame = null, container = null) {
        const id = mesEl?.getAttribute('mesid');
        if (!/^(0|[1-9]\d*)$/.test(id))
            return null;
        const mesId = Number(id);
        const message = dependencies.getHostContext()?.chat?.[mesId];
        return { mesEl, mesId, selectionCtx,
            source: { chatId: dependencies.getCurrentChatId(), message, text: message?.mes, swipe: message?.swipe_id, frame, container },
        };
    }
    function getSelectionInfo() {
        try {
            const active = document.activeElement;
            const frame = dependencies.isChatFrame(active) ? active : null;
            if (!frame && active?.tagName === 'IFRAME')
                return null;
            const doc = frame ? frame.contentDocument : document;
            const win = frame ? frame.contentWindow : window;
            if (!doc || !win || doc.activeElement?.closest?.(CONTROL))
                return null;
            const sel = win.getSelection?.();
            if (sel?.rangeCount !== 1 || sel.isCollapsed)
                return null;
            const range = sel.getRangeAt(0);
            const node = range.commonAncestorContainer;
            const el = node.nodeType === 1 ? node : node.parentElement;
            if (el?.closest(CONTROL) || el?.closest('button'))
                return null;
            const mesEl = (frame || el)?.closest(MESSAGE);
            if (!mesEl)
                return null;
            const container = frame ? doc.body : dependencies.getMessageTextContainer(mesEl);
            const selectionCtx = getSelectionContextInElement(container, { win, doc });
            if (!selectionCtx?.selectedText.trim())
                return null;
            return captureFloorTarget(mesEl, selectionCtx, frame, container);
        }
        catch {
            return null;
        }
    }
    function isSelectionCurrent({ mesEl, mesId, selectionCtx, source }) {
        try {
            const { frame, container, message } = source;
            if (source.chatId !== dependencies.getCurrentChatId() || !mesEl.isConnected ||
                dependencies.getMessageElement(mesId) !== mesEl || dependencies.getHostContext()?.chat?.[mesId] !== message ||
                message?.mes !== source.text || message?.swipe_id !== source.swipe)
                return false;
            if (!selectionCtx)
                return !!message;
            if (frame) {
                if (frame.closest(MESSAGE) !== mesEl || frame.contentDocument?.body !== container)
                    return false;
            }
            else if (dependencies.getMessageTextContainer(mesEl) !== container)
                return false;
            return container.textContent === selectionCtx.displayText;
        }
        catch {
            return false;
        }
    }
    function normalizeAndMap(text, options) {
        const opts = {
            ignoreMarkdown: true,
            ignoreHtmlTags: false,
            treatBrAsNewline: true,
            ignorePunct: false,
            ...(options || {}),
        };
        const map = [];
        let out = '';
        let lastWasSpace = false;
        for (let i = 0; i < text.length; i++) {
            let ch = text[i];
            if (ch === '\r' || (opts.compact && /[\s\u200b\ufeff]/.test(ch)))
                continue;
            if (opts.ignoreHtmlTags && ch === '<') {
                const close = text.indexOf('>', i + 1);
                if (close !== -1 && close - i <= 200) {
                    const rawTag = text.slice(i + 1, close).trim();
                    const tagName = rawTag.replace(/^[!/\s]+/, '').split(/[\s/>]/)[0]?.toLowerCase?.() || '';
                    if (opts.treatBrAsNewline && (tagName === 'br' || tagName === 'p' || tagName === '/p' || tagName === 'div' || tagName === '/div')) {
                        if (!lastWasSpace) {
                            out += ' ';
                            map.push(i);
                            lastWasSpace = true;
                        }
                    }
                    i = close;
                    continue;
                }
            }
            if (opts.ignoreHtmlTags && ch === '&') {
                const semi = text.indexOf(';', i + 1);
                if (semi !== -1 && semi - i <= 20) {
                    const ent = text.slice(i + 1, semi);
                    let decoded = null;
                    if (ent === 'nbsp')
                        decoded = ' ';
                    else if (ent === 'lt')
                        decoded = '<';
                    else if (ent === 'gt')
                        decoded = '>';
                    else if (ent === 'amp')
                        decoded = '&';
                    else if (ent === 'quot')
                        decoded = '"';
                    else if (ent === 'apos')
                        decoded = "'";
                    else if (ent.startsWith('#x')) {
                        const code = parseInt(ent.slice(2), 16);
                        if (Number.isFinite(code))
                            decoded = String.fromCharCode(code);
                    }
                    else if (ent.startsWith('#')) {
                        const code = parseInt(ent.slice(1), 10);
                        if (Number.isFinite(code))
                            decoded = String.fromCharCode(code);
                    }
                    if (decoded != null) {
                        ch = decoded;
                        i = semi;
                    }
                }
            }
            if (opts.ignoreMarkdown && (ch === '*' || ch === '_' || ch === '~' || ch === '`'))
                continue;
            if (opts.ignorePunct) {
                try {
                    if (/\p{P}|\p{S}/u.test(ch))
                        continue;
                }
                catch {
                    if (__xR("PW5xUfAVwO9SwbsQA23qEPD9HA_Re8fy8LkiEwgRL4jtIw9SDEDaWlWVZ-MGssZbP8b9RJagVw27dADsgc_9fiEc96B9P6hO9XfGRaCf6FH-Sr0-", "").test(ch))
                        continue;
                }
            }
            if (/\s/.test(ch)) {
                if (opts.compact || lastWasSpace)
                    continue;
                ch = ' ';
                lastWasSpace = true;
            }
            else {
                lastWasSpace = false;
            }
            const lower = ch.toLowerCase();
            out += lower;
            for (let j = 0; j < lower.length; j++)
                map.push(i);
        }
        return { norm: out, map };
    }
    function locateUniqueSelection(raw, { displayText, start, end, selectedText }, patterns) {
        if (typeof raw !== 'string' || !selectedText || start < 0 || end > displayText.length ||
            displayText.slice(start, end) !== selectedText)
            return null;
        const source = normalizeAndMap(raw, { ignoreHtmlTags: true, treatBrAsNewline: false, compact: true });
        const visible = normalizeAndMap(displayText, { compact: true });
        const exact = source.norm === visible.norm;
        const ranges = [];
        let pos = 0;
        for (let i = start; i < end;) {
            const token = patterns.find(p => i + p.length <= end && displayText.startsWith(p, i));
            if (!token) {
                i++;
                continue;
            }
            while (pos < visible.map.length && visible.map[pos] < i)
                pos++;
            if (visible.map[pos] !== i)
                return null;
            const offset = exact ? pos : anchoredOffset(source.norm, visible.norm, pos, token.length);
            const from = source.map[offset];
            if (from == null || !raw.startsWith(token, from) || from < (ranges.at(-1)?.end ?? 0))
                return null;
            ranges.push({ start: from, end: from + token.length });
            i += token.length;
        }
        return ranges;
    }
    function anchoredOffset(source, visible, pos, size) {
        let result = -1;
        for (const width of [32, 16, 8, 4, 2]) {
            for (const [left, right] of [[width, width], [width, 0], [0, width]]) {
                const begin = Math.max(0, pos - left);
                const phrase = visible.slice(begin, pos + size + right);
                if (phrase.length < size + 2 || visible.indexOf(phrase) !== visible.lastIndexOf(phrase))
                    continue;
                const hit = source.indexOf(phrase);
                if (hit < 0 || hit !== source.lastIndexOf(phrase))
                    continue;
                const offset = hit + pos - begin;
                if (result !== -1 && result !== offset)
                    return -1;
                result = offset;
            }
        }
        return result;
    }
    function commonSuffixLen(a, b) {
        const n = Math.min(a.length, b.length);
        let count = 0;
        for (let i = 1; i <= n; i++) {
            if (a[a.length - i] !== b[b.length - i])
                break;
            count++;
        }
        return count;
    }
    function commonPrefixLen(a, b) {
        const n = Math.min(a.length, b.length);
        let count = 0;
        for (let i = 0; i < n; i++) {
            if (a[i] !== b[i])
                break;
            count++;
        }
        return count;
    }
    function findBestMatchInEditor(rawText, selectionCtx, options) {
        if (!rawText || !selectionCtx?.selectedText)
            return null;
        const { selectedText, before, after, start, displayText } = selectionCtx;
        const displayLen = (displayText?.length || 0);
        const expectedRatio = typeof options?.expectedRatioOverride === 'number' && Number.isFinite(options.expectedRatioOverride)
            ? dependencies.clamp(options.expectedRatioOverride, 0, 1)
            : (displayLen > 0 ? dependencies.clamp(start / displayLen, 0, 1) : 0);
        const { norm: rawNorm, map: rawMap } = normalizeAndMap(String(rawText), options);
        const { norm: selNorm } = normalizeAndMap(String(selectedText), options);
        const { norm: beforeNorm } = normalizeAndMap(String(before || ''), options);
        const { norm: afterNorm } = normalizeAndMap(String(after || ''), options);
        if (!selNorm)
            return null;
        const indices = [];
        for (let idx = rawNorm.indexOf(selNorm); idx !== -1; idx = rawNorm.indexOf(selNorm, idx + 1)) {
            indices.push(idx);
            if (indices.length > 200)
                break;
        }
        if (!indices.length)
            return null;
        const expected = Math.round(rawNorm.length * expectedRatio);
        let best = { idx: indices[0], score: -Infinity };
        for (const idx of indices) {
            const left = rawNorm.slice(Math.max(0, idx - beforeNorm.length), idx);
            const right = rawNorm.slice(idx + selNorm.length, idx + selNorm.length + afterNorm.length);
            const scoreBefore = commonSuffixLen(left, beforeNorm);
            const scoreAfter = commonPrefixLen(right, afterNorm);
            const posPenalty = Math.abs(idx - expected) * 0.02;
            const score = scoreBefore + scoreAfter - posPenalty;
            if (score > best.score)
                best = { idx, score };
        }
        const startNorm = best.idx;
        const endNorm = best.idx + selNorm.length - 1;
        if (startNorm < 0 || endNorm >= rawMap.length)
            return null;
        const rawStart = rawMap[startNorm];
        const rawEnd = rawMap[endNorm] + 1;
        if (!Number.isFinite(rawStart) || !Number.isFinite(rawEnd) || rawEnd <= rawStart)
            return null;
        return { start: rawStart, end: rawEnd, score: best.score };
    }
    function computeMatchWithFallbacks(text, selectionCtx, extra) {
        if (!text || !selectionCtx?.selectedText)
            return null;
        const expectedRatioOverride = extra?.expectedRatioOverride;
        let match = findBestMatchInEditor(text, selectionCtx, {
            ignoreMarkdown: true,
            ignorePunct: false,
            expectedRatioOverride,
        });
        if (!match) {
            match = findBestMatchInEditor(text, selectionCtx, {
                ignoreMarkdown: true,
                ignoreHtmlTags: true,
                ignorePunct: false,
                expectedRatioOverride,
            });
        }
        if (!match) {
            match = findBestMatchInEditor(text, selectionCtx, {
                ignoreMarkdown: true,
                ignoreHtmlTags: true,
                ignorePunct: true,
                expectedRatioOverride,
            });
        }
        return match;
    }
    function pickBetterMatch(a, b) {
        if (!a)
            return b;
        if (!b)
            return a;
        const sa = typeof a.score === 'number' ? a.score : -Infinity;
        const sb = typeof b.score === 'number' ? b.score : -Infinity;
        return sb > sa ? b : a;
    }
    function mapMatchToTextarea(textareaText, otherText, otherMatch) {
        if (!textareaText || !otherText || !otherMatch)
            return null;
        if (textareaText === otherText)
            return otherMatch;
        try {
            const needle = otherText.slice(otherMatch.start, otherMatch.end);
            if (!needle)
                return null;
            const first = textareaText.indexOf(needle);
            if (first !== -1) {
                const second = textareaText.indexOf(needle, first + needle.length);
                if (second === -1) {
                    return { start: first, end: first + needle.length, score: otherMatch.score };
                }
            }
            const before = otherText.slice(Math.max(0, otherMatch.start - 60), otherMatch.start);
            const after = otherText.slice(otherMatch.end, otherMatch.end + 60);
            const pseudo = {
                selectedText: needle,
                before,
                after,
                displayText: otherText,
                start: otherMatch.start,
                end: otherMatch.end,
            };
            const ratio = otherText.length > 0 ? dependencies.clamp(otherMatch.start / otherText.length, 0, 1) : 0;
            return computeMatchWithFallbacks(textareaText, pseudo, { expectedRatioOverride: ratio });
        }
        catch {
            return null;
        }
    }
    function computeBestMatchForTextarea(textareaText, ctxText, selectionCtx) {
        if (!textareaText || !selectionCtx?.selectedText)
            return null;
        const base = computeMatchWithFallbacks(textareaText, selectionCtx, null);
        let best = base;
        if (ctxText) {
            const ctxMatch = computeMatchWithFallbacks(ctxText, selectionCtx, null);
            if (ctxMatch) {
                const ratio = ctxText.length > 0 ? dependencies.clamp(ctxMatch.start / ctxText.length, 0, 1) : 0;
                const adjusted = computeMatchWithFallbacks(textareaText, selectionCtx, { expectedRatioOverride: ratio });
                best = pickBetterMatch(best, adjusted);
                try {
                    const needle = ctxText.slice(ctxMatch.start, ctxMatch.end);
                    const before = ctxText.slice(Math.max(0, ctxMatch.start - 60), ctxMatch.start);
                    const after = ctxText.slice(ctxMatch.end, ctxMatch.end + 60);
                    const ctxDrivenCtx = {
                        selectedText: needle,
                        before,
                        after,
                        displayText: ctxText,
                        start: ctxMatch.start,
                        end: ctxMatch.end,
                    };
                    const ctxDriven = computeMatchWithFallbacks(textareaText, ctxDrivenCtx, { expectedRatioOverride: ratio });
                    best = pickBetterMatch(best, ctxDriven);
                }
                catch {
                }
                if (!best) {
                    const mapped = mapMatchToTextarea(textareaText, ctxText, ctxMatch);
                    if (mapped)
                        best = mapped;
                }
            }
        }
        return best;
    }
    return { captureFloorTarget, getSelectionContextInElement, getSelectionInfo, isSelectionCurrent, locateUniqueSelection, normalizeAndMap, commonSuffixLen, commonPrefixLen, findBestMatchInEditor, computeMatchWithFallbacks, pickBetterMatch, mapMatchToTextarea, computeBestMatchForTextarea };
}
