"use strict";
const byId = (id) => document.getElementById(id);
const select = (id) => byId(id);
const input = (id) => byId(id);
const statusLine = document.querySelector("output");
const voice = select("voice"), language = select("language"), theme = select("theme"), audio = document.querySelector("audio");
const t = (zh, en) => (language.value === "zh" ? zh : en);
const tabs = document.querySelectorAll("nav button");
function show(i) {
    tabs.forEach((tab, n) => tab.setAttribute("aria-pressed", String(n === i)));
    document.querySelectorAll("section").forEach((s, n) => (s.hidden = n !== i));
    byId("asrExample").textContent =
        `curl ${location.origin}/v1/audio/transcriptions -H "Authorization: Bearer $NEUTTS_API_KEY" -F file=@speech.wav -F model=tinyasr -F language=zh`;
    byId("example").textContent =
        `curl ${location.origin}/v1/audio/speech \\\n  -H "Authorization: Bearer $NEUTTS_API_KEY" \\\n  --json '${JSON.stringify({ model: "neutts-mini-1", voice: voice.value || "wei", input: "你好", response_format: "wav" })}' -o speech.wav`;
}
tabs.forEach((tab, i) => (tab.onclick = () => show(i)));
for (const code of [
    "zh",
    "en",
    "en-GB",
    "ja",
    "ko",
    "de",
    "fr",
    "es",
    "it",
    "pt",
])
    select("lang").add(new Option(code, code));
function preferences() {
    document.documentElement.lang = language.value;
    document.documentElement.style.colorScheme =
        theme.value === "system" ? "light dark" : theme.value;
    document.querySelectorAll("[data-en]").forEach((el) => {
        el.dataset.zh ??= el.textContent || "";
        el.textContent = t(el.dataset.zh, el.dataset.en);
    });
    for (const el of [language, theme])
        localStorage.setItem(el.id, el.value);
}
language.value =
    localStorage.language || (navigator.language.startsWith("zh") ? "zh" : "en");
theme.value = localStorage.theme || "system";
theme.onchange = language.onchange = preferences;
preferences();
async function request(path, data) {
    const res = await fetch(path, {
        mode: "same-origin",
        method: data ? "POST" : "GET",
        headers: {
            "Content-Type": "application/json",
            "X-NeuTTS-Web": "1",
        },
        body: data ? JSON.stringify(data) : undefined,
    });
    if (!res.ok) {
        if (res.status === 401 || res.status === 403)
            throw Error(t("请先登录懒猫，再从启动器打开应用。", "Sign in to LazyCat and open the app from the launcher."));
        const msg = await res.text();
        let detail;
        try {
            detail = JSON.parse(msg).error.message;
        }
        catch { }
        throw Error(detail || msg);
    }
    return res;
}
async function run(fn) {
    const controls = document.querySelectorAll("section button");
    controls.forEach((b) => (b.disabled = true));
    statusLine.value = t("处理中…", "Working…");
    try {
        await fn();
        statusLine.value = t("已完成", "Ready");
    }
    catch (e) {
        statusLine.value = e.message || String(e);
    }
    finally {
        controls.forEach((b) => (b.disabled = false));
    }
}
async function refresh() {
    const list = await (await request("/api/voices")).json();
    voice.replaceChildren(...list.map((v) => new Option(`${v.name} · ${v.language}`, v.name)));
    voice.value = "wei";
}
byId("copy").onclick = () => run(() => navigator.clipboard.writeText(byId("example").textContent));
byId("copyAsr").onclick = () => run(() => navigator.clipboard.writeText(byId("asrExample").textContent));
void run(refresh);
byId("speak").onclick = () => run(async () => {
    const r = await request("/v1/audio/speech", {
        model: "neutts-mini-1",
        input: input("text").value,
        voice: voice.value,
        response_format: "wav",
    });
    if (audio.src)
        URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(await r.blob());
    audio.hidden = false;
    const save = byId("save");
    save.href = audio.src;
    save.hidden = false;
    await audio.play().catch(() => { });
});
async function record() {
    if (!navigator.mediaDevices)
        throw Error(t("请使用 HTTPS 或 localhost", "Use HTTPS or localhost"));
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    try {
        const recorder = new MediaRecorder(mic);
        const chunks = [];
        recorder.ondataavailable = (e) => chunks.push(e.data);
        const done = new Promise((resolve, reject) => {
            recorder.onstop = () => resolve();
            recorder.onerror = reject;
        });
        recorder.start();
        for (let i = 5; i > 0; i--) {
            statusLine.value = t("录音中", "Recording") + ` · ${i}s`;
            await new Promise((r) => setTimeout(r, 1000));
        }
        recorder.stop();
        await done;
        const context = new OfflineAudioContext(1, 1, 24000);
        const data = await context.decodeAudioData(await new Blob(chunks).arrayBuffer());
        const samples = data.getChannelData(0);
        const bytes = new Uint8Array(samples.length * 2);
        const view = new DataView(bytes.buffer);
        let peak = 0;
        samples.forEach((s, i) => {
            peak = Math.max(peak, Math.abs(s));
            view.setInt16(i * 2, Math.max(-1, Math.min(1, s)) * 32767, true);
        });
        if (peak < 0.002)
            throw Error(t("未检测到声音", "No sound detected"));
        let raw = "";
        for (const b of bytes)
            raw += String.fromCharCode(b);
        return btoa(raw);
    }
    finally {
        mic.getTracks().forEach((track) => track.stop());
    }
}
input("autoText").onchange = () => {
    input("transcript").disabled = input("autoText").checked;
};
byId("record").onclick = () => run(async () => {
    const name = input("name").value, text = input("autoText").checked ? "" : input("transcript").value, language = select("lang").value;
    if (!/^[a-zA-Z0-9_-]{1,48}$/.test(name) ||
        (!input("autoText").checked && !text.trim()))
        throw Error(t("请检查名称和原文", "Check voice ID and transcript"));
    audio.pause();
    const pcm = await record();
    statusLine.value = t("正在编码音色…", "Encoding voice…");
    await request("/api/voices", { name, language, text, pcm });
    await refresh();
    voice.value = name;
    show(0);
});
select("asrLanguage").onchange = () => {
    byId("asrReport").textContent = "";
};
for (const id of ["check", "download", "asrCheck", "asrDownload"])
    byId(id).onclick = () => run(async () => {
        const asr = id.startsWith("asr");
        select("asrLanguage").disabled = true;
        const timer = setInterval(async () => {
            try {
                const p = await (await request("/api/progress")).json();
                if (p)
                    statusLine.value = p;
            }
            catch { }
        }, 500);
        try {
            const files = await (asr
                ? await request("/api/asr/models", {
                    language: select("asrLanguage").value,
                    download: id === "asrDownload",
                })
                : await request("/api/models", {
                    source: id === "check" ? id : select("source").value,
                    japanese: input("ja").checked,
                })).json();
            byId(asr ? "asrReport" : "report").textContent = files
                .map((f) => `${f.name} · ${(f.bytes / 1048576).toFixed(1)} MB · ${f.status}`)
                .join("\n");
        }
        finally {
            select("asrLanguage").disabled = false;
            clearInterval(timer);
        }
    });
