// The same markup is styled once by @presso-ui/css and once by @presso-ui/tailwind.
export const markup = `
<div class="ps" id="all" style="box-sizing:border-box;width:640px;padding:24px;display:grid;gap:14px">
  <div class="ps-row"><button class="ps-btn">Plain</button><button class="ps-btn ps-accent ps-wide">Accent <small class="ps-hint">Enter</small></button></div>
  <div class="ps-row"><button class="ps-btn ps-solid">Solid</button><button class="ps-btn ps-low">Low</button><button class="ps-btn" aria-pressed="true">Pressed</button><button class="ps-btn" disabled>Off</button></div>
  <input class="ps-input" value="Well" aria-label="a"><input class="ps-input" aria-invalid="true" value="Bad" aria-label="b"><textarea class="ps-input" placeholder="Long" aria-label="c"></textarea>
  <span class="ps-select"><select class="ps-btn" aria-label="d"><option>One</option></select><svg class="ps-icon" viewBox="0 0 20 20"><path d="M4 7.5l6 6 6-6"/></svg></span>
  <div><span class="ps-switch"><input type="checkbox" role="switch" aria-label="e" checked><span aria-hidden="true">Off</span><span aria-hidden="true">On</span></span></div>
  <label class="ps-check"><input type="checkbox" checked><i></i><span>Check</span></label>
  <div class="ps-slider" style="--ps-value:40"><i></i><input type="range" value="40" aria-label="f"><output class="ps-cap" aria-hidden="true">40</output></div>
  <div class="ps-progress" role="progressbar" aria-label="g" aria-valuenow="50"><i data-on></i><i data-on></i><i></i><i></i></div>
  <div><span class="ps-tag" data-state="half">Half</span> <span class="ps-tag" data-state="hot">Hot</span></div>
  <div class="ps-accordion"><details open><summary class="ps-btn ps-block"><span>Open</span><svg class="ps-icon" viewBox="0 0 20 20"><path d="M4 7.5l6 6 6-6"/></svg></summary><div>Inside</div></details></div>
  <div class="ps-chips"><label class="ps-btn ps-option ps-chip"><input type="checkbox" checked><span>One</span></label><label class="ps-btn ps-option ps-chip"><input type="checkbox"><span>Two</span></label></div>
  <div class="ps-callout" data-tone="hot"><svg class="ps-icon" viewBox="0 0 20 20"><path d="M10 3v8M10 16v.1"/></svg><strong>Look</strong><div>Here</div></div>
  <div class="ps-stack" style="gap:20px"><div class="ps-field"><div class="ps-label">Date</div><input class="ps-input" type="date" value="2026-12-28" aria-label="h"><div class="ps-help">Help</div></div><div class="ps-field"><input class="ps-input" type="file" aria-label="i"><div class="ps-error"><span>Error</span></div></div></div>
  <div class="ps-field"><div class="ps-row" role="radiogroup" aria-invalid="true"><label class="ps-option ps-btn"><input type="radio"><span>One</span></label><label class="ps-option ps-btn"><input type="radio" checked><span>Two</span></label></div></div>
  <div class="ps-field"><label class="ps-check"><input type="checkbox" aria-invalid="true"><i></i><span>Check</span></label><div class="ps-error"><span>Error</span></div></div>
  <div class="ps-slider" style="--ps-value:40"><i></i><input type="range" value="40" aria-invalid="true" aria-label="j"><output class="ps-cap" aria-hidden="true">40</output></div>
  <span class="ps-skeleton" style="width:50%"></span> <a class="ps-link" href="#x">Link</a>
  <div class="ps-calendar-grid" style="width:320px"><button class="ps-day" aria-pressed="true">1</button><button class="ps-day">2</button></div>
</div>`;

// A button written with classes, and the same button written with utilities. Beside the rest and at whole pixels:
// below text they would start wherever the fonts of the machine leave them.
export const pairs = `
<div class="ps" id="pairs" style="position:absolute;top:0;left:680px;width:200px;padding:24px;display:grid;gap:12px;justify-items:start">
  <button class="ps-btn ps-accent" data-a="accent">Save</button>
  <button class="cap cap-accent inline-flex h-key items-center px-[calc(var(--ps-u)*0.3)] font-presso text-(length:--ps-text) leading-[1.2] font-[650]" data-b="accent">Save</button>
  <button class="ps-btn mt-6 mb-0 w-full rounded-none" id="override">Utilities win</button>
  <button class="ps-btn ps-solid" data-a="solid">Save</button>
  <button class="cap-solid cap inline-flex h-key items-center px-[calc(var(--ps-u)*0.3)] font-presso text-(length:--ps-text) leading-[1.2] font-[650]" data-b="solid">Save</button>
</div>`;
