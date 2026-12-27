{
const { flows, products, history, firms, growth, projects, yearly, deficits, monthly, vntrade, reported, partners, content, tree, cover, rates, timeline, stages: bec, chains, matched, deals } = JSON.parse(document.getElementById("data").textContent);
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const C = { us: "var(--us)", cn: "var(--cn)", vn: "var(--vn)" };
const tip = document.getElementById("tip");
const year = y => flows.find(f => f.year === y);
const series = d3.group(history, d => d.code);
// 2017 and 2025 values for the bubble chart.
products.forEach(p => { const at = y => series.get(p.code).find(h => h.year === y), a = at(2017), b = at(2025); Object.assign(p, { cs17: a.cs, vs17: a.vs, v17: a.v, cs25: b.cs, vs25: b.vs }); });
const bn = v => `$${Math.round(v / 1e9)}bn`, pct = v => `${Math.round(v * 100)}%`;
const LINES = [["china_us", "China", C.cn], ["vietnam_us", "Vietnam", C.vn]];
// Products named on the bubble chart. The rest are named on hover.
const NAMED = { 8471: "Computers", 8517: "Phones", 9504: "Consoles", 9403: "Furniture", 6404: "Fabric shoes", 9503: "Toys" };
const CENSUS = '<a href="https://www.census.gov/foreign-trade/balance/c5520.html">US Census Bureau</a>, customs basis';
const NSO = '<a href="https://www.nso.gov.vn/en/default/2026/11/statistical-yearbook-of-viet-nam-2025/">National Statistics Office of Vietnam</a>';
const USTR = '<a href="https://www.govinfo.gov/content/pkg/FR-2026-12-03/html/2026-24545.htm">USTR</a>';
const COMTRADE = '<a href="https://comtradeplus.un.org/">UN Comtrade</a>';
const FED = '<a href="https://www.federalreserve.gov/econres/notes/feds-notes/vietnams-export-boom-to-the-u-s-the-role-of-chinese-firms-20260717.html">Federal Reserve Board</a>';
// The same flow as another side reports it: "partner" is UN Comtrade, "census" US customs value, "vietnam" the statistics office.
const said = (flow, source, yr = 2025) => reported.find(q => q.flow === flow && q.source === source && q.year === yr).value;
const usd = v => `$${Math.round(v)}bn`, vnSays = (flow, yr) => usd(said(flow, "vietnam", yr)), vnGap = yr => usd(said("vietnam_us", "vietnam", yr) - said("us_vietnam", "vietnam", yr));
// Data source shown under each chart, by chart type.
const SOURCES = {
  history: `Source: ${CENSUS}`, gap: `Source: ${CENSUS}`, rank: `Source: ${CENSUS}`,
  world: `Source: ${NSO}`, balance: `Sources: ${NSO}; ${CENSUS}; ${COMTRADE}, China-reported`, gains: `Source: ${NSO}`,
  tree: `Source: ${COMTRADE}, US-reported imports`, shares: `Source: ${COMTRADE}, US-reported imports`, hundred: 'Source: <a href="https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html">OECD Trade in Value Added</a>', origin: 'Source: <a href="https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html">OECD Trade in Value Added</a>', level: 'Source: <a href="https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html">OECD Trade in Value Added</a>',
  tariff: `Sources: ${CENSUS}; ${USTR}; <a href="https://www.vietnam-briefing.com/news/vietnam-us-trade-talks-tariff-update.html/">Vietnam Briefing</a>`,
  cover: `Sources: ${COMTRADE}; ${USTR} exemption list`, bill: `Sources: ${COMTRADE}; ${USTR}; own calculation`,
  rivals: `Sources: ${USTR}; <a href="https://taxnews.ey.com/news/2026-2543-ustr-determines-14-economies-structural-excess-capacity-practices-are-actionable-under-section-301-proposes-additional-tariffs-announces-comment-period-and-hearings">EY</a>`,
  stages: `Source: ${COMTRADE}, Broad Economic Categories, China-reported exports and US-reported imports`, chain: `Source: ${COMTRADE}, China-reported exports and US-reported imports`, match: `Source: ${COMTRADE}, China-reported exports and US-reported imports`,
  deals: `Source: <a href="https://www.whitehouse.gov/fact-sheets/2026/12/fact-sheet-president-donald-j-trump-bolsters-united-states-economic-relationship-with-vietnam-in-historic-trade-deal-strengthening-american-workers/">White House</a>`,
  partner: `Source: ${NSO}`,
  lines: `Source: ${COMTRADE}, US-reported imports`, bubbles: `Source: ${COMTRADE}, US-reported imports`,
  flow: `Source: ${COMTRADE}, US-reported imports and China-reported exports`,
  investors: `Source: <a href="https://www.nso.gov.vn/en/investment-and-construction/">National Statistics Office of Vietnam</a>, yearbooks 2017 to 2025`,
  capital: `Source: <a href="https://www.nso.gov.vn/en/investment-and-construction/">National Statistics Office of Vietnam</a>, yearbooks 2017 to 2025`,
  fdi: `Sources: ${NSO}, yearbooks 2017 to 2025; ${COMTRADE}`,
  sectors: `Sources: ${FED}, based on fDi Markets; ${COMTRADE}`,
  owners: `Source: ${FED}`
};
// The file behind each chart, copied to docs/data by build.R.
const FILES = {
  history: ["us_vietnam_yearly"], gap: ["us_vietnam_yearly"], rank: ["us_deficits", "us_deficits_latest"], world: ["vietnam_trade"], balance: ["reported_by"], gains: ["vietnam_trade"],
  tree: ["product_tree"], partner: ["trade_partners"], shares: ["product_tree"], lines: ["yearly_flows"], bubbles: ["us_import_shares_hs4"], flow: ["yearly_flows"], hundred: ["export_content"], origin: ["export_content"], level: ["export_content"],
  stages: ["stages"], chain: ["chain_nodes"], match: ["two_way_hs6"], investors: ["fdi_projects"], fdi: ["fdi_projects", "yearly_flows"], capital: ["fdi_projects"], sectors: ["chinese_firms", "electronics_growth"], owners: ["chinese_firms"],
  tariff: ["tariff_timeline", "us_monthly"], cover: ["tariff_cover"], rivals: ["proposed_rates"], bill: ["tariff_cover"], deals: ["announced_deals"]
};
const BUBBLE = `Each bubble is a product group. Bubble size: US imports from Vietnam. Shown: the ${products.length} largest in 2025.`;
const SCENES = {
  history: ["US–Vietnam goods trade, 1994 to 2025", `US-reported exports plus imports. Vietnam reports ${usd(said("vietnam_us", "vietnam") + said("us_vietnam", "vietnam"))} for 2025. Log scale: each gridline is ten times the one below.`],
  gap: ["US goods trade with Vietnam, billion dollars", `US-reported customs value. With freight and insurance, 2025 imports were ${usd(said("vietnam_us", "partner"))}, the figure used in later charts. Vietnam reports ${vnSays("vietnam_us")} of exports to the US.`],
  ...Object.fromEntries([2017, 2025, 2026].map(y => [`rank${y}`, [`Largest US goods deficits by country, ${y}`, `EU members are counted separately.${y === 2026 ? " 2026 covers January to October, so it is not a full year." : ` US-reported. Vietnam reports a ${vnGap(y)} surplus with the US.`}`]])),
  world15: ["Vietnam’s goods trade by partner, 2015", "Hong Kong and Taiwan are listed separately from China."], world25: ["Vietnam’s goods trade by partner, 2025", "Preliminary figures for 2025, as reported by Vietnam."],
  balance: ["Vietnam’s goods trade balance, billion dollars", "Solid lines: reported by Vietnam, preliminary for 2025. Dashed lines: the same balances as reported by the US and China."],
  gains: ["Vietnam’s trade balance by type of firm, billion dollars", "Goods trade with all partners. 2025: preliminary, yearbook tables 260 and 266."],
  partner1: ["Vietnam’s goods exports by partner, 2025", `Area: share of total exports, $${Math.round(d3.sum(partners, q => q.exports) / 1e3)}bn, as reported by Vietnam. Preliminary. The US reports ${usd(said("vietnam_us", "partner"))} of imports from Vietnam, and China ${usd(said("vietnam_china", "partner"))}.`],
  partner2: ["Vietnam’s goods imports by partner, 2025", `Area: share of total imports, $${Math.round(d3.sum(partners, q => q.imports) / 1e3)}bn, as reported by Vietnam. Preliminary. China reports ${usd(said("china_vietnam", "partner"))} of exports to Vietnam, and the US ${usd(said("us_vietnam", "partner"))}.`],
  tree17: ["US imports from Vietnam by product, 2017", `Area: share of the year’s total, $${Math.round(d3.sum(tree, t => t.y2017))}bn, US-reported. Vietnam reports ${vnSays("vietnam_us", 2017)} of exports to the US. “Other” includes unclassified goods.`], tree25: ["US imports from Vietnam by product, 2025", `Area: share of the year’s total, $${Math.round(d3.sum(tree, t => t.y2025))}bn, US-reported. Vietnam reports ${vnSays("vietnam_us")} of exports to the US. “Other” includes unclassified goods.`],
  shares: ["Shares of US imports from Vietnam, 2017 and 2025", "Ten largest four-digit products in 2025, % of each year’s total."],
  hundred: ["Where $100 of Vietnam’s exports is generated, 2024", "Each square is $1 of value added. All goods and services, all destinations."],
  origin: ["Where the value in Vietnam’s exports is created", "Each column splits 100% of export value by the country that generated it. All destinations."],
  level: ["Value added generated in Vietnam, in its exports", "All goods and services, all destinations. Current dollars. Includes foreign-owned firms in Vietnam."],
...Object.fromEntries([1, 2, 3, 4, 5].map(k => [`tariff${k}`, ["US tariffs and US imports from Vietnam", "Country duties only. Many products are exempt. The chart shows timing, not cause. Proposed rates have no start date. The legal terms are explained below the chart."]])),
  cover: ["US imports from Vietnam in 2025, by tariff treatment", `Total ${usd(said("vietnam_us", "partner"))}, with freight and insurance (${usd(said("vietnam_us", "census"))} at customs value). Matched at six-digit HS level, so the exempt share is an upper estimate.`],
  rivals: ["Proposed US excess-capacity duty, %", "Initial maximum rates. China pays earlier US duties too. Its notice allows up to 40% if talks fail."], rivals20: ["Proposed duty if agreements are reached, %", "USTR says it would consider 20% for Vietnam, 17% for India and 10% for Singapore."],
  bill: ["Illustrative yearly duty on goods from Vietnam", `2025 imports times each rate, before any change in trade. Billion dollars. Imports are ${usd(said("vietnam_us", "partner"))} here. At customs value (${usd(said("vietnam_us", "census"))}), duty would be about ${Math.round(100 * (1 - said("vietnam_us", "census") / said("vietnam_us", "partner")))}% lower.`],
  deals: ["Business deals announced on 14 December 2026", "Values as announced. The remainder is inferred from the total of nearly $20bn."],
  stages: ["Vietnam’s trade by use of goods", "Finished goods are capital equipment and consumer goods. The thin grey band is unclassified."],
  chain: ["Three supply chains, 2025", `Bands join products by industry, not shipments. Shares are of China- and US-reported totals, ${usd(said("china_vietnam", "partner"))} and ${usd(said("vietnam_us", "partner"))}. Vietnam reports ${vnSays("china_vietnam")} and ${vnSays("vietnam_us")}.`],
  chain1: ["Electronics supply chain by HS code, 2025", "The six largest six-digit products on each side."], chain2: ["Clothing and shoes supply chain by HS code, 2025", "The six largest six-digit products on each side."], chain3: ["Furniture supply chain by HS code, 2025", "The six largest six-digit products on each side."],
  match: ["Imports from China against exports to the US, by product", "Each dot is a six-digit HS product, 2025, on log scales. On the dotted line both values are equal. Green: exports to the US are larger. Red: imports from China are larger."],
  ...Object.fromEntries([["lines17", 2017], ["lines25", 2025]].map(([k, y]) => [k, ["US goods imports by origin, billion dollars", `US-reported, with freight and insurance. For ${y}, imports from Vietnam are ${usd(said("vietnam_us", "partner", y))} here and ${usd(said("vietnam_us", "census", y))} at customs value. Vietnam reports ${vnSays("vietnam_us", y)}.`]])),
  bubbles17: ["Share of US imports by product, 2017", BUBBLE],
  bubbles25: ["Share of US imports by product, 2017 to 2025", `${BUBBLE} Each tail starts at the 2017 position, marked by a small ring.`],
  phones: ["Share of US imports by product, 2017 to 2025", `${BUBBLE} Each tail starts at the 2017 position, marked by a small ring.`],
  flow17: ["Goods trade flows, 2017", `Band height: trade value. Vietnam reports ${vnSays("china_vietnam", 2017)} of imports from China and ${vnSays("vietnam_us", 2017)} of exports to the US.`],
  flow25: ["Goods trade flows, 2025 against 2017", `Band height: trade value. Not all imports from China feed exports to the US. Vietnam reports ${vnSays("china_vietnam")} of imports from China and ${vnSays("vietnam_us")} of exports to the US.`],
  investors: ["Active FDI projects in Vietnam by investor", "Percentages are shares of all FDI projects in 2025. China excludes Hong Kong. Counts show the number of projects, not their size."],
  capital: ["Registered FDI capital in Vietnam by investor, billion dollars", "Cumulative capital of all active projects at year end, not money spent. Any % is a share of all investors in 2025. China is mainland China."],
  fdi: ["Chinese FDI and Vietnam’s goods trade, 2017 = 100", `Registered FDI is cumulative, including projects from before 2017, and is not money spent. China excludes Hong Kong. Trade is yearly, as reported by China and the US. For 2025, Vietnam reports ${vnSays("china_vietnam")} of imports from China and ${vnSays("vietnam_us")} of exports to the US.`],
  sectors1: ["Electronics and machinery in FDI and trade growth", "Each bar is 100% of its own total. Trade: HS chapters 84, 85 and 90. FDI: high-tech electronics; announced, not spent; approximate; includes Hong Kong."],
  sectors2: ["Electronics and machinery in FDI and trade growth", "Each bar is 100% of its own total. Trade: HS chapters 84, 85 and 90. FDI: high-tech electronics; announced, not spent; approximate; includes Hong Kong."],
  owners: ["Vietnam’s trade by firm ownership", "Estimates by the study. The data ends in 2023. Exports exclude suspected transshipment. China includes Hong Kong."]
};
// On a touch screen the page is a deck: scroll snapping (style.css) stops on every slide, so one swipe moves one slide.
const touch = matchMedia("(pointer: coarse)"), roomy = matchMedia("(max-width: 820px), (min-height: 600px)");
const setDeck = () => document.documentElement.classList.toggle("deck", touch.matches && roomy.matches);
setDeck(); [touch, roomy].forEach(q => q.addEventListener("change", setDeck));
const deck = () => document.documentElement.classList.contains("deck");
if (touch.matches) {
  // Text sections between chapters become one slide per heading.
  document.querySelectorAll(".aside").forEach(a => {
    let box; [...a.children].forEach(c => { if (c.tagName === "H3") { box = document.createElement("div"); a.append(box); } box.append(c); });
  });
  const intro = document.createElement("div"), ex = document.getElementById("explore");
  intro.className = "cover"; intro.append(ex.querySelector(".sub"), ex.querySelector(".lede")); ex.prepend(intro);
  document.querySelectorAll(".chapter > h2").forEach(h => h.classList.add("cover"));
  document.getElementById("notes").append(document.querySelector("footer"));
  const slides = document.querySelectorAll("header, .cover, .aside > div, #explore figure, #detail, #notes");
  // A slide taller than the screen gets a second stop at its end, so nothing is out of reach.
  const fit = new ResizeObserver(es => es.forEach(({ target: e }) => e.classList.toggle("long", e.offsetHeight > innerHeight - 40)));
  slides.forEach(e => { e.classList.add("slide"); e.append(Object.assign(document.createElement("i"), { className: "tail" })); fit.observe(e); });
}

// Each chapter has its own pinned chart. The names below always point at the one being drawn.
const stages = [...document.querySelectorAll(".scrolly")].map(el => {
  const steps = [...el.querySelectorAll(".step")];
  return { el, steps, svg: d3.select(el.querySelector(".chart")), title: el.querySelector(".chart-title"), note: el.querySelector(".chart-note"), scene: steps[0].dataset.scene, year: 2017, group: "", W: 0, H: 0 };
});
let W = 0, H = 0;
const latest = deficits.find(d => d.year === 2026 && d.country === "Vietnam"), MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const lastMonth = MON[monthly.filter(q => q.country === "Vietnam" && q.year === 2026).length - 1];
const money = v => v >= 10 ? `$${Math.round(v)}bn` : v >= 1 ? `$${v.toFixed(1)}bn` : v >= .0005 ? `$${Math.max(1, Math.round(v * 1000))}m` : "None";
const dur = ms => still ? 0 : ms;

const showTip = (e, text) => {
  tip.textContent = text; tip.hidden = false;
  tip.style.left = `${Math.max(8, Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8))}px`;
  tip.style.top = `${Math.max(8, e.clientY - tip.offsetHeight - 12)}px`;
};
const hideTip = () => { tip.hidden = true; };

function lines(g, end, animate) {
  const m = { t: 24, r: 96, b: 32, l: 40 };
  const x = d3.scaleLinear([2010, 2025], [m.l, W - m.r]), y = d3.scaleLinear([0, 600], [H - m.b, m.t]);
  if (g.select(".base").empty()) {
    const b = g.append("g").attr("class", "base");
    y.ticks(4).forEach(t => {
      b.append("line").attr("class", "grid").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(t)).attr("y2", y(t));
      b.append("text").attr("class", "m").attr("x", m.l - 8).attr("y", y(t) + 4).attr("text-anchor", "end").text(t);
    });
    [2010, 2017, 2025].forEach(t => b.append("text").attr("class", "m").attr("x", x(t)).attr("y", H - 8).attr("text-anchor", "middle").text(t));
    const clip = g.append("clipPath").attr("id", "reveal").append("rect").attr("y", -20).attr("height", H + 40).attr("width", animate ? m.l : x(end));
    const body = g.append("g").attr("clip-path", "url(#reveal)");
    LINES.forEach(([k, , c]) => {
      body.append("path").datum(flows).attr("fill", "none").attr("stroke", c).attr("stroke-width", 3.5).attr("stroke-linejoin", "round")
        .attr("d", d3.line(d => x(d.year), d => y(d[k] / 1e9)));
      g.append("g").selectAll("circle").data(flows.filter(f => [2017, 2025].includes(f.year))).join("circle").attr("class", "pt").attr("opacity", 0).attr("cx", d => x(d.year)).attr("cy", d => y(d[k] / 1e9)).attr("r", 5.5).attr("fill", c).attr("stroke", "var(--bg)").attr("stroke-width", 2);
    });
    LINES.forEach(([k, name]) => { const t = g.append("text").attr("class", `end ${k} h`).attr("font-weight", 600); t.append("tspan").text(name); t.append("tspan").attr("class", "val"); });
    const guide = g.append("line").attr("class", "grid").attr("y1", m.t).attr("y2", H - m.b).attr("opacity", 0);
    g.append("rect").attr("width", W).attr("height", H).attr("fill", "transparent")
      .on("pointermove", e => {
        const f = year(Math.max(2010, Math.min(g.node().endYear, Math.round(x.invert(d3.pointer(e, g.node())[0])))));
        guide.attr("x1", x(f.year)).attr("x2", x(f.year)).attr("opacity", 1);
        showTip(e, `${f.year}\nChina ${bn(f.china_us)}\nVietnam ${bn(f.vietnam_us)}`);
      }).on("pointerleave", () => { guide.attr("opacity", 0); hideTip(); });
  }
  g.node().endYear = end;
  g.select("#reveal rect").transition().duration(animate ? dur(1600) : 0).ease(d3.easeCubicInOut).attr("width", x(end));
  g.selectAll(".pt").transition().delay(d => animate && d.year === end ? dur(1300) : 0).duration(animate ? dur(300) : 0).attr("opacity", d => d.year <= end ? 1 : 0);
  LINES.forEach(([k]) => {
    const t = g.select(`text.${k}`), v = year(end)[k], short = W < 480;
    t.interrupt().attr("opacity", 0).attr("x", x(end) + 12).attr("y", y(v / 1e9) + (short ? -4 : 5));
    t.select(".val").attr("x", x(end) + 12).attr("dy", 18).text(bn(v));
    t.transition().delay(animate ? dur(1300) : 0).duration(animate ? dur(300) : 0).attr("opacity", 1);
  });
}

function bubbles(g, late, focus, animate) {
  const m = { t: 34, r: 20, b: 46, l: 46 };
  const x = d3.scaleLinear([0, 1], [m.l, W - m.r]), y = d3.scaleLinear([0, .56], [H - m.b, m.t]);
  const r = d3.scaleSqrt([0, 35], [3, Math.min(W, H) * .085]);
  const X = d => x(late ? d.cs25 : d.cs17), Y = d => y(late ? d.vs25 : d.vs17), R = d => r(late ? d.v25 : d.v17);
  // Names sit above their bubble, except where that would collide with a neighbour.
  const side = d => d.code === "9504" ? (late ? 1 : -1) : d.code === "8471" && !late ? -1 : 0;
  const NX = d => X(d) + side(d) * (R(d) + 6), NY = d => side(d) ? Y(d) + 4 : Y(d) - R(d) - 6, NA = d => ["end", "middle", "start"][side(d) + 1];
  if (g.select(".base").empty()) {
    const b = g.append("g").attr("class", "base");
    [0, .25, .5].forEach(t => {
      b.append("line").attr("class", "grid").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(t)).attr("y2", y(t));
      b.append("text").attr("class", "m").attr("x", m.l - 8).attr("y", y(t) + 4).attr("text-anchor", "end").text(pct(t));
    });
    [0, .25, .5, .75, 1].forEach(t => b.append("text").attr("class", "m").attr("x", x(t)).attr("y", H - m.b + 20).attr("text-anchor", "middle").text(pct(t)));
    b.append("text").attr("x", W - m.r).attr("y", H - 4).attr("text-anchor", "end").attr("font-weight", 600).text("China’s share →");
    b.append("text").attr("x", m.l - 38).attr("y", 14).attr("font-weight", 600).text("↑ Vietnam’s share");
    g.append("g").selectAll("line").data(products).join("line").attr("class", "tail").attr("stroke", C.vn).attr("stroke-width", 2).attr("stroke-linecap", "round").attr("opacity", 0)
      .attr("x1", d => x(d.cs17)).attr("y1", d => y(d.vs17)).attr("x2", d => x(d.cs17)).attr("y2", d => y(d.vs17));
    g.append("g").selectAll("circle").data(products).join("circle").attr("class", "start").attr("cx", d => x(d.cs17)).attr("cy", d => y(d.vs17)).attr("r", 3.5).attr("fill", "var(--bg)").attr("stroke", C.vn).attr("stroke-width", 1.5).attr("opacity", 0);
    g.append("g").selectAll("circle").data(products).join("circle").attr("class", "dot").attr("fill", C.vn).attr("fill-opacity", .85).attr("stroke", "var(--bg)").attr("stroke-width", 1.5)
      .attr("cx", X).attr("cy", Y).attr("r", R)
      .on("pointermove", (e, d) => { const l = g.node().late; showTip(e, `${d.label}, ${l ? 2025 : 2017}\nChina ${pct(l ? d.cs25 : d.cs17)}\nVietnam ${pct(l ? d.vs25 : d.vs17)}`); }).on("pointerleave", hideTip);
    g.append("g").selectAll("text").data(products.filter(d => NAMED[d.code])).join("text").attr("class", "name h").attr("text-anchor", NA).attr("pointer-events", "none").attr("font-weight", 600).text(d => NAMED[d.code])
      .attr("x", NX).attr("y", NY);
  }
  g.node().late = late;
  const t = d3.transition().duration(animate ? dur(1800) : 0).ease(d3.easeCubicInOut);
  const dim = d => focus && !focus.includes(d.code);
  g.selectAll(".dot").transition(t).attr("cx", X).attr("cy", Y).attr("r", R).attr("opacity", d => dim(d) ? .15 : 1);
  g.selectAll(".tail").transition(t).attr("x2", X).attr("y2", Y).attr("opacity", d => !late ? 0 : dim(d) ? .06 : focus ? .9 : .5);
  g.selectAll(".start").transition(t).attr("opacity", d => !late ? 0 : dim(d) ? .08 : .8);
  g.selectAll(".name").attr("text-anchor", NA).transition(t).attr("x", NX).attr("y", NY).attr("opacity", d => dim(d) ? 0 : 1);
}

// Three-country flow: China on the left, Vietnam in the middle, the US on the right.
function flow(g, y1, animate) {
  const small = W < 480, bar = small ? 8 : 12, top = small ? 34 : 48, foot = 26;
  const k = (H - top - foot) * .7 / 600e9, xc = 2, xv = W * .5 - bar / 2, xu = W - bar - 2;
  const shape = f => {
    const a = f.china_vietnam * k, b = f.vietnam_us * k, c = f.china_us * k, v = Math.max(a, b), gap = H * .2;
    const floor = H - foot, cy = floor - c - a, uy = floor - c - b, vy = Math.min(top, cy - 10);
    // A band keeps its height from one side to the other, following an S-curve.
    const band = (x0, y0, x1, yb, h) => { const m = (x0 + x1) / 2; return `M${x0},${y0}C${m},${y0} ${m},${yb} ${x1},${yb}V${yb + h}C${m},${yb + h} ${m},${y0 + h} ${x0},${y0 + h}Z`; };
    const sag = Math.min(12, foot - 8);
    return {
      cv: band(xc + bar, cy, xv, vy, a), vu: band(xv + bar, vy, xu, uy, b),
      cu: `M${xc + bar},${floor - c}C${W * .35},${floor - c + sag} ${W * .65},${floor - c + sag} ${xu},${floor - c}V${floor}C${W * .65},${floor + sag} ${W * .35},${floor + sag} ${xc + bar},${floor}Z`,
      nodes: [[xc, cy, a + c], [xv, vy, v], [xu, uy, b + c]],
      mid: { cv: [(xc + bar + xv) / 2, (cy + vy + a) / 2, a], vu: [(xv + bar + xu) / 2, (vy + uy + b) / 2, b], cu: [W / 2, floor - c / 2 + sag * .75, c] }
    };
  };
  const F = [["cv", "china_vietnam", C.cn, C.vn, xc, xv], ["vu", "vietnam_us", C.vn, C.us, xv, xu], ["cu", "china_us", C.cn, C.us, xc, xu]];
  const N = [["China", C.cn, "start", 0], ["Vietnam", C.vn, "middle", bar / 2], ["US", C.us, "end", bar]];
  if (g.select(".base").empty()) {
    const defs = g.append("g").attr("class", "base").append("defs");
    F.forEach(([id, , a, b, x0, x1]) => {
      const l = defs.append("linearGradient").attr("id", `g-${id}`).attr("gradientUnits", "userSpaceOnUse").attr("x1", x0).attr("x2", x1);
      l.append("stop").attr("offset", "8%").attr("stop-color", a); l.append("stop").attr("offset", "92%").attr("stop-color", b);
      g.append("path").attr("class", `band ${id}`).attr("fill", `url(#g-${id})`).attr("fill-opacity", .62);
    });
    N.forEach(([n, c, anchor], i) => {
      g.append("rect").attr("class", `node n${i}`).attr("width", bar).attr("rx", 2).attr("fill", c);
      g.append("text").attr("class", `nn n${i}`).attr("text-anchor", anchor).attr("font-weight", 700).style("font-size", small ? "15px" : "18px").text(n);
    });
    F.forEach(([id]) => {
      const t = g.append("text").attr("class", `num ${id}`).attr("text-anchor", "middle");
      t.append("tspan").attr("class", "v").attr("font-weight", 700).style("font-size", small ? "17px" : "24px");
      t.append("tspan").attr("class", "c").attr("font-weight", 400).style("font-size", "13px");
    });
    g.node().now = { ...year(2017) };
  }
  const paint = f => {
    const s = shape(f);
    F.forEach(([id, key]) => {
      g.select(`.band.${id}`).attr("d", s[id]);
      const [x, y, h] = s.mid[id], ch = Math.round((f[key] / year(2017)[key] - 1) * 100), two = y1 === 2025;
      // Labels sit in the band when it is tall enough, otherwise just outside it.
      const need = two ? (small ? 44 : 52) : 56, out = id === "cv" ? -1 : 1;
      const inside = id === "cu" || Math.min(s.mid.cv[2], s.mid.vu[2]) >= need, lx = inside ? x : x + out * (small ? 6 : 14), ly = inside ? y + (two ? 0 : (small ? 6 : 8)) : y - h / 2 - (two ? 34 : 16);
      const t = g.select(`.num.${id}`).attr("text-anchor", inside ? "middle" : out < 0 ? "end" : "start");
      t.select(".v").attr("x", lx).attr("y", ly).text(bn(f[key]));
      t.select(".c").attr("x", lx).attr("y", ly + 18).text(two && ch ? `${ch > 0 ? "+" : "−"}${Math.abs(ch)}%` : "");
    });
    s.nodes.forEach(([x, y, h], i) => {
      g.select(`rect.n${i}`).attr("x", x).attr("y", y).attr("height", h);
      g.select(`text.n${i}`).attr("x", x + N[i][3]).attr("y", y - 10);
    });
  };
  const from = g.node().now, to = year(y1), i = d3.interpolateObject({ ...from }, to);
  const set = t => { g.node().now = { ...i(t) }; paint(g.node().now); };
  if (!animate || still) { g.interrupt("flow"); set(1); return; }
  g.transition("flow").duration(1800).ease(d3.easeCubicInOut).tween("bands", () => set);
}

const firm = m => firms.filter(f => f.measure === m);

// Growth since 2017 on one index, with the dollar values written at the end of each line.
function fdiIndex(g, animate) {
  const small = W < 480, m = { t: 24, r: small ? 134 : 184, b: 32, l: 40 }, yrs = d3.range(2017, 2026), x = d3.scaleLinear([2017, 2025], [m.l, W - m.r]), y = d3.scaleLinear([0, 440], [H - m.b, m.t]);
  const cap = yr => projects.find(p => p.investor === "China" && p.year === yr).capital / 1e3, flow = k => yr => year(yr)[k] / 1e9;
  const S = [["US imports from Vietnam, in the year", ["US imports", "from Vietnam"], C.vn, flow("vietnam_us")], ["Chinese registered FDI, cumulative", ["Chinese registered", "FDI, cumulative"], "var(--ink)", cap], ["China’s exports to Vietnam, in the year", ["China’s exports", "to Vietnam"], C.cn, flow("china_vietnam")]];
  const idx = (f, yr) => 100 * f(yr) / f(2017), usd = v => `$${Math.round(v)}bn`, gap = small ? 52 : 62;
  frame(g, x, y, m, [2017, 2021, 2025], [0, 100, 200, 300, 400]);
  const at = S.map(q => y(idx(q[3], 2025))); at[2] = Math.max(at[2], at[1] + gap / 2 + 4); at[1] = at[2] - gap; at[0] = Math.min(at[0], at[1] - gap);
  const low = Math.max(0, 18 - at[0]); at.forEach((v, i) => at[i] = v + low);
  const body = wipe(g, "wipe-fdi", m.l, W - m.r, animate);
  S.forEach(([, words, c, f], i) => {
    body.append("path").datum(yrs).attr("fill", "none").attr("stroke", c).attr("stroke-width", 3.5).attr("stroke-linejoin", "round").attr("d", d3.line(x, v => y(idx(f, v))));
    body.append("circle").attr("cx", x(2025)).attr("cy", y(idx(f, 2025))).attr("r", 5.5).attr("fill", c);
    const t = g.append("text").attr("y", at[i]), lx = x(2025) + 14;
    t.append("tspan").attr("x", lx).attr("font-weight", 700).style("font-size", small ? "14px" : "19px").style("fill", c).text(`${usd(f(2017))} to ${usd(f(2025))}`);
    (small || i === 1 ? words : [words.join(" ")]).forEach((w, k) => t.append("tspan").attr("x", lx).attr("dy", k ? (small ? 14 : 16) : small ? 15 : 18).style("font-size", small ? "12px" : "13.5px").text(w));
    appear(t, 1500, animate);
  });
  hoverYear(g, x, 2017, 2025, yr => `${yr}\n${S.map(([n, , , f]) => `${n} $${f(yr).toFixed(1)}bn, index ${Math.round(idx(f, yr))}`).join("\n")}`, m);
}

// Three totals, each split into one sector and everything else. The first step picks out FDI alone.
function sectorBars(g, all, animate) {
  if (g.select(".row").empty()) {
    const small = W < 480, of = (q, k) => q.find(v => v.group === k).value, rowsOf = m => growth.filter(q => q.measure === m);
    const R = [["China’s FDI in Vietnam, 2018 to 2025", firm("fdi_2018_2025"), "$", "About "], ["Rise in China’s exports to Vietnam, 2017 to 2025", rowsOf("china_vietnam"), "+$", ""], ["Rise in US imports from Vietnam, 2017 to 2025", rowsOf("vietnam_us"), "+$", ""]];
    const rh = H / 3.05, bh = Math.min(76, rh * .42), x = d3.scaleLinear([0, 1], [0, W]), top = small ? 44 : 54, size = small ? "11.5px" : "14px";
    R.forEach(([name, q, sign, about], i) => {
      const e = of(q, "electronics"), o = of(q, "other"), y = i * rh + top, s = e / (e + o), row = g.append("g").attr("class", "row").attr("opacity", 0), bn = v => `${sign}${Math.round(v)}bn`;
      row.append("text").attr("y", y - (small ? 26 : 30)).attr("font-weight", 600).style("font-size", small ? "13px" : "15px").text(name);
      row.append("text").attr("class", "m").attr("y", y - 10).text(`${about}${bn(e + o)} in total`);
      row.append("rect").attr("y", y).attr("width", W).attr("height", bh).attr("rx", 4).attr("fill", "var(--mid)");
      row.append("rect").attr("y", y).attr("height", bh).attr("rx", 4).attr("fill", "var(--el)").attr("width", 0).transition().delay(animate ? dur(i * 200) : 0).duration(animate ? dur(900) : 0).ease(d3.easeCubicOut).attr("width", x(s));
      row.append("text").attr("x", small ? 9 : 14).attr("y", y + bh / 2 + (small ? 7 : 8)).attr("font-weight", 700).style("font-size", small ? "20px" : "24px").style("fill", "var(--on)").text(pct(s));
      row.append("text").attr("x", small ? 58 : 76).attr("y", y + bh / 2 + 5).style("font-size", size).style("fill", "var(--on)").text(`${i ? (small ? "Machinery, electrical" : "Machinery and electrical") : "Electronics"} ${bn(e)}`);
      row.append("text").attr("x", W - (small ? 9 : 14)).attr("y", y + bh / 2 + 5).attr("text-anchor", "end").style("font-size", size).text(`Other ${bn(o)}`);
    });
  }
  g.selectAll(".row").transition("dim").duration(animate ? dur(500) : 0).attr("opacity", (d, i) => all || !i ? 1 : .22);
}

// Active FDI projects, or their registered capital, by investor, with China picked out against its peers.
function investors(g, animate, money) {
  const get = (who, yr) => { const p = projects.find(p => p.investor === who && p.year === yr); return money ? p.capital / 1e3 : p.projects; };
  const WHO = d3.sort(["Korea", "China", "Japan", "Singapore", "Taiwan", "US", ...(money ? ["Hong Kong"] : [])], k => -get(k, 2025));
  const small = W < 480, m = { t: 18, r: small ? (money ? 134 : 118) : 190, b: 32, l: money ? 36 : 52 };
  const x = d3.scaleLinear([2017, 2025], [m.l, W - m.r]), y = d3.scaleLinear([0, money ? 100 : 11000], [H - m.b, m.t]), num = v => money ? `$${Math.round(v)}bn` : d3.format(",")(v), share = (who, yr) => get(who, yr) / get("Total", yr);
  (money ? [0, 25, 50, 75, 100] : [0, 5000, 10000]).forEach(t => {
    g.append("line").attr("class", "grid").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(t)).attr("y2", y(t));
    g.append("text").attr("class", "m").attr("x", m.l - 8).attr("y", y(t) + 4).attr("text-anchor", "end").text(money ? t : num(t));
  });
  [2017, 2021, 2025].forEach(t => g.append("text").attr("class", "m").attr("x", x(t)).attr("y", H - 8).attr("text-anchor", "middle").text(t));
  const years = d3.range(2017, 2026), ly = WHO.map(k => y(get(k, 2025))), step = small ? 19 : 24;
  for (let i = 1; i < ly.length; i++) ly[i] = Math.max(ly[i], ly[i - 1] + step);
  // China is drawn last so that it sits on top.
  d3.sort(WHO.map((k, i) => [k, i]), w => w[0] === "China").forEach(([k, i]) => {
    const on = k === "China", c = on ? C.cn : "var(--peer)";
    const p = g.append("path").datum(years).attr("fill", "none").attr("stroke", c).attr("stroke-width", on ? 4 : 2).attr("stroke-linejoin", "round").attr("d", d3.line(q => x(q), q => y(get(k, q))));
    const dot = g.append("circle").attr("cx", x(2025)).attr("cy", y(get(k, 2025))).attr("r", on ? 6 : 4).attr("fill", c).attr("stroke", "var(--bg)").attr("stroke-width", 2);
    const t = g.append("text").attr("x", x(2025) + 12).attr("y", ly[i] + 5).style("font-size", small ? "13px" : "15px");
    t.append("tspan").attr("font-weight", on ? 700 : 600).text(k);
    t.append("tspan").attr("dx", 6).style("fill", on ? "var(--ink)" : "var(--mute)").attr("font-weight", on ? 700 : 400).text(small && !money ? pct(share(k, 2025)) : small ? num(get(k, 2025)) : `${num(get(k, 2025))} · ${pct(share(k, 2025))}`);
    if (animate && !still) {
      const L = p.node().getTotalLength(), wait = on ? 700 : 0;
      p.attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L).transition().delay(wait).duration(1400).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0).on("end", () => p.attr("stroke-dasharray", null));
      [dot, t].forEach(s => s.attr("opacity", 0).transition().delay(wait + 1200).duration(300).attr("opacity", 1));
    }
  });
  const guide = g.append("line").attr("class", "grid").attr("y1", m.t).attr("y2", H - m.b).attr("opacity", 0);
  g.append("rect").attr("width", W).attr("height", H).attr("fill", "transparent").on("pointermove", e => {
    const yr = Math.max(2017, Math.min(2025, Math.round(x.invert(d3.pointer(e, g.node())[0]))));
    guide.attr("x1", x(yr)).attr("x2", x(yr)).attr("opacity", 1);
    showTip(e, `${money ? "Registered capital" : "Active projects"}, ${yr}\n${d3.sort(WHO, k => -get(k, yr)).map(k => `${k} ${num(get(k, yr))} (${pct(share(k, yr))})`).join("\n")}`);
  }).on("pointerleave", () => { guide.attr("opacity", 0); hideTip(); });
}

// Two pairs of stacked columns joined by ribbons.
function ribbons(g, animate, { K, P, PANELS, get, unit, tail }) {
  const small = W < 480, gap = small ? 26 : 64, pw = (W - gap) / 2, cw = pw * .3, top = 58, y = d3.scaleLinear([0, 100], [H - 30, top]);
  PANELS.forEach(([m, title], i) => {
    const q = g.append("g").attr("transform", `translate(${i * (pw + gap)},0)`);
    q.append("text").attr("y", 18).attr("font-weight", 700).text(title);
    q.append("text").attr("class", "m").attr("y", 38).text(unit);
    const stack = P.map(p => { let a = 0; return K.map(([k]) => { const v = get(m, k, p), r = [a, a + v, v]; a += v; return r; }); });
    const xs = [0, pw - cw], h = pw / 2;
    K.forEach(([, n, c], j) => {
      const [a, b] = [stack[0][j], stack[1][j]];
      const rib = q.append("path").attr("fill", c).attr("fill-opacity", c === "var(--mid)" ? .6 : .45).attr("d", `M${cw},${y(a[1])}C${h},${y(a[1])} ${h},${y(b[1])} ${xs[1]},${y(b[1])}V${y(b[0])}C${h},${y(b[0])} ${h},${y(a[0])} ${cw},${y(a[0])}Z`);
      const words = small || n.length * 7.6 > xs[1] - cw ? n.split(" ") : [n], mid = (y(a[0]) + y(a[1]) + y(b[0]) + y(b[1])) / 4;
      const name = q.append("text").attr("text-anchor", "middle").attr("font-weight", 600).attr("pointer-events", "none").style("font-size", small ? "12px" : "14px");
      words.forEach((w, z) => name.append("tspan").attr("x", h).attr("y", mid + 5 + (z - (words.length - 1) / 2) * 15).text(w));
      const late = [rib, name];
      [a, b].forEach((s, z) => {
        const r = q.append("rect").attr("x", xs[z]).attr("y", y(s[1])).attr("width", cw).attr("height", y(s[0]) - y(s[1])).attr("fill", c).attr("stroke", "var(--bg)").attr("stroke-width", 2)
          .on("pointermove", e => showTip(e, `${title}, ${P[z].replace("-", " to ")}\n${n}${tail}: ${s[2].toFixed(1)}%`)).on("pointerleave", hideTip);
        if (Math.abs(y(s[1]) - y(s[0])) < 10) return;
        const t = q.append("text").attr("x", xs[z] + cw / 2).attr("y", (y(s[0]) + y(s[1])) / 2 + 6).attr("text-anchor", "middle").attr("font-weight", 700).attr("pointer-events", "none").style("font-size", small || Math.abs(y(s[1]) - y(s[0])) < 18 ? "12px" : "17px").style("fill", c === "var(--mid)" ? "var(--ink)" : "var(--on)").text(`${Math.round(s[2])}%`);
        if (z) late.push(r, t);
      });
      if (animate && !still) late.forEach((s, z) => s.attr("opacity", 0).transition().delay(z > 1 ? 1000 : 500).duration(600).attr("opacity", 1));
    });
    P.forEach((p, z) => q.append("text").attr("class", "m").attr("x", xs[z] + cw / 2).attr("y", H - 8).attr("text-anchor", "middle").text(p.replace("-", "–")));
  });
}

const owners = (g, animate) => ribbons(g, animate, {
  K: [["chinese", "Chinese", C.cn], ["foreign", "Other foreign", "var(--mid)"], ["domestic", "Domestic", C.vn]], P: ["2018-19", "2020-23"],
  PANELS: [["exports_us", "Exports to the US"], ["imports_cn", "Imports from China"]], unit: "% of value", tail: " firms",
  get: (m, k, p) => firms.find(f => f.measure === m && f.group === k && f.period === p).value
});
// One hundred cells: each is one dollar of Vietnam's exports, coloured by the country that generated it.
function hundred(g, animate) {
  const small = W < 480, v = k => Math.round(contentShare("_T", k, 2024)), vn = v("VNM"), cn = v("CHN"), parts = [
    ["Vietnam", vn, C.vn, "Wages, profits and taxes generated in Vietnam"], ["Rest of the world", 100 - vn - cn, "var(--peer)", `Parts and services from other countries. Korea is the largest, at $${v("KOR")}`], ["China", cn, C.cn, "Chinese parts, materials and services inside the product"]];
  g = g.append("g");
  const lw = small ? 0 : Math.min(230, W * .4), foot = small ? 118 : 0, side = Math.min(W - lw, H - foot - 4), c = side / 10, drop = small ? 0 : (H - side) / 2, owner = parts.flatMap(p => d3.range(p[1]).map(() => p));
  g.attr("transform", `translate(0,${drop})`);
  owner.forEach((p, i) => {
    const q = g.append("rect").attr("x", (i % 10) * c + (small ? (W - side) / 2 : 0)).attr("y", Math.floor(i / 10) * c).attr("width", c - 3).attr("height", c - 3).attr("rx", 4).attr("fill", p[2]).on("pointermove", e => showTip(e, `${p[0]}: $${p[1]} of every $100\n${p[3]}`)).on("pointerleave", hideTip);
    if (animate && !still) q.attr("opacity", 0).transition().delay(i * 14).duration(220).attr("opacity", 1);
  });
  parts.forEach(([n, d, col, what], i) => {
    const s = g.append("g").attr("transform", small ? `translate(${i * W / 3},${side + 14})` : `translate(${side + 28},${i * side / 3 + 8})`), room = small ? W / 3 - 8 : W - side - 30, tight = !small && side < 360, size = small ? 11 : tight ? 12 : 14, t = s.append("text");
    s.append("rect").attr("width", small ? W / 3 - 10 : 44).attr("height", 5).attr("rx", 2.5).attr("fill", col);
    t.append("tspan").attr("x", 0).attr("y", small ? 34 : tight ? 33 : 46).attr("font-weight", 700).style("font-size", small || tight ? "24px" : "34px").text(`$${d}`);
    t.append("tspan").attr("x", 0).attr("y", small ? 51 : tight ? 50 : 70).attr("font-weight", 700).style("font-size", small ? "12px" : tight ? "13px" : "15px").text(n);
    const a = []; what.split(" ").forEach(q => a.length && textWidth(`${a.at(-1)} ${q}`, size, 400) <= room ? a[a.length - 1] += ` ${q}` : a.push(q));
    a.slice(0, small ? 4 : 6).forEach((q, z) => t.append("tspan").attr("class", "m").attr("x", 0).attr("y", (small ? 66 : tight ? 66 : 92) + z * (small ? 13 : tight ? 15 : 19)).style("font-size", `${size}px`).text(q));
    appear(s, 300 + [0, vn, 100 - cn][i] * 14, animate);
  });
}
const contentShare = (a, s, y) => content.find(q => q.activity === a && q.source === s && q.year === +y).share * 100;
const origin = (g, animate) => ribbons(g, animate, {
  K: [["CHN", "China", C.cn], ["rest", "Rest of the world", "var(--mid)"], ["VNM", "Vietnam", C.vn]], P: ["2010", "2024"],
  PANELS: [["_T", "All exports"], ["C26", "Electronics"]], unit: "% of value added", tail: "",
  get: (m, k, p) => k === "rest" ? 100 - contentShare(m, "CHN", p) - contentShare(m, "VNM", p) : contentShare(m, k, p)
});

// Horizontal year axis with light gridlines, shared by the line charts below.
function frame(g, x, y, m, years, ticks, fmt = d => d) {
  ticks.forEach(t => {
    g.append("line").attr("class", "grid").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(t)).attr("y2", y(t));
    g.append("text").attr("class", "m").attr("x", m.l - 8).attr("y", y(t) + 4).attr("text-anchor", "end").text(fmt(t));
  });
  years.forEach(t => g.append("text").attr("class", "m").attr("x", x(t)).attr("y", H - 8).attr("text-anchor", "middle").text(t));
}
const appear = (s, wait, animate) => { if (animate && !still) s.attr("opacity", 0).transition().delay(wait).duration(400).attr("opacity", 1); };
// Wipes a group in from the left.
function wipe(g, id, x0, x1, animate) {
  const r = g.append("clipPath").attr("id", id).append("rect").attr("x", x0).attr("y", -30).attr("height", H + 60).attr("width", animate && !still ? 0 : x1 - x0 + 10);
  if (animate) r.transition().duration(animate ? dur(1800) : 0).ease(d3.easeCubicInOut).attr("width", x1 - x0 + 10);
  return g.append("g").attr("clip-path", `url(#${id})`);
}

const MILESTONES = [[1995, "Diplomatic relations"], [2001, "Bilateral Trade Agreement"], [2007, "Vietnam joins the WTO"], [2023, "Strategic partnership"]];
function history30(g, animate) {
  const small = W < 480, m = { t: 30, r: small ? 58 : 84, b: 32, l: 52 }, d = yearly.map(q => ({ year: q.year, v: (q.imports + q.exports) / 1e3 }));
  const x = d3.scaleLinear([1994, 2025], [m.l, W - m.r]), y = d3.scaleLog([.1, 400], [H - m.b, m.t]);
  frame(g, x, y, m, [1995, 2005, 2015, 2025], [.1, 1, 10, 100], t => t < 1 ? "$0.1bn" : `$${t}bn`);
  const body = wipe(g, "wipe-history", m.l, W - m.r, animate);
  body.append("path").datum(d).attr("fill", "none").attr("stroke", C.vn).attr("stroke-width", 3.5).attr("d", d3.line(q => x(q.year), q => y(q.v)));
  MILESTONES.forEach(([yr, name], i) => {
    const v = d.find(q => q.year === yr).v, end = i === 3, s = g.append("g"), drop = [12, small ? 14 : 34, 34, 54][i];
    const words = small && i ? name.split(" ").reduce((a, w) => (a.length && (a.at(-1) + w).length < 15 ? a[a.length - 1] += ` ${w}` : a.push(w), a), []) : [name];
    s.append("line").attr("x1", x(yr)).attr("x2", x(yr)).attr("y1", y(v) + 8).attr("y2", y(v) + drop).attr("stroke", "var(--mute)");
    s.append("circle").attr("cx", x(yr)).attr("cy", y(v)).attr("r", 5.5).attr("fill", "var(--ink)").attr("stroke", "var(--bg)").attr("stroke-width", 2);
    const t = s.append("text").attr("text-anchor", end ? "end" : "start").attr("class", "h").style("font-size", small ? "12px" : "14px"), tx = x(yr) + (end ? 6 : -4), y0 = y(v) + drop + 16;
    t.append("tspan").attr("x", tx).attr("y", y0).attr("font-weight", 700).text(yr);
    words.forEach(w => t.append("tspan").attr("x", tx).attr("dy", 16).text(w));
    appear(s, 200 + (yr - 1994) * 55, animate);
  });
  const last = d.at(-1), t = g.append("text").attr("x", x(2025) + 10).attr("y", y(last.v) + 5).attr("font-weight", 700).text(`$${Math.round(last.v)}bn`);
  appear(t, 1700, animate);
  hoverYear(g, x, 1994, 2025, yr => { const q = d.find(p => p.year === yr); return `${yr}\nTotal goods trade $${q.v < 1 ? q.v.toFixed(2) : q.v.toFixed(1)}bn`; }, m);
}

// Crosshair and tooltip for charts with one column of data per year.
function hoverYear(g, x, a, b, text, m) {
  const guide = g.append("line").attr("class", "grid").attr("y1", m.t).attr("y2", H - m.b).attr("opacity", 0);
  g.append("rect").attr("width", W).attr("height", H).attr("fill", "transparent").on("pointermove", e => {
    const yr = Math.max(a, Math.min(b, Math.round(x.invert(d3.pointer(e, g.node())[0]))));
    guide.attr("x1", x(yr)).attr("x2", x(yr)).attr("opacity", 1); showTip(e, text(yr));
  }).on("pointerleave", () => { guide.attr("opacity", 0); hideTip(); });
}

function gap(g, animate) {
  const m = { t: 24, r: W < 480 ? 104 : 150, b: 32, l: 40 }, d = yearly.filter(q => q.year >= 2010), z = d.at(-1);
  const x = d3.scaleLinear([2010, 2025], [m.l, W - m.r]), y = d3.scaleLinear([0, 210], [H - m.b, m.t]), k = v => y(v / 1e3);
  frame(g, x, y, m, [2010, 2017, 2025], [0, 50, 100, 150, 200]);
  const body = wipe(g, "wipe-gap", m.l, W - m.r, animate);
  body.append("path").datum(d).attr("fill", C.vn).attr("fill-opacity", .3).attr("d", d3.area(q => x(q.year), q => k(q.exports), q => k(q.imports)));
  [["imports", C.vn], ["exports", C.us]].forEach(([f, c]) => body.append("path").datum(d).attr("fill", "none").attr("stroke", c).attr("stroke-width", 3.5).attr("stroke-linejoin", "round").attr("d", d3.line(q => x(q.year), q => k(q[f]))));
  const ends = g.append("g"), lx = x(2025) + 12;
  [["imports", "Imports", C.vn], ["exports", "Exports", C.us]].forEach(([f, n, c]) => {
    ends.append("circle").attr("cx", x(2025)).attr("cy", k(z[f])).attr("r", 5.5).attr("fill", c);
    const t = ends.append("text").attr("y", k(z[f]) + 2).attr("font-weight", 600); t.append("tspan").attr("x", lx).text(n); t.append("tspan").attr("x", lx).attr("dy", 18).text(`$${Math.round(z[f] / 1e3)}bn`);
  });
  const mid = (k(z.imports) + k(z.exports)) / 2;
  ends.append("path").attr("fill", "none").attr("stroke", "var(--ink)").attr("stroke-width", 1.5).attr("d", `M${lx - 4},${k(z.imports) + 34}V${k(z.exports) - 24}`);
  const t = ends.append("text").attr("y", mid).attr("font-weight", 700).style("font-size", W < 480 ? "17px" : "22px"); t.append("tspan").attr("x", lx + 6).text(`$${Math.round((z.imports - z.exports) / 1e3)}bn`); t.append("tspan").attr("x", lx + 6).attr("dy", 18).attr("font-weight", 400).style("font-size", "13px").text("US deficit");
  appear(ends, 1600, animate);
  hoverYear(g, x, 2010, 2025, yr => { const q = d.find(p => p.year === yr), f = v => `$${(v / 1e3).toFixed(1)}bn`; return `${yr}\nImports ${f(q.imports)}\nExports ${f(q.exports)}\nDeficit ${f(q.imports - q.exports)}`; }, m);
}

// Bars that re-rank from one year to the next.
function rank(g, end, animate) {
  const N = 8, small = W < 480, l = small ? 74 : 104, r = small ? 58 : 76, top = 46, rh = (H - top - 6) / N, x = d3.scaleLinear([0, 420], [0, W - l - r]);
  const names = s => s.replace("Korea, South", "Korea"), colour = c => c === "Vietnam" ? C.vn : c === "China" ? C.cn : "var(--peer)";
  const of = yr => deficits.filter(q => q.year === yr).sort((a, b) => b.deficit - a.deficit).slice(0, N);
  if (g.select(".tick").empty()) { g.append("text").attr("class", "tick").attr("x", W).attr("y", 26).attr("text-anchor", "end").attr("font-weight", 700).style("font-size", small ? "22px" : "30px"); }
  const show = (yr, ms) => {
    g.select(".tick").text(yr === 2026 ? `Jan–${lastMonth} 2026` : yr);
    const T = d3.transition().duration(ms).ease(d3.easeCubicInOut), pos = (d, i) => `translate(0,${top + i * rh})`;
    g.selectAll(".bar").data(of(yr), d => d.country).join(e => {
      const b = e.append("g").attr("class", "bar").attr("transform", `translate(0,${H + 10})`).attr("opacity", 0);
      b.append("rect").attr("x", l).attr("height", rh * .68).attr("rx", 4).attr("fill", d => colour(d.country)).attr("width", 0);
      b.append("text").attr("class", "nm").attr("x", l - 10).attr("y", rh * .34 + 5).attr("text-anchor", "end").attr("font-weight", d => ["Vietnam", "China"].includes(d.country) ? 700 : 400).style("font-size", small ? "13px" : "15px").text(d => names(d.country));
      b.append("text").attr("class", "vl").attr("y", rh * .34 + 5).attr("x", l + 8).attr("font-weight", 600).style("font-size", small ? "13px" : "15px");
      b.on("pointermove", (ev, d) => showTip(ev, `${names(d.country)}, ${d.year === 2026 ? `Jan–${lastMonth} 2026` : d.year}\nUS imports $${Math.round(d.imports / 1e3)}bn\nUS exports $${Math.round(d.exports / 1e3)}bn`)).on("pointerleave", hideTip);
      return b;
    }, u => u, ex => ex.transition(T).attr("opacity", 0).attr("transform", `translate(0,${H + 10})`).remove())
      .call(s => { s.transition(T).attr("transform", pos).attr("opacity", 1); s.select("rect").transition(T).attr("width", d => x(d.deficit / 1e3)); s.select(".vl").text(d => `$${Math.round(d.deficit / 1e3)}bn`).transition(T).attr("x", d => l + x(d.deficit / 1e3) + 8); });
  };
  show(end, animate ? dur(1100) : 0);
}

const PARTNERS = ["US", "EU", "Hong Kong", "Japan", "ASEAN", "Taiwan", "Korea", "China"];
const vnt = (yr, flow, who) => vntrade.find(q => q.year === yr && q.flow === flow && q.group === who).value / 1e3;
function world(g, yr, animate) {
  const small = W < 480, l = small ? 70 : 92, r = small ? 58 : 84, top = 40, rh = (H - top) / PARTNERS.length, bh = rh * .56, span = W - l - r, x0 = l + span * .55, k = span * .55 / 190;
  if (g.select(".row").empty()) {
    g.append("text").attr("class", "m").attr("x", x0 - 8).attr("y", 16).attr("text-anchor", "end").text("← Imports");
    g.append("text").attr("class", "m").attr("x", x0 + 8).attr("y", 16).text("Exports →");
    g.append("text").attr("class", "m").attr("x", W).attr("y", 16).attr("text-anchor", "end").text("Balance");
    const s = g.selectAll(".row").data(PARTNERS).join("g").attr("class", "row").attr("transform", (d, i) => `translate(0,${top + i * rh})`);
    s.append("text").attr("y", bh / 2 + 5).attr("font-weight", d => d === "US" || d === "China" ? 700 : 400).style("font-size", small ? "13px" : "15px").text(d => d);
    s.append("rect").attr("class", "im").attr("x", x0 - 1).attr("height", bh).attr("rx", 4).attr("fill", d => d === "China" ? C.cn : "var(--peer)").attr("width", 0);
    s.append("rect").attr("class", "ex").attr("x", x0 + 1).attr("height", bh).attr("rx", 4).attr("fill", C.vn).attr("width", 0);
    s.append("text").attr("class", "ba").attr("x", W).attr("y", bh / 2 + 5).attr("text-anchor", "end").attr("font-weight", 700).style("font-size", small ? "13px" : "15px");
    s.append("rect").attr("width", W).attr("height", rh).attr("fill", "transparent").on("pointermove", (e, d) => { const q = g.node().yr; showTip(e, `${d}, ${q}\nExports $${vnt(q, "exports", d).toFixed(1)}bn\nImports $${vnt(q, "imports", d).toFixed(1)}bn`); }).on("pointerleave", hideTip);
  }
  g.node().yr = yr;
  const T = d3.transition().duration(animate ? dur(1300) : 0).ease(d3.easeCubicInOut), s = g.selectAll(".row");
  s.select(".ex").transition(T).attr("width", d => vnt(yr, "exports", d) * k);
  s.select(".im").transition(T).attr("x", d => x0 - 1 - vnt(yr, "imports", d) * k).attr("width", d => vnt(yr, "imports", d) * k);
  s.select(".ba").transition(T).textTween(function (d) { const b = vnt(yr, "exports", d) - vnt(yr, "imports", d), i = d3.interpolateNumber(this.now ?? 0, b); this.now = b; return t => { const v = Math.round(i(t)); return `${v < 0 ? "−" : v > 0 ? "+" : ""}$${Math.abs(v)}bn`; }; });
}

// Two balances on either side of zero.
// Dollars and share in separate panels, so that neither needs a second axis.
function level(g, animate) {
  const small = W < 480, D = content.filter(q => q.activity === "_T" && q.source === "VNM").sort((a, b) => a.year - b.year), gap = small ? 20 : 56, pw = (W - gap) / 2, ph = H;
  [["Billion dollars", q => q.value / 1e3, 250, v => `$${Math.round(v)}bn`], ["% of export value", q => q.share * 100, 100, v => `${Math.round(v)}%`]].forEach(([name, get, max, show], i) => {
    const q = g.append("g").attr("transform", `translate(${i * (pw + gap)},0)`), x = d3.scaleLinear([2010, 2024], [small ? 16 : 26, pw - (small ? 26 : 30)]), y = d3.scaleLinear([0, max], [ph - 28, 48]);
    q.append("text").attr("y", 14).attr("font-weight", 700).text(name);
    q.append("line").attr("x2", pw).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", "var(--mute)");
    (small ? [2010, 2024] : [2010, 2015, 2020, 2024]).forEach(yr => q.append("text").attr("class", "m").attr("x", x(yr)).attr("y", ph - 8).attr("text-anchor", "middle").text(yr));
    const body = wipe(q, `wipe-level${i}`, 0, pw, animate);
    body.append("path").datum(D).attr("fill", C.vn).attr("fill-opacity", .25).attr("d", d3.area(p => x(p.year), y(0), p => y(get(p))));
    body.append("path").datum(D).attr("fill", "none").attr("stroke", C.vn).attr("stroke-width", 3.5).attr("stroke-linejoin", "round").attr("d", d3.line(p => x(p.year), p => y(get(p))));
    D.forEach((p, z) => {
      body.append("circle").attr("cx", x(p.year)).attr("cy", y(get(p))).attr("r", 4.5).attr("fill", C.vn);
      body.append("circle").attr("cx", x(p.year)).attr("cy", y(get(p))).attr("r", 16).attr("fill", "transparent").on("pointermove", e => showTip(e, `${p.year}\n${show(get(p))}`)).on("pointerleave", hideTip);
      if (z && z < D.length - 1) return;
      appear(q.append("text").attr("x", x(p.year) + (z || i ? 0 : 8)).attr("y", y(get(p)) + (z || i ? -14 : small ? 22 : 30)).attr("text-anchor", z || i ? "middle" : "start").attr("font-weight", 700).style("font-size", small ? "18px" : "24px").text(show(get(p))), z ? 1600 : 300, animate);
    });
  });
}
function mirror(g, animate, up, down, max, min, id, other) {
  const m = { t: 24, r: W < 480 ? 112 : 168, b: 32, l: 48 }, yrs = d3.range(2015, 2026), x = d3.scaleLinear([2015, 2025], [m.l, W - m.r]), y = d3.scaleLinear([min, max], [H - m.b, m.t]);
  const bal = (w, yr) => vnt(yr, "exports", w) - vnt(yr, "imports", w);
  frame(g, x, y, m, [2015, 2020, 2025], y.ticks(6), t => t < 0 ? `−${-t}` : t);
  const body = wipe(g, id, m.l, W - m.r, animate);
  [up, down].forEach(([w, name, c]) => {
    body.append("path").datum(yrs).attr("fill", c).attr("fill-opacity", .35).attr("d", d3.area(q => x(q), y(0), q => y(bal(w, q))));
    body.append("path").datum(yrs).attr("fill", "none").attr("stroke", c).attr("stroke-width", 3.5).attr("stroke-linejoin", "round").attr("d", d3.line(q => x(q), q => y(bal(w, q))));
    if (other) body.append("path").datum(yrs).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2).attr("stroke-dasharray", "2 6").attr("stroke-linecap", "round").attr("d", d3.line(q => x(q), q => y(other[w](q))));
    const v = bal(w, 2025), s = g.append("g"), t = s.append("text").attr("y", y(v) + 6);
    s.append("circle").attr("cx", x(2025)).attr("cy", y(v)).attr("r", 5.5).attr("fill", c);
    t.append("tspan").attr("x", x(2025) + 12).attr("font-weight", 700).style("font-size", W < 480 ? "18px" : "24px").text(`${v < 0 ? "−" : "+"}$${Math.round(Math.abs(v))}bn`);
    t.append("tspan").attr("x", x(2025) + 12).attr("dy", 18).style("font-size", "13px").text(name);
    if (other) {
      const o = other[w](2025), oy = y(o) + (o > v ? Math.min(0, y(v) - y(o) - 34) : 0), e = s.append("text").attr("y", oy + 5).style("font-size", "13px").style("fill", "var(--mute)");
      s.append("circle").attr("cx", x(2025)).attr("cy", y(o)).attr("r", 4).attr("fill", "var(--bg)").attr("stroke", c).attr("stroke-width", 2);
      e.append("tspan").attr("x", x(2025) + 12).attr("font-weight", 600).text(`${o < 0 ? "−" : "+"}${usd(Math.abs(o))}`); e.append("tspan").attr("dx", W < 480 ? 3 : 5).text(W < 480 ? w : `${w} data`);
    }
    appear(s, 1600, animate);
  });
  g.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", "var(--mute)");
  hoverYear(g, x, 2015, 2025, yr => `${yr}\n${[up, down].map(([w, name]) => { const v = bal(w, yr); return `${name} ${v < 0 ? "−" : "+"}$${Math.abs(v).toFixed(1)}bn${other ? ` (${w} reports ${usd(Math.abs(other[w](yr)))})` : ""}`; }).join("\n")}`, m);
}

const GROUPS = { "Electronics and machinery": "#7350ea", "Clothing, shoes and bags": "#d63a5c", "Furniture and toys": "#ffcf9b", "Food and other goods": "#99f8fe" };
const pen = document.createElement("canvas").getContext("2d");
const textWidth = (str, size, weight) => { pen.font = `${weight} ${size}px "Be Vietnam Pro", sans-serif`; return pen.measureText(str).width; };
// The largest label that fits a tile. Bigger shares start from a bigger size, and the value is dropped before the text gets tiny.
// White or black text, whichever reads better on the panel colour.
const inkOn = hex => {
  const { r, g, b } = d3.rgb(hex), f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, l = .2126 * f(r) + .7152 * f(g) + .0722 * f(b);
  return 1.05 / (l + .05) >= 4.5 ? "#fff" : "#000";
};
// Every label is set at one size. It shrinks only when its tile has no room.
function fitLabel(name, share, value, w, h, base) {
  const pct = share < .01 ? `${(share * 100).toFixed(1)}%` : `${Math.round(share * 100)}%`, words = name.split(" ");
  const at = (size, rest) => {
    const pad = size < 9 ? 3 : 6, room = w - 2 * pad, a = [];
    words.forEach(q => a.length && textWidth(`${a.at(-1)} ${q}`, size, 600) <= room ? a[a.length - 1] += ` ${q}` : a.push(q));
    if (a.some(q => textWidth(q, size, 600) > room) || rest.some(q => textWidth(q, size, 400) > room)) return null;
    return (a.length + rest.length) * size * 1.2 + pad * 1.2 <= h ? { size, pad, a, rest } : null;
  };
  const lines = [[value, pct], [`${value} · ${pct}`], [pct]];
  for (let q = base; q >= 4; q -= .5) for (const rest of q > 6 ? lines : [...lines, []]) { const f = at(q, rest); if (f) return f; }
  return null;
}

// Both years fill the frame, so the areas compare shares. Products too small to label join "Other" for that year.
// The treemap's products on one scale: a hollow dot for 2017 slides to a solid dot for 2025.
function shareDots(g, animate) {
  const small = W < 480, tot = k => d3.sum(tree, t => t[k]), a = tot("y2017"), b = tot("y2025"), D = tree.filter(t => t.label !== "Other").sort((p, q) => q.y2025 - p.y2025).slice(0, 10).map(t => ({ ...t, s17: 100 * t.y2017 / a, s25: 100 * t.y2025 / b }));
  const l = small ? 108 : 176, r = small ? 100 : 150, top = 46, rh = (H - top - 6) / D.length, x = d3.scaleLinear([0, 18], [l + 8, W - r - 22]), rad = small ? 5.5 : 8, size = small ? "12px" : "14px", val = v => v < .95 ? v.toFixed(1) : `${Math.round(v)}`;
  const K = [["2017", "none"], ["2025", "var(--ink)"]]; K.forEach(([t, f], i) => { g.append("circle").attr("cx", l + 12 + i * 62).attr("cy", 9).attr("r", 5.5).attr("fill", f).attr("stroke", "var(--ink)").attr("stroke-width", 2); g.append("text").attr("x", l + 22 + i * 62).attr("y", 14).style("font-size", "13px").text(t); });
  const cols = [[W - (small ? 48 : 70), 2017], [W, 2025]];
  g.append("text").attr("x", W).attr("y", 14).attr("text-anchor", "end").style("font-size", "13px").text("Import value");
  cols.forEach(([cx, yr]) => g.append("text").attr("class", "m").attr("x", cx).attr("y", top - 9).attr("text-anchor", "end").text(yr));
  [0, 5, 10, 15].forEach(t => { g.append("line").attr("class", "grid").attr("x1", x(t)).attr("x2", x(t)).attr("y1", top - 4).attr("y2", H - 4); g.append("text").attr("class", "m").attr("x", x(t)).attr("y", top - 9).attr("text-anchor", "middle").text(`${t}%`); });
  D.forEach((d, i) => {
    const y = top + (i + .5) * rh, c = `color-mix(in oklab, ${GROUPS[d.group]} 78%, white)`, wait = animate ? dur(500 + i * 70) : 0, T = animate ? dur(900) : 0;
    g.append("text").attr("y", y + 5).attr("font-weight", 600).style("font-size", size).text(small ? d.label.replace("Phones & network gear", "Phones, network") : d.label);
    g.append("line").attr("x1", x(d.s17)).attr("x2", x(d.s17)).attr("y1", y).attr("y2", y).attr("stroke", c).attr("stroke-width", small ? 4 : 6).attr("stroke-opacity", .5).transition().delay(wait).duration(T).ease(d3.easeCubicInOut).attr("x2", x(d.s25));
    g.append("circle").attr("cx", x(d.s17)).attr("cy", y).attr("r", rad - 1).attr("fill", "var(--bg)").attr("stroke", c).attr("stroke-width", 2.5);
    g.append("circle").attr("cx", x(d.s17)).attr("cy", y).attr("r", rad).attr("fill", c).attr("opacity", animate ? 0 : 1).transition().delay(wait).duration(T).ease(d3.easeCubicInOut).attr("opacity", 1).attr("cx", x(d.s25));
    const up = d.s25 >= d.s17;
    const n = g.append("text").attr("x", x(d.s25) + (up ? 1 : -1) * (rad + 5)).attr("y", y + 5).attr("text-anchor", up ? "start" : "end").attr("class", "h").attr("font-weight", 700).style("font-size", size).text(`${val(d.s25)}%`);
    appear(n, 1200 + i * 70, animate);
    cols.forEach(([cx, yr], k) => g.append("text").attr("x", cx).attr("y", y + 5).attr("text-anchor", "end").attr("font-weight", k ? 700 : 400).style("font-size", size).text(d[`y${yr}`] < .05 ? "<$0.1bn" : `$${d[`y${yr}`].toFixed(d[`y${yr}`] < 9.95 ? 1 : 0)}bn`));
    g.append("rect").attr("y", y - rh / 2).attr("width", W).attr("height", rh).attr("fill", "transparent").on("pointermove", e => showTip(e, `${d.label}, HS ${d.code}\n2017 ${d.s17.toFixed(1)}%, ${money(d.y2017)}\n2025 ${d.s25.toFixed(1)}%, ${money(d.y2025)}`)).on("pointerleave", hideTip);
  });
}
// One treemap for two sets of figures: products in 2017 and 2025, or partners by exports and imports. "cols" names the two.
const TREES = {
  tree: { rows: tree.map(t => ({ ...t, id: t.code })), groups: GROUPS, cols: { y2017: "2017", y2025: "2025" }, min: .007 },
  partner: { rows: partners.map(q => ({ id: q.partner, label: q.partner === "Not listed" ? "Other" : q.partner, group: q.region, exports: q.exports / 1e3, imports: q.imports / 1e3 })),
    groups: { US: "#3b63da", China: "#ff7a80", "Rest of Asia": "#ffcb85", Europe: "#8af3f7", "Rest of the world": "#b79bff" }, cols: { exports: "Exports", imports: "Imports" }, min: .006 }
};
function treemap(g, { rows, groups, cols, min }, key, animate) {
  const small = W < 480, base = small ? 12 : 14, top = small ? 64 : W < 760 ? 46 : 30, total = d3.sum(rows, t => t[key]), order = Object.keys(groups), keys = Object.keys(cols);
  const shown = order.map(n => {
    const all = rows.filter(t => t.group === n), keep = all.filter(t => t.label !== "Other" && t[key] / total >= (small ? .01 : min)), rest = all.filter(t => !keep.includes(t));
    return { n, children: rest.length ? [...keep, { id: `rest-${n}`, group: n, label: "Other", ...Object.fromEntries(keys.map(k => [k, d3.sum(rest, t => t[k])])) }] : keep };
  });
  const share = (v, k = key) => { const q = 100 * v / d3.sum(rows, t => t[k]); return q < 1 ? `${q.toFixed(1)}%` : `${Math.round(q)}%`; };
  g.select(".lg").remove();
  { const lg = g.append("g").attr("class", "lg"); let lx = 0, ly = 0;
    shown.forEach(({ n, children }) => {
      const t = lg.append("text").style("font-size", small ? "12px" : "13px").text(`${n} `), q = share(d3.sum(children, q => q[key]));
      t.append("tspan").attr("font-weight", 700).text(q);
      const wd = 17 + textWidth(`${n} `, small ? 12 : 13, 400) + textWidth(q, small ? 12 : 13, 700);
      if (lx + wd > W) { lx = 0; ly += 19; }
      t.attr("x", lx + 17).attr("y", ly + 11); lg.append("rect").attr("x", lx).attr("y", ly).attr("width", 12).attr("height", 12).attr("rx", 3).style("fill", groups[n]); lx += wd + 18;
    }); }
  const root = d3.hierarchy({ children: shown }).sum(t => t[key] || 0).sort((a, b) => b.value - a.value);
  d3.treemap().tile(d3.treemapSquarify.ratio(1)).size([W, H - top - 6]).paddingInner(2)(root);
  const T = d3.transition().duration(animate ? dur(1600) : 0).ease(d3.easeCubicInOut), at = d => `translate(${d.x0},${top + d.y0})`, w = d => Math.max(0, d.x1 - d.x0), h = d => Math.max(0, d.y1 - d.y0);
  const s = g.selectAll(".tile").data(root.leaves(), d => d.data.id).join(e => {
    const t = e.append("g").attr("class", "tile").attr("transform", at).attr("opacity", 0);
    t.append("rect").attr("rx", 3).style("fill", d => groups[d.data.group]).attr("width", w).attr("height", h);
    t.append("text").attr("class", "n").style("fill", d => inkOn(groups[d.data.group])).attr("pointer-events", "none");
    t.on("pointermove", (ev, d) => showTip(ev, `${d.data.label === "Other" ? `Other: ${d.data.group.toLowerCase()}` : d.data.label}\n${keys.map(k => `${cols[k]} ${money(d.data[k])}, ${share(d.data[k], k)}`).join("\n")}`)).on("pointerleave", hideTip);
    return t;
  }, u => u, x => { x.lower().select(".n").attr("opacity", 0); return x.transition(T).attr("opacity", 0).remove(); });
  // The largest tiles move on top of the others.
  s.sort((a, b) => a.value - b.value);
  s.transition(T).attr("transform", at).attr("opacity", 1);
  s.select("rect").transition(T).attr("width", w).attr("height", h);
  s.select(".n").attr("opacity", 0).each(function (d) {
    const t = d3.select(this).text(null), f = (() => {
      // A sideways label is the last resort, for tiles too narrow for readable text.
      const make = (a, b) => fitLabel(d.data.label, d.data[key] / total, money(d.data[key]), a, b, base), flat = make(w(d), h(d)), turned = h(d) > w(d) ? make(h(d), w(d)) : null;
      return turned && (!flat || flat.size < 8 && turned.size > flat.size * 1.4) ? { ...turned, turned: true } : flat;
    })();
    t.attr("transform", f && f.turned ? `translate(${w(d)},0) rotate(90)` : null); if (!f) return;
    let y = f.pad * .6 + f.size * .95;
    f.a.forEach(q => { t.append("tspan").attr("x", f.pad).attr("y", y).attr("font-weight", 600).style("font-size", `${f.size}px`).text(q); y += f.size * 1.2; });
    f.rest.forEach(q => { t.append("tspan").attr("x", f.pad).attr("y", y).style("font-size", `${f.size}px`).text(q); y += f.size * 1.2; });
  }).transition().delay(animate ? dur(1300) : 0).duration(animate ? dur(300) : 0).attr("opacity", 1);
}

// Tariff steps above, monthly imports below, on one time axis. Each scroll step lights up one tariff period.
function tariff(g, scene, animate, fresh) {
  const small = W < 480, l = 40, r = small ? 86 : 132, day = d3.utcParse("%Y-%m-%d"), nice = d3.utcFormat("%-d %b %Y"), x = d3.scaleUtc([day("2025-01-01"), day("2027-01-01")], [l, W - r]), split = H * .44, y1 = d3.scaleLinear([0, 40], [split - 8, 34]), y2 = d3.scaleLinear([0, 40], [H - 26, split + 44]);
  const now = +scene.slice(6), mon = monthly.filter(q => q.country === "Vietnam" && q.year >= 2025), T = d3.transition("focus").duration(animate ? dur(500) : 0);
  if (fresh) {
    const head = (y, t) => g.append("text").attr("x", 0).attr("y", y).attr("font-weight", 600).style("font-size", small ? "13px" : "14px").text(t);
    head(12, "Additional US duty on Vietnam, %"); head(split + 26, "US imports from Vietnam per month, billion dollars");
    [y1, y2].forEach(y => [0, 20, 40].forEach(t => { g.append("line").attr("class", "grid").attr("x1", l).attr("x2", W - r).attr("y1", y(t)).attr("y2", y(t)); g.append("text").attr("class", "m").attr("x", l - 8).attr("y", y(t) + 4).attr("text-anchor", "end").text(t); }));
    [["2025-01-01", "2025"], ["2026-01-01", "2026"]].forEach(([d, t]) => g.append("text").attr("class", "m").attr("x", x(day(d))).attr("y", H - 6).text(t));
    const bw = (x(day("2025-02-01")) - x(day("2025-01-01"))) * .78;
    mon.forEach(q => {
      const mid = Date.UTC(q.year, q.month - 1, 15), k = timeline.findIndex(p => mid >= +day(p.start) && mid < +day(p.end)) + 1;
      g.append("rect").attr("class", "mon").attr("data-k", k).attr("x", x(Date.UTC(q.year, q.month - 1, 1)) + 1).attr("width", bw).attr("rx", 2).attr("fill", C.vn).attr("y", y2(q.imports / 1e3)).attr("height", y2(0) - y2(q.imports / 1e3)).attr("opacity", .35)
        .on("pointermove", e => showTip(e, `${MON[q.month - 1]} ${q.year}\nImports $${(q.imports / 1e3).toFixed(1)}bn\nExports $${(q.exports / 1e3).toFixed(1)}bn`)).on("pointerleave", hideTip);
    });
    const last = mon.at(-1);
    g.append("text").attr("x", x(Date.UTC(last.year, last.month, 1)) + 6).attr("y", y2(last.imports / 1e3) + 12).attr("font-weight", 700).text(`$${(last.imports / 1e3).toFixed(1)}bn`);
    timeline.forEach((q, i) => {
      const a = x(day(q.start)), b = x(day(q.end)), s = g.append("g").attr("class", "per").attr("data-k", i + 1).attr("opacity", .35);
      s.append("rect").attr("x", a).attr("width", b - a - 1).attr("y", y1(q.rate)).attr("height", y1(0) - y1(q.rate)).attr("fill", C.us).attr("fill-opacity", .4);
      s.append("line").attr("x1", a).attr("x2", b - 1).attr("y1", y1(q.rate)).attr("y2", y1(q.rate)).attr("stroke", C.us).attr("stroke-width", 4);
      s.append("text").attr("x", (a + b) / 2).attr("y", y1(q.rate) - 9).attr("text-anchor", "middle").attr("font-weight", 700).style("font-size", small ? "13px" : "17px").text(`${q.rate}%`);
      if (!small) s.append("text").attr("x", (a + b) / 2).attr("y", y1(0) - 8).attr("text-anchor", "middle").style("font-size", "13px").text(q.basis);
      s.on("pointermove", e => showTip(e, `${q.basis}, ${q.rate}%\n${nice(day(q.start))} to ${i === timeline.length - 1 ? "present" : nice(day(q.end) - 864e5)}`)).on("pointerleave", hideTip);
    });
    // Proposals sit in their own panel, off the time axis, because they have no start date.
    const nx = g.append("g").attr("class", "per").attr("data-k", 5).attr("opacity", .35), a = W - r + (small ? 10 : 16), mid = (a + W) / 2;
    nx.append("rect").attr("x", a).attr("y", y1(40) - 8).attr("width", W - a).attr("height", y1(0) - y1(40) + 8).attr("rx", 8).attr("fill", "none").attr("stroke", "var(--mute)").attr("stroke-dasharray", "3 4");
    [[20, "Deal"], [35, "No deal"]].forEach(([v, n]) => { nx.append("line").attr("x1", a + 10).attr("x2", W - 10).attr("y1", y1(v)).attr("y2", y1(v)).attr("stroke", "var(--ink)").attr("stroke-width", 2.5).attr("stroke-dasharray", "2 6").attr("stroke-linecap", "round"); nx.append("text").attr("x", mid).attr("y", y1(v) + (small ? 13 : 19)).attr("text-anchor", "middle").attr("font-weight", 700).style("font-size", small ? "10.5px" : "14px").text(`${n} ${v}%`); });
    if (small) nx.append("text").attr("x", mid).attr("y", 12).attr("text-anchor", "middle").style("font-size", "12px").text("Proposed");
    else ["Proposed,", "no start date"].forEach((q, i) => nx.append("text").attr("class", "m").attr("x", mid).attr("y", y1(0) - 24 + i * 15).attr("text-anchor", "middle").style("font-size", "12.5px").text(q));
  }
  g.selectAll(".per,.mon").each(function () { d3.select(this).transition(T).attr("opacity", +this.dataset.k === now ? 1 : .35); });
}

const PRODUCTS = d3.groups(cover, q => q.product).map(([n, q]) => { const f = s => q.find(p => p.status === s)?.value ?? 0; return { n, covered: f("covered"), exempt: f("exempt"), s232: f("section232") }; })
  .sort((a, b) => (a.n === "All other goods") - (b.n === "All other goods") || d3.sum([b.covered, b.exempt, b.s232]) - d3.sum([a.covered, a.exempt, a.s232]));
function coverBars(g, animate) {
  const small = W < 480, S = [["exempt", "Exempt", "var(--peer)"], ["covered", "Pays the duty", C.us], ["s232", "Sector tariffs instead", "var(--gold)"]], top = 40, rh = (H - top) / PRODUCTS.length, x = d3.scaleLinear([0, 49], [0, W - 52]);
  let lx = 0; S.forEach(([, n, c]) => { g.append("rect").attr("x", lx).attr("y", 2).attr("width", 12).attr("height", 12).attr("rx", 3).style("fill", c); g.append("text").attr("x", lx + 17).attr("y", 13).style("font-size", small ? "12px" : "13px").text(n); lx += n.length * (small ? 6.4 : 7.4) + (small ? 28 : 40); });
  PRODUCTS.forEach((p, i) => {
    const q = g.append("g").attr("transform", `translate(0,${top + i * rh})`); let a = 0;
    q.append("text").attr("y", 10).style("font-size", small ? "12.5px" : "14px").text(p.n);
    S.forEach(([k, n, c]) => { if (p[k] < .05) return; const x0 = x(a), w = x(p[k]); a += p[k]; q.append("rect").attr("y", 17).attr("height", Math.max(8, rh - 30)).attr("rx", 3).style("fill", c).attr("x", 0).attr("width", 0).on("pointermove", e => showTip(e, `${p.n}\n${n}: $${p[k].toFixed(1)}bn`)).on("pointerleave", hideTip).transition().delay(animate ? dur(i * 90) : 0).duration(animate ? dur(800) : 0).attr("x", x0).attr("width", Math.max(1, w - 2)); });
    const t = q.append("text").attr("x", x(a) + 8).attr("y", 17 + Math.max(8, rh - 30) / 2 + 5).attr("font-weight", 600).style("font-size", "13px").text(`$${Math.round(a)}bn`); appear(t, 700 + i * 90, animate);
  });
}

function rivals(g, deal, animate) {
  const small = W < 480, rows = [...rates].map(r => ({ ...r, v: deal && r.deal ? r.deal : r.rate })).sort((a, b) => b.v - a.v || (b.economy === "Vietnam") - (a.economy === "Vietnam") || d3.ascending(a.economy, b.economy));
  const l = small ? 86 : 104, r = 50, top = 8, rh = (H - top) / rows.length, x = d3.scaleLinear([0, 36], [l, W - r]), T = d3.transition().duration(animate ? dur(1200) : 0).ease(d3.easeCubicInOut), col = d => d.economy === "Vietnam" ? C.vn : d.economy === "China" ? C.cn : "var(--peer)";
  const s = g.selectAll(".riv").data(rows, d => d.economy).join(e => {
    const q = e.append("g").attr("class", "riv").attr("transform", (d, i) => `translate(0,${top + (i + .5) * rh})`);
    q.append("text").attr("x", l - 12).attr("y", 5).attr("text-anchor", "end").attr("font-weight", d => ["Vietnam", "China"].includes(d.economy) ? 700 : 400).text(d => d.economy);
    q.append("line").attr("x1", l).attr("x2", l).attr("stroke-width", 3).attr("stroke", col);
    q.append("circle").attr("cx", l).attr("r", d => d.economy === "Vietnam" ? 9 : 7).attr("fill", col);
    q.append("text").attr("class", "v").attr("y", 5).attr("x", l + 16).attr("font-weight", 700);
    return q;
  });
  s.on("pointermove", (e, d) => showTip(e, `${d.economy}\nProposed: up to ${d.rate}%${d.deal ? `\nWith an agreement: ${d.deal}%` : ""}`)).on("pointerleave", hideTip);
  s.transition(T).attr("transform", (d, i) => `translate(0,${top + (i + .5) * rh})`);
  s.select("line").transition(T).attr("x2", d => x(d.v)); s.select("circle").transition(T).attr("cx", d => x(d.v)); s.select(".v").text(d => `${d.v}%`).transition(T).attr("x", d => x(d.v) + 16);
}

const BRIEF = { "Computers and phones": "Computers, phones", "Other electronics and machinery": "Other electronics", "Clothing and textiles": "Clothing, textiles", "Furniture and lighting": "Furniture, lighting", "Toys, games and sports": "Toys, sports", "Food and farm goods": "Food, farm goods" };
function bill(g, animate) {
  const small = W < 480, R = [[12.5, "In force"], [20, "Deal"], [35, "No deal"]], P = [...PRODUCTS].filter(p => p.n !== "Computers and parts" && p.n !== "Phones and network gear").sort((a, b) => (a.n === "All other goods") - (b.n === "All other goods") || b.covered - a.covered), rows = [{ n: "Computers and phones", covered: d3.sum(PRODUCTS.filter(p => !P.includes(p)), p => p.covered) }, ...P];
  const l = small ? 116 : 236, top = 50, foot = 46, rh = (H - top - foot) / rows.length, cw = (W - l) / 3, rad = d3.scaleSqrt([0, 12.6], [0, Math.min(rh * .49, cw * .46)]);
  R.forEach(([v, n], j) => { const t = g.append("text").attr("text-anchor", "middle").attr("y", 14); t.append("tspan").attr("x", l + cw * (j + .5)).text(n); t.append("tspan").attr("x", l + cw * (j + .5)).attr("dy", 20).attr("font-weight", 700).style("font-size", "18px").text(`${v}%`); });
  rows.forEach((p, i) => {
    const y = top + (i + .5) * rh, low = small && rh < 28, words = low ? [BRIEF[p.n] || p.n] : small && p.n.length > 16 ? [p.n.slice(0, p.n.lastIndexOf(" ", 17)), p.n.slice(p.n.lastIndexOf(" ", 17) + 1)] : [p.n], t = g.append("text").style("font-size", low ? "11.5px" : small ? "12.5px" : "14px");
    g.append("line").attr("class", "grid").attr("x1", l).attr("x2", W).attr("y1", y).attr("y2", y);
    words.forEach((w, z) => t.append("tspan").attr("x", 0).attr("y", y + 5 + (z - (words.length - 1) / 2) * 15).text(w));
    R.forEach(([v, n], j) => {
      const d = p.covered * v / 100, cx = l + cw * (j + .5), c = g.append("circle").attr("cx", cx).attr("cy", y).attr("r", 0).attr("fill", C.us).attr("fill-opacity", .7 + j * .15).on("pointermove", e => showTip(e, `${p.n}\n${n}, ${v}%: $${d.toFixed(1)}bn`)).on("pointerleave", hideTip);
      c.transition().delay(animate ? dur(300 + j * 450 + i * 50) : 0).duration(animate ? dur(500) : 0).attr("r", rad(d));
      const inside = rad(d) > 17, q = g.append("text").attr("x", cx + (inside ? 0 : rad(d) + 6)).attr("y", y + 4).attr("text-anchor", inside ? "middle" : "start").attr("class", inside ? "" : "h").attr("font-weight", 600).attr("pointer-events", "none").style("font-size", "12px").text(d < .95 ? d.toFixed(1) : d.toFixed(d < 9.95 ? 1 : 0));
      appear(q, 700 + j * 450 + i * 50, animate);
    });
  });
  g.append("text").attr("y", H - 14).attr("font-weight", 700).text(small ? "Total" : "Total, billion dollars");
  R.forEach(([v], j) => { const t = g.append("text").attr("x", l + cw * (j + .5)).attr("y", H - 12).attr("text-anchor", "middle").attr("font-weight", 700).style("font-size", small ? "17px" : "22px").text(`$${Math.round(d3.sum(cover.filter(q => q.status === "covered"), q => q.value) * v / 100)}bn`); appear(t, 900 + j * 450, animate); });
}

// The announced total, tiled by deal.
function dealTiles(g, animate) {
  const small = W < 480, root = d3.hierarchy({ children: deals }).sum(d => d.value || 0);
  d3.treemap().tile(d3.treemapSquarify.ratio(1.3)).size([W, H - 8]).paddingInner(3)(root);
  root.leaves().forEach((d, i) => {
    const w = d.x1 - d.x0, h = d.y1 - d.y0, s = g.append("g").attr("transform", `translate(${d.x0},${d.y0})`), rest = d.data.item === "Not itemised", big = w > 230 && h > 120;
    s.append("rect").attr("width", w).attr("height", h).attr("rx", 5).attr("fill", rest ? "var(--mid)" : "#3a62d9");
    const t = s.append("text").attr("pointer-events", "none").style("fill", "#fff"), value = `${d.data.approximate ? "About " : ""}$${d.data.value}bn`;
    const split = (str, px) => str.split(" ").reduce((a, q) => (a.length && (a.at(-1) + q).length * px < w - 20 ? a[a.length - 1] += ` ${q}` : a.push(q), a), []);
    let y = big ? 34 : 19;
    const put = (str, size, weight, step) => split(str, size * .56).forEach(q => { if (y < h - 3) t.append("tspan").attr("x", big ? 16 : 9).attr("y", y).attr("font-weight", weight).style("font-size", `${size}px`).text(q); y += step; });
    if (w <= 60 && w > 34 && h > 40) [...d.data.item.split(" "), `$${d.data.value}bn`].forEach((q, k) => t.append("tspan").attr("x", 3).attr("y", 13 + k * 12).attr("font-weight", 600).style("font-size", "9.5px").text(q));
    if (h > 26 && w > 60) { put(d.data.item, big ? (small ? 20 : 26) : 13, 700, big ? 26 : 16); put(value, big ? 18 : 13, 600, big ? 24 : 16); if (w > 130 && h > 90) put(d.data.detail, 13, 400, 17); }
    s.on("pointermove", e => showTip(e, `${d.data.item}, ${value.toLowerCase()}\n${d.data.detail}`)).on("pointerleave", hideTip);
    appear(s, 150 + i * 200, animate);
  });
}


// Supply chain: inputs from China on the left, US imports from Vietnam on the right, joined by industry.
function chain(g, scene, animate) {
  const small = W < 480, one = { chain1: "Electronics", chain2: "Clothing and shoes", chain3: "Furniture" }[scene], INDS = one ? [one] : ["Electronics", "Clothing and shoes", "Furniture"];
  g.selectAll("*").interrupt(); g.selectAll("*").remove();
  const nodes = chains.filter(n => n.level === (one ? "hs6" : "group") && INDS.includes(n.industry)), top = 48, bar = 8, gap = 6;
  const side = f => INDS.flatMap(i => nodes.filter(n => n.side === f && n.industry === i)), L = side("input"), R = side("output");
  // Short charts put the name and value on one line.
  const short = n => small ? n.label.replace("Batteries & circuit boards", "Batteries, boards").replace("Phone & computer parts", "Device parts").replace("Phones & network gear", "Phones, network").replace("Shoe parts & leather", "Shoe parts").replace("Audio, TVs & cameras", "Audio & TVs").replace("Rubber & plastic shoes", "Rubber shoes").replace("Other components", "Other parts").replace("Consoles & storage", "Consoles, SSDs").replace("Upholstered sofas", "Sofas").replace("Furniture fittings", "Fittings").replace("Bedroom furniture", "Beds").replace("Kitchen furniture", "Kitchen").replace("Stretch knit fabric", "Stretch fabric") : n.label;
  const slot = Math.min(small ? 34 : 38, (H - top) * .82 / Math.max(L.length, R.length)), flat = slot < 29, tiny = small && flat ? 10.5 : 13, lw = small && flat ? 10 + d3.max(nodes, n => textWidth(`${short(n)} `, tiny, 600) + textWidth(money(n.y2025), tiny, 400)) : small ? 108 : flat ? 222 : 188;
  // The largest scale at which every node keeps room for its label.
  let k = 20; const tall = a => d3.sum(a, n => Math.max(slot, n.y2025 * k + gap));
  const tot = (a, i) => d3.sum(a.filter(n => n.industry === i), n => n.y2025), mids = () => d3.sum(INDS, i => Math.max(tot(L, i), tot(R, i)) * k) + 28 * INDS.length;
  while (Math.max(tall(L), tall(R), mids()) > H - top && k > .01) k *= .97;
  const place = a => { let y = top + (H - top - tall(a)) / 2; return a.map(n => { const h = Math.max(slot, n.y2025 * k + gap), o = { ...n, h: Math.max(1.5, n.y2025 * k), y: y + (h - n.y2025 * k) / 2 }; y += h; return o; }); };
  const PL = place(L), PR = place(R), xl = lw, xr = W - lw - bar, tl = xl - 8, tr = xr + bar + 8, xm = W / 2 - 5;
  const heights = INDS.map(i => Math.max(tot(L, i), tot(R, i)) * k), space = INDS.length > 1 ? Math.max(24, Math.min(46, (H - top - d3.sum(heights)) / (INDS.length + 1))) : 0;
  let my = top + (H - top - d3.sum(heights) - space * (INDS.length - 1)) / 2;
  const headT = (x, a, v, t) => { const q = g.append("text").attr("text-anchor", a).attr("y", 14); q.append("tspan").attr("x", x).attr("font-weight", 700).text(t); q.append("tspan").attr("x", x).attr("dy", 18).attr("class", "m").text(v); };
  headT(0, "start", money(d3.sum(L, n => n.y2025)), small ? "Imports from China" : "Vietnam’s imports from China"); headT(small ? W : xr, small ? "end" : "start", money(d3.sum(R, n => n.y2025)), small ? "Exports to the US" : "Vietnam’s exports to the US");
  const band = (x0, y0, x1, y1, h) => { const c = (x0 + x1) / 2; return `M${x0},${y0}C${c},${y0} ${c},${y1} ${x1},${y1}V${y1 + h}C${c},${y1 + h} ${c},${y0 + h} ${x0},${y0 + h}Z`; };
  const left = wipe(g, `wipe-${scene}`, 0, W, animate);
  INDS.forEach((ind, i) => {
    let yi = my + (heights[i] - tot(L, ind) * k) / 2, yo = my + (heights[i] - tot(R, ind) * k) / 2;
    const tip = n => e => showTip(e, `${n.label}${n.code ? `, HS ${n.code}` : ""}\n${n.side === "input" ? "Imports from China" : "Exports to the US"}\n2017 ${n.y2017 === null ? "not comparable, HS codes changed in 2022" : money(n.y2017)}\n2025 ${money(n.y2025)}`);
    PL.filter(n => n.industry === ind).forEach(n => { left.append("path").attr("d", band(xl + bar, n.y, xm, yi, n.h)).attr("fill", C.cn).attr("fill-opacity", .62).on("pointermove", tip(n)).on("pointerleave", hideTip); yi += n.y2025 * k; });
    PR.filter(n => n.industry === ind).forEach(n => { left.append("path").attr("d", band(xm + 10, yo, xr, n.y, n.h)).attr("fill", C.vn).attr("fill-opacity", .62).on("pointermove", tip(n)).on("pointerleave", hideTip); yo += n.y2025 * k; });
    left.append("rect").attr("x", xm).attr("y", my).attr("width", 10).attr("height", Math.max(3, heights[i])).attr("rx", 3).attr("fill", "var(--ink)");
    if (!one) g.append("text").attr("class", "h").attr("x", W / 2).attr("y", my - 7).attr("text-anchor", "middle").attr("font-weight", 700).style("font-size", small ? "11px" : "14px").text(small && ind.startsWith("Clothing") ? "Clothing" : ind);
    my += heights[i] + space;
  });
  [[PL, xl, tl, "end", C.cn], [PR, xr, tr, "start", C.vn]].forEach(([a, bx, tx, anchor, c]) => a.forEach(n => {
    left.append("rect").attr("x", bx).attr("y", n.y).attr("width", bar).attr("height", n.h).attr("rx", 2).attr("fill", c);
    const t = g.append("text").attr("text-anchor", anchor).style("font-size", small ? "12px" : "14px"), mid = n.y + n.h / 2, name = short(n);
    if (flat) { t.style("font-size", `${tiny}px`).attr("x", tx).attr("y", mid + 4); t.append("tspan").attr("font-weight", 600).text(`${name} `); t.append("tspan").attr("class", "m").style("font-size", `${tiny}px`).text(money(n.y2025)); return; }
    t.append("tspan").attr("x", tx).attr("y", mid - 2).attr("font-weight", 600).text(name); t.append("tspan").attr("x", tx).attr("dy", small ? 14 : 16).attr("class", "m").text(`${money(n.y2025)}${n.code ? (small ? "" : ` · HS ${n.code}`) : ""}`);
  }));
}

// Every six-digit product, by trade in each direction. The diagonal is equal value both ways.
function matchDots(g, animate) {
  const m = { t: 22, r: 8, b: 44, l: W < 480 ? 46 : 58 }, lo = .001, x = d3.scaleLog([lo, 40], [m.l, W - m.r]).clamp(true), y = d3.scaleLog([lo, 40], [H - m.b, m.t]).clamp(true), T = [.001, .01, .1, 1, 10], f = t => t < 1 ? `$${t * 1000}m` : `$${t}bn`;
  T.forEach(t => {
    g.append("line").attr("class", "grid").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(t)).attr("y2", y(t)); g.append("line").attr("class", "grid").attr("y1", m.t).attr("y2", H - m.b).attr("x1", x(t)).attr("x2", x(t));
    g.append("text").attr("class", "m").attr("x", m.l - 6).attr("y", y(t) + 4).attr("text-anchor", "end").text(t === lo ? "≤$1m" : f(t)); g.append("text").attr("class", "m").attr("x", x(t)).attr("y", H - m.b + 17).attr("text-anchor", "middle").text(t === lo ? "≤$1m" : f(t));
  });
  g.append("line").attr("x1", x(lo)).attr("y1", y(lo)).attr("x2", x(40)).attr("y2", y(40)).attr("stroke", "var(--ink)").attr("stroke-dasharray", "2 6").attr("stroke-linecap", "round").attr("stroke-width", 2);
  g.append("text").attr("x", 0).attr("y", 10).attr("font-weight", 600).text("↑ Vietnam’s exports to the US"); g.append("text").attr("x", W).attr("y", H - 6).attr("text-anchor", "end").attr("font-weight", 600).text("Vietnam’s imports from China →");
  const rad = d3.scaleSqrt([0, 30], [2, W < 480 ? 13 : 20]), c = g.append("g").selectAll("circle").data([...matched].sort((a, b) => Math.max(b.input, b.output) - Math.max(a.input, a.output))).join("circle")
    .attr("cx", d => x(Math.max(lo, d.input))).attr("cy", d => y(Math.max(lo, d.output))).attr("fill", d => d.input > d.output ? C.cn : C.vn).attr("fill-opacity", .8).attr("stroke", "var(--bg)").attr("stroke-width", .6)
    .on("pointermove", (e, d) => showTip(e, `${d.name}\nHS ${d.code}\nImports from China ${money(d.input)}\nExports to the US ${money(d.output)}`)).on("pointerleave", hideTip);
  c.attr("r", animate && !still ? 0 : d => rad(Math.max(d.input, d.output))).transition().delay((d, i) => animate ? dur(200 + i * 1.6) : 0).duration(animate ? dur(500) : 0).attr("r", d => rad(Math.max(d.input, d.output)));
  const names = { 847130: "Laptops", 854232: "Memory chips", 852491: "LCD displays", 847330: "Computer parts", 940161: "Sofas", ...(W < 480 || H < 420 ? {} : { 851762: "Network gear", 854231: "Processors", 600410: "Stretch fabric", 640411: "Sports shoes" }) };
  matched.filter(d => names[d.code]).forEach(d => { const px = x(Math.max(lo, d.input)), py = y(Math.max(lo, d.output)), q = rad(Math.max(d.input, d.output)) + 5, end = px > W * .74 || d.code === "847130", dy = d.code === "854232" ? 14 : 5; appear(g.append("text").attr("class", "h").attr("pointer-events", "none").attr("x", px + (end ? -q : q)).attr("y", py + dy).attr("text-anchor", end ? "end" : "start").attr("font-weight", 600).style("font-size", "13px").text(names[d.code]), 1500, animate); });
}

const stage = (f, k, y) => bec.find(q => q.flow === f && q.stage === k && q.year === +y).share * 100;
const stageBars = (g, animate) => ribbons(g, animate, {
  K: [["inputs", "Materials and parts", C.cn], ["other", "", "var(--mid)"], ["finished", "Finished goods", C.vn]], P: ["2017", "2025"],
  PANELS: [["from_china", "Imports from China"], ["to_us", "Exports to the US"]], unit: "% of value", tail: "",
  get: (m, k, p) => { const a = stage(m, "inputs", p), b = stage(m, "equipment", p) + stage(m, "consumer", p); return k === "inputs" ? a : k === "finished" ? b : 100 - a - b; }
});

const DRAW = {
  history: (g, s, a) => history30(g, a), gap: (g, s, a) => gap(g, a), rank: (g, s, a, fresh, st) => rank(g, +s.slice(4), a),
  world: (g, s, a) => world(g, s === "world15" ? 2015 : 2025, a),
  balance: (g, s, a) => mirror(g, a, ["US", "with the US", C.us], ["China", "with China", C.cn], 190, -140, "wipe-balance", { US: q => said("vietnam_us", "census", q) - said("us_vietnam", "census", q), China: q => said("vietnam_china", "partner", q) - said("china_vietnam", "partner", q) }),
  gains: (g, s, a) => mirror(g, a, ["Foreign-invested", W < 480 ? "foreign firms" : "foreign-invested firms", "var(--el)"], ["Domestic", "domestic firms", C.vn], 60, -40, "wipe-gains"),
  shares: (g, s, a) => shareDots(g, a),
  tree: (g, s, a) => treemap(g, TREES.tree, s === "tree17" ? "y2017" : "y2025", a), partner: (g, s, a) => treemap(g, TREES.partner, s === "partner1" ? "exports" : "imports", a),
  lines: (g, s, a) => lines(g, s === "lines17" ? 2017 : 2025, a),
  bubbles: (g, s, a) => bubbles(g, s !== "bubbles17", s === "phones" ? ["8517", "8471"] : null, a),
  flow: (g, s, a, fresh) => flow(g, s === "flow17" ? 2017 : 2025, a && !(fresh && s === "flow17")),
  hundred: (g, s, a) => hundred(g, a), origin: (g, s, a) => origin(g, a), level: (g, s, a) => level(g, a), investors: (g, s, a) => investors(g, a), capital: (g, s, a) => investors(g, a, true), fdi: (g, s, a) => fdiIndex(g, a), sectors: (g, s, a) => sectorBars(g, s === "sectors2", a),
  owners: (g, s, a) => owners(g, a), tariff: (g, s, a, fresh) => tariff(g, s, a, fresh), cover: (g, s, a) => coverBars(g, a),
  rivals: (g, s, a) => rivals(g, s === "rivals20", a), bill: (g, s, a) => bill(g, a), deals: (g, s, a) => dealTiles(g, a),
  stages: (g, s, a) => stageBars(g, a), chain: (g, s, a) => chain(g, s, a), match: (g, s, a) => matchDots(g, a)
};
const kindOf = scene => scene.replace(/\d+/, "").replace("phones", "bubbles");
const noteFor = scene => { const files = FILES[kindOf(scene)]; return `${SCENES[scene][1] ? `<span>${SCENES[scene][1]}</span>` : ""}<span>${SOURCES[kindOf(scene)]}. ${files.map((f, i) => `<a href="data/${f}.csv" download>Data${files.length > 1 ? ` ${i + 1}` : ""}</a>`).join(", ")}</span>`; };
// Scenes that share a chart keep room for the longest title and note among them. Otherwise the chart would change size between steps, and the redraw would cut its animation off.
function reserve(st) {
  const scenes = [...new Set(st.steps.map(s => s.dataset.scene))];
  st.room = {};
  st.title.style.minHeight = st.note.style.minHeight = "";
  d3.group(scenes, kindOf).forEach((list, kind) => {
    if (list.length < 2) return;
    st.room[kind] = [[st.title, k => SCENES[k][0]], [st.note, noteFor]].map(([el, html]) => d3.max(list, k => { el.innerHTML = html(k); return el.offsetHeight; }));
  });
}
function draw(st, animate) {
  const { scene, svg } = st, kind = kindOf(scene), fresh = kind !== st.group;
  if (fresh) { svg.selectAll("*").interrupt(); svg.selectAll("*").remove(); hideTip(); }
  st.group = kind;
  st.busy = animate ? performance.now() + 3500 : 0;
  if (st.roomFor !== st.el.clientWidth) { st.roomFor = st.el.clientWidth; reserve(st); }
  st.title.textContent = SCENES[scene][0];
  st.note.innerHTML = noteFor(scene);
  [st.title, st.note].forEach((el, i) => el.style.minHeight = st.room[kind] ? `${st.room[kind][i]}px` : "");
  // Take the size this leaves before drawing, for the same reason.
  if (fresh) { st.W = svg.node().clientWidth; st.H = svg.node().clientHeight; }
  W = st.W; H = st.H;
  let g = svg.select("g.scene");
  if (g.empty()) { g = svg.append("g").attr("class", "scene"); if (animate) g.attr("opacity", 0).transition("fade").duration(dur(400)).attr("opacity", 1); }
  DRAW[kind](g, scene, animate, fresh, st);
}

const links = [...document.querySelectorAll("nav a")];
// In the deck, menu links jump straight to the chapter's opening slide. Snapping is paused for the jump, because it can hold a phone browser on the current slide.
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
  const to = document.querySelector(a.hash), root = document.documentElement;
  if (!deck() || !to) return;
  e.preventDefault();
  const jump = () => scrollTo({ top: Math.round(to.getBoundingClientRect().top + scrollY - 48), behavior: "instant" });
  root.style.scrollSnapType = "none";
  jump();
  requestAnimationFrame(() => { jump(); setTimeout(() => { root.style.scrollSnapType = ""; }, 120); });
  window.history.replaceState(null, "", a.hash);
}));
let here = null, held = false;  // held: a finger is on the screen
// Draws a waiting chart once the slide is still and the finger is up, so that the swipe that brings a chart in never cuts its animation short.
function land(st) {
  clearTimeout(st.wait);
  st.wait = setTimeout(() => { 
    const box = st.el.getBoundingClientRect();
    // Still off screen, for example after a half swipe that sprang back: keep waiting, so the chart plays when it arrives.
    if (held || !st.due || box.top > innerHeight * .7 || box.bottom < 0) return;
    st.due = false; draw(st, true);
  }, 90);
}
function onScroll() {
  const cards = deck(), page = innerWidth <= 820 ? innerHeight * .82 : innerHeight * .55;
  for (const st of stages) {
    // In the deck a caption takes over once it is halfway into its place below the chart.
    const mark = cards && innerWidth <= 820 ? 48 + st.el.firstElementChild.offsetHeight + st.steps[0].offsetHeight / 2 : page;
    let on = st.steps[0];
    for (const s of st.steps) if (s.getBoundingClientRect().top <= mark) on = s;
    st.steps.forEach(s => s.classList.toggle("on", s === on));
    const box = st.el.getBoundingClientRect(), seen = box.top < innerHeight * (cards ? .7 : 1) && box.bottom > 0;
    // A chapter plays its first chart when it comes into view.
    const first = seen && !st.seen && st.W;
    if (first) st.seen = true;
    if (on.dataset.scene !== st.scene || first) { if (first) st.group = ""; st.scene = on.dataset.scene;
      // In the deck, wait until the slide has landed: changing the page during a swipe can make the browser snap back.
      if (first && cards) st.title.textContent = SCENES[st.scene][0];
      if (st.W && cards) st.due = true; else if (st.W) draw(st, seen); }
    if (st.due) land(st);
  }
  let now = links[0];
  for (const a of links) if (document.querySelector(a.hash).getBoundingClientRect().top <= (cards ? innerHeight / 2 : page)) now = a;
  if (now !== here) {
    here = now; links.forEach(a => a === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    const bar = now.parentElement; bar.scrollTo({ left: now.offsetLeft - bar.clientWidth / 2 + now.offsetWidth / 2, behavior: still ? "auto" : "smooth" });
  }
}
let tick = 0;
// A running animation can swallow the next swipe, so a new swipe first moves the chart to its final state.
let begun = false;
const lift = e => { held = e.touches.length > 0; if (!held) stages.forEach(st => { if (st.due) land(st); }); };
addEventListener("touchstart", e => {
  held = begun = true;
  // Listen on the touched element itself: if a redraw removes it, its events no longer reach the window.
  ["touchend", "touchcancel"].forEach(type => e.target.addEventListener(type, lift, { once: true, passive: true }));
}, { passive: true });
addEventListener("touchmove", () => { if (begun && deck()) for (const st of stages) if (st.busy > performance.now()) { st.group = ""; draw(st, false); } begun = false; }, { passive: true });
addEventListener("scroll", () => { hideTip(); if (!tick) tick = requestAnimationFrame(() => { tick = 0; onScroll(); }); }, { passive: true });

const ALL = { code: "ALL", label: "All products", official: "Total US goods imports, all HS headings." };
const rows = [ALL, ...products], pick = document.getElementById("pick"), YRS = d3.range(2010, 2026);
rows.forEach(d => pick.add(new Option(d.label, d.code)));
pick.value = ALL.code;
const small = () => innerWidth <= 820;

// Colour runs from China's orange, through neutral, to Vietnam's teal.
const lead = d => { const t = Math.max(-1, Math.min(1, (d.vs - d.cs) / .6)); return `color-mix(in oklab, ${t < 0 ? "var(--cn)" : "var(--vn)"} ${(Math.abs(t) * 100).toFixed(1)}%, var(--mid))`; };
let swept = still;
function heat() {
  const el = document.getElementById("heat"), w = el.clientWidth, h = el.clientHeight, s = d3.select(el), tight = w < 520;
  const m = { t: 40, l: tight ? 132 : 178, r: tight ? 0 : 92 }, gapAll = 12;
  const x = d3.scaleBand(YRS, [m.l, w - m.r]).paddingInner(tight ? .1 : .08), rh = (h - m.t - gapAll) / rows.length, y = i => m.t + i * rh + (i ? gapAll : 0);
  const money25 = d3.scaleLinear([0, d3.max(products, p => p.v25)], [2, 40]);
  s.selectAll("*").remove();
  [2010, 2015, 2020, 2025].forEach(t => s.append("text").attr("class", "m").attr("x", x(t) + x.bandwidth() / 2).attr("y", m.t - 8).attr("text-anchor", t === 2025 && tight ? "end" : "middle").attr("dx", t === 2025 && tight ? x.bandwidth() / 2 : 0).text(t));
  const x18 = x(2018) - (x.step() - x.bandwidth()) / 2;
  s.append("text").attr("class", "m").attr("x", x18).attr("y", 12).attr("text-anchor", "middle").text("US tariffs on China, 2018");
  s.append("line").attr("x1", x18).attr("x2", x18).attr("y1", 17).attr("y2", h).attr("stroke", "var(--ink)").attr("stroke-width", 1.5);
  if (!tight) s.append("text").attr("class", "m").attr("x", w).attr("y", 12).attr("text-anchor", "end").text("2025 imports");
  const g = s.selectAll(".row").data(rows).join("g").attr("class", "row").attr("transform", (d, i) => `translate(0,${y(i)})`)
    .on("click", (e, d) => { pick.value = d.code; explore(true); if (small()) document.getElementById("detail").scrollIntoView({ behavior: still ? "auto" : "smooth" }); });
  g.append("rect").attr("class", "hit").attr("width", w).attr("height", rh).attr("fill", "transparent");
  g.append("text").attr("class", "lab").attr("x", 0).attr("y", rh / 2 + 5).style("font-size", tight ? "12.5px" : "14px").text(d => tight ? d.label.replace("Women's suits & dresses", "Women's suits").replace("Chargers & transformers", "Chargers").replace("Rubber & plastic shoes", "Rubber shoes").replace("Phones & network gear", "Phones & network") : d.label);
  g.append("g").selectAll("rect").data(d => series.get(d.code)).join("rect").attr("class", "cell").attr("x", d => x(d.year)).attr("y", 1.5).attr("width", x.bandwidth()).attr("height", rh - 3).attr("rx", 2).style("fill", lead)
    .on("pointermove", (e, d) => showTip(e, `${rows.find(r => r.code === d.code).label}, ${d.year}\nChina ${pct(d.cs)}\nVietnam ${pct(d.vs)}\n${d.vs > d.cs ? "Vietnam" : "China"} ahead by ${Math.round(Math.abs(d.vs - d.cs) * 100)} points`)).on("pointerleave", hideTip);
  if (!tight) {
    const p = g.filter(d => d !== ALL);
    p.append("rect").attr("x", w - m.r + 12).attr("y", rh / 2 - 4).attr("height", 8).attr("rx", 2).attr("fill", C.vn).attr("width", d => money25(d.v25));
    p.append("text").attr("x", d => w - m.r + 16 + money25(d.v25)).attr("y", rh / 2 + 5).style("font-size", "13px").text(d => `$${Math.round(d.v25)}bn`);
  }
  mark();
  if (!swept) new IntersectionObserver((es, o) => {
    if (swept || !es[0].isIntersecting) return;
    swept = true; o.disconnect();
    s.selectAll(".cell").style("fill", "var(--mid)").transition().delay(d => (d.year - 2010) * 90).duration(350).style("fill", lead);
  }, { threshold: .25 }).observe(el);
}
function mark() {
  d3.selectAll("#heat .row").each(function (d) {
    const on = d.code === pick.value, r = d3.select(this);
    r.select(".lab").attr("font-weight", on || d === ALL ? 700 : 400);
    r.select(".hit").attr("fill", on ? "var(--mid)" : "transparent");
  });
}

function explore(animate) {
  const d = rows.find(p => p.code === pick.value), data = series.get(d.code), all = d === ALL, end = data.at(-1), t = () => d3.transition().duration(animate ? dur(700) : 0).ease(d3.easeCubicInOut);
  document.getElementById("official").textContent = all ? d.official : `HS ${d.code}: ${d.official}`;
  document.getElementById("cn-title").textContent = `China’s ${all ? "total goods exports" : "exports of this product"} to the US`;
  document.getElementById("us-title").textContent = `Vietnam’s ${all ? "total goods exports" : "exports of this product"} to the US`;
  { // Everyone's share adds to 100%: Vietnam grows from the floor, China from the ceiling.
    const el = document.getElementById("share"), w = el.clientWidth, h = el.clientHeight, s = d3.select(el), b = h - 26, r = w - 122, x = d3.scaleLinear([2010, 2025], [0, r]), y = d3.scaleLinear([0, 1], [b, 4]);
    el.setAttribute("aria-label", `${d.label}: China ${pct(data[7].cs)} in 2017 and ${pct(end.cs)} in 2025. Vietnam ${pct(data[7].vs)} in 2017 and ${pct(end.vs)} in 2025.`);
    const area = (lo, hi) => d3.area(q => x(q.year), q => y(lo(q)), q => y(hi(q))).curve(d3.curveMonotoneX);
    const parts = [["Vietnam", C.vn, area(() => 0, q => q.vs), end.vs / 2, end.vs], ["Rest of the world", "var(--mid)", area(q => q.vs, q => 1 - q.cs), (end.vs + 1 - end.cs) / 2, 1 - end.vs - end.cs], ["China", C.cn, area(q => 1 - q.cs, () => 1), 1 - end.cs / 2, end.cs]];
    s.selectAll(".ar").data(parts).join("path").attr("class", "ar").attr("fill", p => p[1]).attr("stroke", "var(--bg)").attr("stroke-width", 1.5).transition(t()).attr("d", p => p[2](data));
    // Push the three end labels at least 34px apart, inside the plot.
    const ly = parts.map(p => y(p[3])); ly[0] = Math.min(b - 14, ly[0]); ly[2] = Math.max(16, ly[2]); ly[1] = Math.max(ly[2] + 34, Math.min(ly[0] - 34, ly[1]));
    s.selectAll(".pc").data(parts).join("text").attr("class", "pc").attr("font-weight", 700).style("font-size", "17px").attr("x", r + 10).text(p => pct(p[4])).transition(t()).attr("y", (p, i) => ly[i] + 1);
    s.selectAll(".nm").data(parts).join("text").attr("class", "nm m").attr("x", r + 10).text(p => p[0]).transition(t()).attr("y", (p, i) => ly[i] + 16);
    s.selectAll(".yr").data([2010, 2017, 2025]).join("text").attr("class", "yr m").attr("x", x).attr("y", h - 6).attr("text-anchor", q => q === 2010 ? "start" : q === 2025 ? "end" : "middle").text(q => q);
    s.selectAll(".cur").data([0]).join("line").attr("class", "cur").attr("stroke", "var(--ink)").attr("y1", 4).attr("y2", b).attr("opacity", 0);
    s.selectAll(".ov").data([0]).join("rect").attr("class", "ov").attr("width", r).attr("height", b).attr("fill", "transparent").raise()
      .on("pointermove", e => { const q = data[Math.max(0, Math.min(15, Math.round(x.invert(d3.pointer(e, el)[0])) - 2010))]; s.select(".cur").attr("x1", x(q.year)).attr("x2", x(q.year)).attr("opacity", .6); showTip(e, `${q.year}\nChina ${pct(q.cs)}\nVietnam ${pct(q.vs)}\nRest of the world ${pct(1 - q.cs - q.vs)}`); })
      .on("pointerleave", () => { s.select(".cur").attr("opacity", 0); hideTip(); }); }
  // Both charts share one scale, so the two flows can be compared directly.
  const peak = d3.max(data, q => Math.max(q.c, q.v)), whole = pick.value === pick.options[0].value;
  document.getElementById("cn-other").textContent = whole ? ` China reports ${usd(said("china_us", "china"))} of exports to the US in 2025.` : "";
  document.getElementById("us-other").textContent = whole ? ` Vietnam reports ${vnSays("vietnam_us")} of exports to the US in 2025.` : "";
  [["cols", "c", C.cn, "China’s exports to the US"], ["cols-us", "v", C.vn, "Vietnam’s exports to the US"]].forEach(([id, f, colour, name]) => {
    const el = document.getElementById(id), w = el.clientWidth, h = el.clientHeight, s = d3.select(el), b = h - 26, r = w - 122, x = d3.scaleBand(YRS, [0, r]).paddingInner(.22), y = d3.scaleLinear([0, peak], [b, 22]);
    el.setAttribute("aria-label", `${name}: ${money(data[7][f])} in 2017 and ${money(end[f])} in 2025.`);
    s.selectAll(".col").data(data).join("rect").attr("class", "col").attr("fill", colour).attr("fill-opacity", q => q.year === 2017 || q.year === 2025 ? 1 : .45).attr("x", q => x(q.year)).attr("width", x.bandwidth()).attr("rx", 2)
      .on("pointermove", (e, q) => showTip(e, `${q.year}\n${name} ${money(q[f])}`)).on("pointerleave", hideTip).transition(t()).attr("y", q => y(q[f])).attr("height", q => b - y(q[f]));
    s.selectAll(".vl").data([data[7], end]).join("text").attr("class", "vl h").attr("font-weight", 700).attr("text-anchor", (q, i) => i ? "start" : "middle").attr("x", (q, i) => i ? r + 10 : x(2017) + x.bandwidth() / 2).text(q => money(q[f])).transition(t()).attr("y", (q, i) => i ? Math.min(b - 2, y(q[f]) + 12) : y(d3.max(data.slice(5, 10), p => p[f])) - 7); // clear of the taller bars beside 2017
    s.selectAll(".yr").data([2010, 2017, 2025]).join("text").attr("class", "yr m").attr("x", q => q === 2010 ? 0 : q === 2025 ? r : x(q) + x.bandwidth() / 2).attr("y", h - 6).attr("text-anchor", q => q === 2010 ? "start" : q === 2025 ? "end" : "middle").text(q => q);
  });
  mark();
}
pick.addEventListener("change", () => explore(true));

{ const table = d3.select("#table");
  table.append("caption").text("Share of US imports by product");
  table.append("thead").append("tr").selectAll("th").data(["Product", "China 2017", "China 2025", "Vietnam 2017", "Vietnam 2025"]).join("th").attr("scope", "col").text(d => d);
  table.append("tbody").selectAll("tr").data(products).join("tr").selectAll("td").data(d => [d.label, pct(d.cs17), pct(d.cs25), pct(d.vs17), pct(d.vs25)]).join("td").text(d => d); }

// Text heights change once the page's own font has loaded.
document.fonts.ready.then(() => stages.forEach(st => { st.roomFor = 0; if (st.W) { st.group = ""; draw(st, false); } }));
const resize = new ResizeObserver(es => es.forEach(e => {
  const st = stages.find(q => q.svg.node() === e.target), w = e.target.clientWidth, h = e.target.clientHeight;
  if (Math.abs(w - st.W) < 2 && Math.abs(h - st.H) < 2) return;
  const start = !st.W;
  st.W = w; st.H = h; st.group = "";
  if (start) onScroll(); else draw(st, false);
  if (!st.group) draw(st, false);
}));
onScroll();
stages.forEach(st => resize.observe(st.svg.node()));
let wide = 0;
const resizeExplore = new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w !== wide) { wide = w; heat(); explore(false); } });
resizeExplore.observe(document.getElementById("explore"));
}
