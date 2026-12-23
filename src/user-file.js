import { T as __xT } from "./textTable.js?v=4.3.3";
export const USER_FILE_URL = name => `/user/files/${name}`;
const toBase64 = text => {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000)
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(binary);
};
export async function readUserJson(name, label) {
    const response = await fetch(`${USER_FILE_URL(name)}?t=${Date.now()}`, { cache: 'no-store' });
    if (response.status === 404)
        return null;
    if (!response.ok)
        throw new Error(`${__xT("JKnxOD")}${label}${__xT("WCPnCNa5u8-C067yO2_reU")}${response.status}${__xT("huL")}`);
    return response.json();
}
export async function writeUserJson(name, data, label) {
    const ctx = window.SillyTavern?.getContext?.();
    const headers = { ...(ctx?.getRequestHeaders?.() || {}), 'Content-Type': 'application/json' };
    const body = JSON.stringify({ name, data: toBase64(JSON.stringify(data, null, 1)) });
    const response = await fetch('/api/files/upload', { method: 'POST', headers, body });
    if (!response.ok)
        throw new Error(`${__xT("1mPwMD")}${label}${__xT("WCPnCNa5u8-C067yO2_reU")}${response.status}${__xT("huL")}`);
}
