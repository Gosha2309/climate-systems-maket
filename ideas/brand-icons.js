// Icons from Brand Guidelines 2018 (page "04 Іконки"), redrawn as line SVG so they can move.
// Each part that moves has its own class; the motion lives in CSS. 48×48 grid, thin round strokes.
(() => {
  const gear = (cx, cy, r, teeth, depth) => {
    const pts = [], n = teeth * 4;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, out = (i % 4 === 1 || i % 4 === 2);
      const R = out ? r + depth : r;
      pts.push(`${(cx + R * Math.cos(a)).toFixed(2)} ${(cy + R * Math.sin(a)).toFixed(2)}`);
    }
    return 'M' + pts.join('L') + 'Z';
  };
  const blade = 'M24 24V13a7.5 7.5 0 0 1 7.5 7.5z';
  window.BRAND_ICONS = {
    ac: `<rect x="5" y="8" width="38" height="15" rx="3"/><path d="M9 19.5h30"/><path d="M10 13h4M16.5 13h.5"/>
         <g class="air"><path d="M11 27c-1.6 1.6 1.6 3.2 0 4.8s1.6 3.2 0 4.8"/><path d="M17.5 27c-1.6 1.6 1.6 3.2 0 4.8s1.6 3.2 0 4.8"/><path d="M24 27c-1.6 1.6 1.6 3.2 0 4.8s1.6 3.2 0 4.8"/><path d="M30.5 27c-1.6 1.6 1.6 3.2 0 4.8s1.6 3.2 0 4.8"/><path d="M37 27c-1.6 1.6 1.6 3.2 0 4.8s1.6 3.2 0 4.8"/></g>`,
    vent: `<g class="fan"><path d="${blade}"/><path d="${blade}" transform="rotate(90 24 24)"/><path d="${blade}" transform="rotate(180 24 24)"/><path d="${blade}" transform="rotate(270 24 24)"/></g>`,
    heat: `<path d="M6 23 24 9l18 14"/><path d="M33 16V9h5v11"/><path d="M11 19.5V40h26V19.5"/>
           <g class="waves"><path d="M16 26c2.5-2 5 2 8 0s5.5 2 8 0"/><path d="M16 31c2.5-2 5 2 8 0s5.5 2 8 0"/><path d="M16 36c2.5-2 5 2 8 0s5.5 2 8 0"/></g>`,
    micro: `<path d="M24.9 16.4A12 12 0 1 1 17.1 22.9"/><circle cx="28" cy="28" r="5"/><circle cx="35" cy="21.5" r="1.2" class="dot"/>
            <path d="M12.5 6a2 2 0 0 1 4 0v11.5a3.5 3.5 0 1 1-4 0z"/><path d="M14.5 20V11" class="merc"/>`,
    tools: `<g class="wrench"><path d="M33 15 15 33"/><path d="M33 15l1-4.5M33 15l4.5-1"/><path d="M15 33l-1 4.5M15 33l-4.5 1"/></g>
            <g class="driver"><path d="M12 12l14 14"/><path d="M10.5 10.5l1.5 1.5"/><rect x="28.5" y="24" width="5" height="13" rx="1.8" transform="rotate(-45 31 30.5)"/></g>`,
    check: `<circle cx="24" cy="24" r="16"/><path class="tick" d="M17.5 24.5l4.5 4.5 9-10"/>`,
    consult: `<circle cx="17" cy="26" r="5.5"/><path d="M7 42a10 10 0 0 1 20 0"/>
              <g class="bubble"><path d="M27 8h13a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 40 21h-8l-5 4v-4a2.5 2.5 0 0 1-2.5-2.5v-8A2.5 2.5 0 0 1 27 8z" transform="translate(0 0)"/><path class="l1" d="M29.5 12.5h8"/><path class="l2" d="M29.5 16.5h5"/></g>`,
    service: `<path class="g1" d="${gear(19, 21, 7.5, 8, 2.6)}"/><circle class="g1" cx="19" cy="21" r="3"/><path class="g2" d="${gear(34, 34, 4.6, 6, 2)}"/><circle class="g2" cx="34" cy="34" r="1.6"/>`,
    corp: `<path d="M5 42h38"/><path d="M17 42V12l7-5v35"/><path d="M24 42V7l6 4v31"/><path d="M30 42V22h7v20"/><path d="M37 42v-5h4v5"/>
           <g class="win"><path d="M20 16h1M20 20h1M20 24h1M20 28h1M20 32h1M27 16h1M27 20h1M27 24h1M27 28h1M27 32h1M33 26h1M33 30h1M33 34h1"/></g>
           <path d="M10 42v-5"/><path class="tree" d="M10 37c-2.5 0-3-3.5-1.5-6 .6-1 1-2 1.5-3.5.5 1.5.9 2.5 1.5 3.5 1.5 2.5 1 6-1.5 6z"/>`,
    people: `<g class="p2"><circle cx="31" cy="17" r="5"/><path d="M22 34a9 9 0 0 1 18 0"/></g><g class="p1"><circle cx="18" cy="24" r="5"/><path d="M8 42a10 10 0 0 1 20 0"/></g>`,
    phone: `<rect x="15" y="5" width="18" height="38" rx="3"/><path d="M21.5 38.5h5"/><g class="ring"><path d="M37 13a8 8 0 0 1 0 10"/><path d="M40.5 10a13 13 0 0 1 0 16"/></g>`,
    doc: `<path d="M12 6h17l7 7v29H12z"/><path d="M29 6v7h7"/><g class="lines"><path d="M17 20h14"/><path d="M17 25h14"/><path d="M17 30h9"/></g><path class="tick" d="M26 36l2.5 2.5 5-5"/>`,
    box: `<path d="M8 16 24 8l16 8v18l-16 8-16-8z"/><path d="M8 16l16 8 16-8M24 24v18"/><path class="tape" d="M16 12l16 8v6"/>`,
    gauge: `<path d="M8 34a16 16 0 1 1 32 0"/><path d="M8 34h4M36 34h4M24 18v4M13 23l3 3M35 23l-3 3"/><g class="needle"><path d="M24 34l7-9"/><circle cx="24" cy="34" r="2"/></g>`,
  };
  // <i data-icon="vent"></i> becomes the drawn icon
  window.drawIcons = (root = document) => root.querySelectorAll('[data-icon]').forEach(el => {
    el.innerHTML = `<svg class="bi bi-${el.dataset.icon}" viewBox="0 0 48 48" aria-hidden="true">${BRAND_ICONS[el.dataset.icon] || ''}</svg>`;
  });
})();
