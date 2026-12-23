export const requiredServices = [];
const CHAT_FRAME_SELECTOR = '#chat .mes[mesid] iframe';
export function createFeature() {
    const subscriptions = new Set();
    const frames = new Map();
    let chat = null, observer = null;
    function isChatFrame(el) {
        return el?.tagName === 'IFRAME' && !!el.matches?.(CHAT_FRAME_SELECTOR);
    }
    function getChatFrames() {
        return [...(document.querySelectorAll?.(CHAT_FRAME_SELECTOR) || [])];
    }
    function surfaceInput(event, frame) {
        let x = event.clientX, y = event.clientY;
        if (frame && Number.isFinite(x) && Number.isFinite(y)) {
            const rect = frame.getBoundingClientRect();
            const sx = frame.offsetWidth ? rect.width / frame.offsetWidth : 1;
            const sy = frame.offsetHeight ? rect.height / frame.offsetHeight : 1;
            x = rect.left + (frame.clientLeft + x) * sx;
            y = rect.top + (frame.clientTop + y) * sy;
        }
        return { event, frame, target: frame || event.target, innerTarget: event.target, x, y };
    }
    function mount(sub, doc, frame) { sub.cleanups.set(doc, sub.bind(doc, frame)); }
    function unmount(sub, doc) {
        const cleanup = sub.cleanups.get(doc);
        if (!cleanup)
            return;
        sub.cleanups.delete(doc);
        try {
            cleanup();
        }
        catch { }
    }
    function bindFrame(frame) {
        let doc = null;
        try {
            doc = frame.contentDocument;
        }
        catch {
            doc = null;
        }
        const previous = frames.get(frame) || null;
        if (previous === doc)
            return;
        if (previous)
            for (const sub of subscriptions)
                unmount(sub, previous);
        frames.set(frame, doc);
        if (doc)
            for (const sub of subscriptions)
                mount(sub, doc, frame);
    }
    function onFrameLoad(event) { bindFrame(event.currentTarget); }
    function trackFrame(frame) {
        if (frames.has(frame) || !isChatFrame(frame))
            return;
        frames.set(frame, null);
        frame.addEventListener('load', onFrameLoad);
        bindFrame(frame);
    }
    function untrackFrame(frame) {
        const doc = frames.get(frame);
        if (doc)
            for (const sub of subscriptions)
                unmount(sub, doc);
        frame.removeEventListener('load', onFrameLoad);
        frames.delete(frame);
    }
    function scan(node) {
        if (node?.nodeType !== 1)
            return;
        if (node.tagName === 'IFRAME')
            trackFrame(node);
        else
            node.querySelectorAll('iframe').forEach(trackFrame);
    }
    function stopObserving() {
        observer?.disconnect();
        observer = null;
        chat = null;
        for (const frame of [...frames.keys()])
            untrackFrame(frame);
    }
    function ensureObserving() {
        const current = document.getElementById?.('chat') || null;
        if (current === chat && (observer || !current))
            return;
        stopObserving();
        chat = current;
        if (!chat || typeof MutationObserver !== 'function')
            return;
        observer = new MutationObserver(records => {
            let removed = false;
            for (const record of records) {
                record.addedNodes.forEach(scan);
                if (record.removedNodes.length)
                    removed = true;
            }
            if (removed)
                for (const frame of [...frames.keys()])
                    if (!frame.isConnected)
                        untrackFrame(frame);
        });
        observer.observe(chat, { childList: true, subtree: true });
        scan(chat);
    }
    function subscribe(bind, { host }) {
        ensureObserving();
        const sub = { bind, cleanups: new Map() };
        subscriptions.add(sub);
        if (host)
            mount(sub, document, null);
        for (const [frame, doc] of frames)
            if (doc)
                mount(sub, doc, frame);
        return () => {
            if (!subscriptions.delete(sub))
                return;
            for (const doc of [...sub.cleanups.keys()])
                unmount(sub, doc);
            if (!subscriptions.size)
                stopObserving();
        };
    }
    function listenChatSurface(type, handler, options) {
        return subscribe((doc, frame) => {
            const listener = event => handler(surfaceInput(event, frame));
            doc.addEventListener(type, listener, options);
            return () => doc.removeEventListener(type, listener, options);
        }, { host: true });
    }
    function styleChatFrames(cssText) {
        return subscribe(doc => {
            const style = doc.createElement('style');
            style.textContent = cssText;
            (doc.head || doc.documentElement).append(style);
            return () => style.remove();
        }, { host: false });
    }
    return { listenChatSurface, styleChatFrames, isChatFrame, getChatFrames };
}
