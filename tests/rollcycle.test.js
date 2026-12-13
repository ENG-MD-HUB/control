// Run: node tests/rollcycle.test.js  (extracts the pure helpers from index.html)
const fs=require("fs"),assert=require("assert");
const html=fs.readFileSync(__dirname+"/../index.html","utf8");
const grab=n=>{const i=html.indexOf("function "+n);let d=0,j=html.indexOf("{",i);for(let k=j;k<html.length;k++){if(html[k]=="{")d++;if(html[k]=="}"&&--d==0)return html.slice(i,k+1)}};
const DAY=864e5;
const {rollCycle,addMonthsUTC}=new Function("DAY",grab("addMonthsUTC")+grab("rollCycle")+"return{rollCycle,addMonthsUTC}")(DAY);
const T=s=>Date.parse(s+"T00:00:00Z"), D=t=>new Date(t).toISOString().slice(0,10);
// the reported case: cycle 1 Nov -> 1 Dec, today 13 Dec
let r=rollCycle(T("2026-11-01"),T("2026-12-01"),T("2026-12-13T04:00:00".slice(0,10))+4*3600e3);
assert.deepStrictEqual([D(r.start),D(r.end),r.rolled],["2026-12-01","2027-01-01",true]);
// not stale -> untouched
r=rollCycle(T("2026-12-01"),T("2027-01-01"),T("2026-12-13"));assert.strictEqual(r.rolled,false);
// several months stale
r=rollCycle(T("2026-01-01"),T("2026-02-01"),T("2026-12-13"));assert.deepStrictEqual([D(r.start),D(r.end)],["2026-12-01","2027-01-01"]);
// day-of-month clamp (31 Jan -> end of Feb)
r=rollCycle(T("2026-01-01"),T("2026-01-31"),T("2026-02-05"));assert.strictEqual(D(r.end),"2026-02-28");
// daily cycle
r=rollCycle(T("2026-12-10"),T("2026-12-11"),T("2026-12-13")+3600e3);assert.deepStrictEqual([D(r.start),D(r.end)],["2026-12-13","2026-12-14"]);
console.log("rollCycle tests passed");
