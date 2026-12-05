const API_URL = "https://api.azhkthg1.net/id";
const WS_URL = "wss://api.caithiaxaonam.fun/ws/taixiulive";
const SECRET = "kUHH2za4EuRjWGPk";
const BRAND = "sun.win";
const PID_LOGIN = 5;
const PID_FRAME = 4;
const ORIGIN = "https://web.sunhot1.win";

function md5Hex(str) {
  // Dùng WebCrypto MD5 nếu runtime hỗ trợ, hoặc fallback thuần JS
  return simpleMd5(str);
}

// MD5 chuẩn RFC 1321 (chạy tốt trên mọi môi trường Worker không cần phụ thuộc ngoài)
function simpleMd5(input) {
  function toUtf8Bytes(s) {
    return new TextEncoder().encode(s);
  }
  const msg = toUtf8Bytes(input);
  const origLenBits = msg.length * 8;
  const withPadLen = Math.ceil((msg.length + 9) / 64) * 64;
  const buf = new Uint8Array(withPadLen);
  buf.set(msg);
  buf[msg.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(withPadLen - 8, origLenBits >>> 0, true);
  view.setUint32(withPadLen - 4, Math.floor(origLenBits / 0x100000000), true);

  const K = new Uint32Array([
    0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
    0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
    0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
    0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
    0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
    0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
    0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
    0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391,
  ]);
  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const rotl = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0;

  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let i = 0; i < withPadLen; i += 64) {
    const M = new Uint32Array(16);
    for (let j = 0; j < 16; j++) M[j] = view.getUint32(i + j * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let k = 0; k < 64; k++) {
      let F, g;
      if (k < 16) { F = (B & C) | (~B & D); g = k; }
      else if (k < 32) { F = (D & B) | (~D & C); g = (5 * k + 1) % 16; }
      else if (k < 48) { F = B ^ C ^ D; g = (3 * k + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * k) % 16; }
      F = (F + A + K[k] + M[g]) >>> 0;
      A = D; D = C; C = B;
      B = (B + rotl(F, S[k])) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  return [a0, b0, c0, d0]
    .map((n) => {
      const hex = n.toString(16).padStart(8, "0");
      return hex.match(/../g).reverse().join("");
    })
    .join("");
}

function formatVnTime(ms) {
  const d = new Date(ms + 7 * 3600 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

function parseDice(raw) {
  const digits = String(raw ?? "")
    .split("")
    .filter((c) => c >= "0" && c <= "9")
    .map(Number);
  if (digits.length < 3) return null;
  const dice = digits.slice(0, 3);
  const total = dice[0] + dice[1] + dice[2];
  const bao = dice[0] === dice[1] && dice[1] === dice[2];
  return {
    dice,
    total,
    result: bao ? "BÃO" : total >= 11 ? "TÀI" : "XỈU",
    chanle: total % 2 === 0 ? "CHẴN" : "LẺ",
  };
}

function normalizeRound(item) {
  const p = parseDice(item?.resultRaw);
  if (!p) return null;
  let st = item?.st || item?.endTime || item?.time;
  let approx = false;
  if (!st) {
    st = Date.now();
    approx = true;
  }
  return {
    sessionId: item?.sessionId,
    resultRaw: item?.resultRaw,
    ...p,
    time: formatVnTime(Number(st)),
    ts: Number(st),
    approx,
  };
}

async function loginAccount(user, pass) {
  const ts = String(Date.now());
  const h = md5Hex(`${user}${pass}${PID_LOGIN}${ts}${SECRET}`);
  const body = {
    command: "loginWebHash",
    username: user,
    password: pass,
    platformId: PID_LOGIN,
    advId: "",
    deviceId: "",
    hash: h,
    brand: BRAND,
    sessionId: "",
    timestamp: ts,
  };

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0",
      Origin: ORIGIN,
    },
    body: JSON.stringify(body),
  });

  const json = await res.json();
  if (!json?.data?.signature) {
    throw new Error(`login failed: ${JSON.stringify(json).slice(0, 200)}`);
  }
  return json.data;
}

async function fetchHistoryFromWs(user, pass, waitMs = 1500) {
  const auth = await loginAccount(user, pass);
  const ws = new WebSocket(WS_URL, { headers: { Origin: ORIGIN } }); // Cloudflare Workers hỗ trợ WebSocket client outbound

  const roundsMap = new Map();
  const addItems = (arr) => {
    for (const it of arr || []) {
      const r = normalizeRound(it);
      if (r && r.sessionId != null) {
        roundsMap.set(r.sessionId, r);
      }
    }
  };

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      try { ws.close(); } catch {}
      resolve();
    }, 10000);

    let subTimer = null;

    ws.addEventListener("open", () => {
      const infoStr = typeof auth.info === "string" ? auth.info : JSON.stringify(auth.info);
      ws.send(
        JSON.stringify([
          1,
          "Livestream",
          user,
          pass,
          { info: infoStr, signature: auth.signature, pid: PID_FRAME, subi: true },
        ])
      );

      setTimeout(() => {
        try {
          ws.send(JSON.stringify([6, "Livestream", "TaiXiuLivestreamPlugin", { cmd: 1950 }]));
        } catch {}
      }, 600);
    });

    ws.addEventListener("message", (event) => {
      try {
        const m = JSON.parse(String(event.data));
        const node = Array.isArray(m) && m.length > 1 && typeof m[1] === "object" ? m[1] : null;
        if (!node) return;

        if (node.cmd === 1950) {
          addItems(node.htr);
          // Đợi thêm một chút để gom kỳ mới nếu vừa có
          if (!subTimer) {
            subTimer = setTimeout(() => {
              clearTimeout(timer);
              try { ws.close(); } catch {}
              resolve();
            }, waitMs);
          }
        } else if (node.cmd === 1956 || node.cmd === 1964) {
          addItems(node.htr || [node]);
        }
      } catch {}
    });

    ws.addEventListener("error", (err) => {
      clearTimeout(timer);
      if (subTimer) clearTimeout(subTimer);
      reject(new Error(`ws error: ${err?.message || "unknown"}`));
    });

    ws.addEventListener("close", () => {
      clearTimeout(timer);
      if (subTimer) clearTimeout(subTimer);
      resolve();
    });
  });

  return Array.from(roundsMap.values()).sort((a, b) => Number(a.sessionId) - Number(b.sessionId));
}

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export default {
  async fetch(request, env) {
    const user = env.TX_USER || "kimnetvc";
    const pass = env.TX_PASS || "Huykhang@123";
    const url = new URL(request.url);
    const limit = Math.max(1, Math.min(500, Number(url.searchParams.get("limit") || "120") || 120));

    try {
      const allRounds = await fetchHistoryFromWs(user, pass);
      const rows = allRounds.slice(-limit);
      const newest = rows.length ? rows[rows.length - 1] : null;
      const baseMeta = {
        status: "ok",
        table: "TaiXiu Livestream (sunwin.moscow)",
        connected: true,
        updated: newest ? newest.time : null,
        total: allRounds.length,
      };

      if (url.pathname === "/" || url.pathname === "/health") {
        return jsonResponse(baseMeta);
      }

      if (url.pathname === "/latest") {
        return jsonResponse({
          ...baseMeta,
          data: rows.slice(-1),
        });
      }

      if (url.pathname === "/history") {
        const tai = rows.filter((r) => r.result === "TÀI").length;
        const xiu = rows.filter((r) => r.result === "XỈU").length;
        const last20 = rows
          .slice(-20)
          .map((r) => (r.result === "TÀI" ? "T" : r.result === "XỈU" ? "X" : "B"))
          .join("");
        return jsonResponse({
          ...baseMeta,
          count: rows.length,
          stats: { TAI: tai, XIU: xiu, last20 },
          data: rows,
        });
      }

      return jsonResponse(
        { status: "error", msg: "use /history?limit= | /latest | /health" },
        404
      );
    } catch (err) {
      return jsonResponse(
        { status: "error", msg: err?.message || String(err) },
        500
      );
    }
  },
};
