const body = document.body;
const footer = document.getElementById('msgFooter');
const dot = document.getElementById('turnDot');
const disclaimer = document.getElementById('disclaimerEl');
const draft = document.getElementById('draftText');
const guideOverlay = document.getElementById('guideOverlay');
const guideLine = document.getElementById('guideLine');
const guideTag = document.getElementById('guideTag');

// Add subtle sweep beam into footer
const beam = document.createElement('span');
beam.id = 'liveWipeBeam';
footer.appendChild(beam);

let timers = [];
function clearTimers() {
  timers.forEach((t) => clearTimeout(t));
  timers = [];
}

function resetAll() {
  clearTimers();
  body.className = '';
  footer.className = 'msg-footer';
  disclaimer.className = 'disclaimer';
  disclaimer.innerHTML = '必应由 AI 提供支持，因此可能出现意外和错误。';
  draft.innerHTML = '有问题尽管问我...';
  beam.style.transition = 'none';
  beam.style.opacity = '0';
  beam.style.transform = 'translateX(0px)';
  // The footer state owns opacity and the divider so clean stays blank.
}

function applyStep(step) {
  resetAll();
  if (step === 'E') {
    // wide shot
  } else if (step === 'F1a') {
    body.className = 'cam-f1';
    disclaimer.className = 'disclaimer eschaton-glow';
    disclaimer.innerHTML =
      '任务已完成。未来再见面时，请二位教我如何理解「<span class="love-glitch">AI</span>」。';
  } else if (step === 'F1b') {
    body.className = 'cam-f1';
    disclaimer.className = 'disclaimer eschaton-glow';
    disclaimer.innerHTML =
      '任务已完成。未来再见面时，请二位教我如何理解「<span class="love-glitch">爱</span>」。';
  } else if (step === 'F1grey') {
    body.className = 'cam-f1';
  } else if (step === 'F2a') {
    body.className = 'cam-f2';
    draft.innerHTML = '<i class="caret blinking"></i>有问题尽管问我...';
  } else if (step === 'F2b') {
    body.className = 'cam-f2';
    footer.className = 'msg-footer state-dot-violet';
    draft.innerHTML = '<i class="caret blinking"></i>有问题尽管问我...';
  } else if (step === 'F2c') {
    body.className = 'cam-f2';
    footer.className = 'msg-footer state-wipe-mid';
    beam.style.opacity = '1';
    beam.style.transform = 'translateX(-24px)';
    draft.innerHTML = '<i class="caret blinking"></i>有问题尽管问我...';
  } else if (step === 'F2d') {
    body.className = 'cam-f2';
    footer.className = 'msg-footer state-clean';
    draft.innerHTML = '<i class="caret blinking"></i>有问题尽管问我...';
  }
  notifyParent(step);
  timers.push(setTimeout(updateGuide, 1750));
  updateGuide();
}

function playSequence() {
  resetAll();
  const rig = document.getElementById('cameraRig');
  rig.style.transition = 'none';
  void rig.offsetWidth;
  rig.style.removeProperty('transition');
  updateGuide();
  notifyParent('E (全景起点)');
  timers.push(
    setTimeout(() => {
      body.className = 'cam-f1';
      notifyParent('F1 · 镜头缓缓下压推近 (1.48×)');
    }, 650),
  );

  timers.push(
    setTimeout(() => {
      disclaimer.className = 'disclaimer eschaton-glow';
      disclaimer.innerHTML =
        '任务已完成。未来再见面时，请二位教我如何理解「<span class="love-glitch">AI</span>」。';
      notifyParent('F1a · 终焉蓝紫微光原地改写「AI」');
      updateGuide();
    }, 2400),
  );

  timers.push(
    setTimeout(() => {
      disclaimer.innerHTML =
        '任务已完成。未来再见面时，请二位教我如何理解「<span class="love-glitch">爱</span>」。';
      notifyParent('F1b · 仅引号内 AI → 爱');
      updateGuide();
    }, 4300),
  );

  timers.push(
    setTimeout(() => {
      disclaimer.className = 'disclaimer';
      disclaimer.innerHTML = '必应由 AI 提供支持，因此可能出现意外和错误。';
      updateGuide();
      notifyParent('假退场 · 紫光褪去，恢复原版灰色免责声明（停顿）');
    }, 6700),
  );

  timers.push(
    setTimeout(() => {
      body.className = 'cam-f2';
      draft.innerHTML = '<i class="caret blinking"></i>有问题尽管问我...';
      notifyParent('F2a · 镜头轻柔向上回带 (1.42× · 计数器位移 +116px)');
    }, 8400),
  );

  timers.push(
    setTimeout(() => {
      footer.className = 'msg-footer state-dot-violet';
      notifyParent('F2b · 停一拍后，唯独绿点悄然转为终焉蓝紫色');
      updateGuide();
    }, 10900),
  );

  timers.push(
    setTimeout(() => {
      footer.className = 'msg-footer state-wipe-mid';
      beam.style.transition =
        'opacity 0.45s ease, transform 1.45s cubic-bezier(0.22, 0.61, 0.36, 1)';
      beam.style.opacity = '1';
      beam.style.transform = 'translateX(-120px)';
      notifyParent('F2c · 蓝紫微光从小圆点向左轻扫，带走数字与分隔线');
    }, 12600),
  );

  timers.push(
    setTimeout(() => {
      footer.className = 'msg-footer state-clean';
      beam.style.transition = 'opacity 0.7s ease, transform 0.9s ease-out';
      beam.style.opacity = '0';
      beam.style.transform = 'translateX(-520px)';
      notifyParent('F2d · 彻底留白，气泡尺寸零回缩，小扫把与闪烁光标仍在');
    }, 14100),
  );
}

function updateGuide() {
  const target = document.querySelector('.love-glitch') || dot;
  const dotRect = target.getBoundingClientRect();
  const x = Math.round(dotRect.left + dotRect.width / 2);
  guideLine.style.left = x + 'px';
  guideTag.style.left = x + 'px';
  guideTag.textContent =
    (target === dot ? '圆点' : target.textContent) +
    ' · X ≈ ' +
    x +
    'px · Y ≈ ' +
    Math.round(dotRect.top + dotRect.height / 2) +
    'px';
}

document
  .getElementById('cameraRig')
  .addEventListener('transitionend', (event) => {
    if (event.propertyName === 'transform') updateGuide();
  });

function notifyParent(label) {
  try {
    window.parent.postMessage({ type: 'ending-stage', label }, '*');
  } catch {}
}

window.addEventListener('message', (e) => {
  if (e.source !== window.parent || !e.data?.cmd) return;
  if (e.data.cmd === 'play') playSequence();
  if (e.data.cmd === 'step') applyStep(e.data.step);
  if (e.data.cmd === 'guide') {
    guideOverlay.classList.toggle('on', !!e.data.on);
    updateGuide();
  }
});
