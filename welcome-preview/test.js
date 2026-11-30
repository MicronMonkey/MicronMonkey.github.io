"use strict";

const config = window.MM_ACTION_REPORT_CONFIG;
const login = document.getElementById("login");
const signIn = document.getElementById("sign-in");
const test = document.getElementById("test");
const subscribe = document.getElementById("subscribe");
const reset = document.getElementById("reset");
const status = document.getElementById("status");
const delivery = document.getElementById("delivery");
const setup = document.getElementById("setup");

let accessToken;
let registration;
let applicationServerKey;
let currentTest;
let running = false;

async function api(action, fields = {}) {
  const response = await fetch(config.url + "/functions/v1/guardian-welcome-preview", {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      Authorization: "Bearer " + accessToken,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ action, ...fields })
  });

  if (response.status === 401 || response.status === 403) {
    accessToken = undefined;
    test.hidden = true;
    login.hidden = false;
    throw Error("請使用正式公告後台的管理員帳號登入。");
  }
  if (!response.ok) throw Error("測試服務暫時無法完成操作。");
  return response.json();
}

function decodeKey(key) {
  const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), char => char.charCodeAt(0));
}

async function getRegistration() {
  const scopedRegistration = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
  for (let attempt = 0; attempt < 50; attempt++) {
    if (scopedRegistration.active?.state === "activated") return scopedRegistration;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw Error("測試推播尚未就緒，請重新開啟測試版。");
}

function updateButtons(hasSubscription) {
  subscribe.disabled = running || hasSubscription;
  reset.disabled = running || !hasSubscription;
}

login.addEventListener("submit", async event => {
  event.preventDefault();
  signIn.disabled = true;
  status.textContent = "登入中…";
  const email = login.elements.email.value.trim();
  const password = login.elements.password.value;
  login.elements.password.value = "";

  try {
    const response = await fetch(config.url + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { apikey: config.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    if (!response.ok) throw Error("登入失敗，請確認管理員信箱與密碼。");
    accessToken = (await response.json()).access_token;
    const { publicKey } = await api("key");
    applicationServerKey = decodeKey(publicKey);
    registration = await getRegistration();
    const existing = await registration.pushManager.getSubscription();
    updateButtons(Boolean(existing));
    login.hidden = true;
    test.hidden = false;
    status.textContent = existing ? "這台裝置已經訂閱測試版，可重置後再測一次。" : "可以開始測試。";
  } catch (error) {
    status.textContent = error.message;
  } finally {
    signIn.disabled = false;
  }
});

subscribe.addEventListener("click", async () => {
  if (running) return;
  running = true;
  updateButtons(false);
  delivery.hidden = true;
  status.textContent = "正在開啟訂閱…";
  let subscription;
  try {
    subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
    currentTest = { id: crypto.randomUUID(), startedAt: Date.now(), received: false };
    const result = await api("subscribe", { id: currentTest.id, subscription: subscription.toJSON() });
    if (result.accepted !== true) throw Error("推播服務尚未確認接受這則通知。");
    if (!currentTest.received) {
      status.textContent = "訂閱成功，推播服務已接受，請看手機通知中心。";
    }
  } catch (error) {
    if (!currentTest?.received) {
      status.textContent = Notification.permission === "denied"
        ? "請到裝置的通知設定允許「推播測試」通知，再試一次。"
        : error.message;
    }
  } finally {
    running = false;
    updateButtons(Boolean(subscription));
  }
});

reset.addEventListener("click", async () => {
  if (running) return;
  running = true;
  updateButtons(true);
  let existing;
  try {
    existing = await registration.pushManager.getSubscription();
    if (existing && !await existing.unsubscribe()) throw Error("重置失敗，請再試一次。");
    existing = null;
    currentTest = null;
    delivery.hidden = true;
    status.textContent = "已重置，可以再次訂閱測試。";
  } catch (error) {
    status.textContent = error.message;
  } finally {
    running = false;
    updateButtons(existing !== null);
  }
});

const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
if (isAppleMobile && !standalone) {
  setup.textContent = "請用 Safari 開啟，點「分享」→「加入主畫面」，再從主畫面的「推播測試」開啟。";
  setup.hidden = false;
} else if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
  status.textContent = "這個瀏覽器目前無法測試手機推播。";
} else {
  login.hidden = false;
  navigator.serviceWorker.addEventListener("message", ({ data }) => {
    if (data?.type !== "welcome-preview-received" || !currentTest || data.id !== currentTest.id) return;
    currentTest.received = true;
    const elapsed = Math.max(0, data.receivedAt - currentTest.startedAt) / 1000;
    status.textContent = "訂閱成功，這台裝置已收到推播。";
    delivery.textContent = "裝置建立訂閱後約 " + elapsed.toFixed(1) + " 秒送達裝置。";
    delivery.hidden = false;
  });
}
