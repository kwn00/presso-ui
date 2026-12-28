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
  <div class="ps-calendar-grid" style="width:320px"><button class="ps-day" aria-pressed="true">1</button><button class="ps-day">2</button></div>
</div>`;

// A button written with classes, and the same button written with utilities.
export const pairs = `
<div class="ps" id="pairs" style="padding:24px;display:grid;gap:12px;justify-items:start">
  <button class="ps-btn ps-accent" data-a="accent">Save</button>
  <button class="cap cap-accent inline-flex h-key items-center px-[calc(var(--ps-u)*0.3)] font-presso text-(length:--ps-text) leading-[1.2] font-[650]" data-b="accent">Save</button>
  <button class="ps-btn ps-solid" data-a="solid">Save</button>
  <button class="cap-solid cap inline-flex h-key items-center px-[calc(var(--ps-u)*0.3)] font-presso text-(length:--ps-text) leading-[1.2] font-[650]" data-b="solid">Save</button>
</div>`;
