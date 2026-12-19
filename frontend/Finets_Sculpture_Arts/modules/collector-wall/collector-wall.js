function wallCard(o, i) {
  const h = o[4] - 20;
  return `<figure class="tg">
    <span class="hole"></span><div class="tgp" style="height:${h}px"><img src="${o[5]}" alt="${escapeHtml(o[0])} statue by Finets, delivered to ${escapeHtml(o[1])}" loading="lazy">
  </div>
  <figcaption><b>${o[0]}</b><span class="tgl">${icon('globe', 13)}Delivered to ${o[1]}</span>
  <p class="cmt"><b>${o[2]}</b> ${o[3]}</p></figcaption>
  </figure>`;
}

function wallRow(list, rev) {
  const h = list.map((o, i) => wallCard(o, i)).join('');
  return `<div class="cw-track">
    <div class="cw-row ${rev ? 'rev' : ''}">${h}<span class="cw-gap" aria-hidden="true"></span>${h.replace(/<figure /g, '<figure aria-hidden="true" ')}
  </div>
  </div>`;
}

function collectorWall(one) {
  const a = COLLECTOR_POSTS.slice(0, 9),
    b = COLLECTOR_POSTS.slice(9);
  return `<section class="cw ${state.cwp ? 'paused' : ''}" id="wall" aria-label="Collector wall">
  <div class="cw-hd">
    <div>
      <h2>Out in the world</h2>
      <p>Where our statues were delivered, and what collectors said about them.</p>
    </div>
    <div class="row">
      <button class="btn small" data-act="cwpause" aria-pressed="${state.cwp}">${state.cwp ? 'Play' : 'Pause'} scrolling</button>
    </div>
  </div>
  <div class="cw-rows">
    ${wallRow(one ? COLLECTOR_POSTS : a, false)}${one ? '' : wallRow(b, true)}
  </div>
  <p class="cw-foot">Received your piece? Send us a photo and, with your consent, we will hang it here. <a data-act="contact" role="link" tabindex="0">Contact us</a></p>
  </section>`;
}

(function () {
  const st = new WeakMap();
  let last = 0,
    hold = 0;
  function tick(t) {
    const dt = Math.min(50, t - (last || t));
    last = t;
    document.querySelectorAll('#wall .cw-track,#whatsnew .wnrow').forEach((tr) => {
      const wn = tr.classList.contains('wnrow');
      const row = wn ? tr : tr.firstElementChild;
      if (!row) return;
      const rev = !wn && row.classList.contains('rev');
      let s = st.get(tr);
      let half = row.scrollWidth / 2;
      if (wn) {
        const du = tr.querySelector('[data-dup]');
        half = du ? du.offsetLeft - tr.firstElementChild.offsetLeft : 0;
      }
      if (!half) return;
      if (!s) {
        s = {
          x: rev ? half : 0,
        };
        tr.scrollLeft = s.x;
        st.set(tr, s);
      }
      if (Math.abs(tr.scrollLeft - s.x) > 2) s.x = tr.scrollLeft;
      const wall = tr.closest('#wall');
      const stop = (wn ? state.wnp : state.cwp) || performance.now() < hold;
      if (!stop) s.x += (rev ? -1 : 1) * 0.045 * dt;
      if (s.x >= half) s.x -= half;
      if (s.x <= 0 && rev) s.x += half;
      if (s.x < 0) s.x += half;
      if (!stop) tr.scrollLeft = s.x;
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
