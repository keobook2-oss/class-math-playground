// 게시용 공유 이미지. 브라우저 점검 도구로 한 번 생성하며 앱 실행에는 필요하지 않다.
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('/usr/local/lib/node_modules/playwright');
await mkdir('public',{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:800,height:400},deviceScaleFactor:1});
 await page.setContent(`<!doctype html><html lang="ko"><head><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>*{box-sizing:border-box}body{margin:0;width:800px;height:400px;background:#204f3e;color:white;font-family:'Pretendard Variable',sans-serif;padding:48px 52px;background-image:linear-gradient(#cce4c30c 1px,transparent 1px),linear-gradient(90deg,#cce4c30c 1px,transparent 1px);background-size:28px 28px}p{margin:0;color:#d6e6da;font-size:17px}h1{font-size:48px;line-height:1.3;letter-spacing:-2px;margin:21px 0 25px}nav{display:flex;gap:10px}b{font-size:18px;font-weight:600;padding:9px 25px;border:1px solid #b6d3ad70;border-radius:9px;background:#fff1}svg{position:absolute;right:38px;top:79px}</style></head><body><p>학년 선택 → 단원 선택 → 게임 시작</p><h1>우리 반<br>수학 놀이터</h1><nav><b>중1</b><b>중2</b><b>중3</b></nav><svg width="230" height="230" viewBox="0 0 230 230" fill="none" aria-hidden="true"><path d="m15 132 55-100 55 100Z" stroke="#d8ed98" stroke-width="3"/><circle cx="167" cy="89" r="43" stroke="#bddecf" stroke-width="3"/><rect x="100" y="136" width="75" height="75" rx="12" transform="rotate(-12 100 136)" fill="#dbea9e"/><path d="m124 166 21-5m-13-8 5 21" stroke="#245e48" stroke-width="3"/></svg></body></html>`,{waitUntil:'networkidle'});
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:'public/og.png'});
 await page.setViewportSize({width:64,height:64});
 await page.setContent('<style>body{margin:0;background:#e9f2e7;display:grid;place-items:center;height:64px}</style><svg width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="#245e48" stroke-width="2.5"><path d="m21 3 7 12H14Z"/><rect x="4" y="23" width="12" height="12" rx="2"/><circle cx="30" cy="29" r="7"/></svg>');
 await page.screenshot({path:'public/favicon.png'});
} finally { await browser.close(); }
