import '@fontsource/alegreya/latin-900-italic.css';
import '@fontsource/alegreya/cyrillic-900-italic.css';
import '@fontsource/nunito-sans/latin-700.css';
import '@fontsource/nunito-sans/cyrillic-700.css';
import '@fontsource/nunito-sans/latin-900.css';
import '@fontsource/nunito-sans/cyrillic-900.css';
import './style.css';
import { version } from '../../package.json';
import { catalogs } from './catalogs.js';
import { studio } from './studio.js';

const icons = {
  language: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20"/>',
  pause: '<path d="M8.5 5v14m7-14v14" stroke-width="4.6"/>',
  sound: '<path fill="currentColor" d="M3 9h3l5-4v14l-5-4H3Z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>',
  muted: '<path fill="currentColor" d="M3 9h3l5-4v14l-5-4H3Z"/><path d="M16 9l6 6m0-6l-6 6"/>',
  play: '<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z"/>',
  replay: '<path stroke-width="3" d="M6 7a8.6 8.6 0 1 1-2 8m1-13v6h6"/>',
  best: '<path fill="currentColor" d="M3 6l5 4 4-7 4 7 5-4-2 10H5Z"/><path d="M6 20h12"/>',
  jewel: '<path d="M2 12 12 1l10 11-10 11Z" fill="#33b8a4" stroke="#88efc6"/><path d="M7.5 12 12 6l4.5 6-4.5 6Z" fill="#fff9dc" stroke="none"/>',
  crack: '<path d="M4 20 20 4" stroke="#ed745d" stroke-width="10"/><path d="M9 2l1 7 5 1-6 5 5 1 1 6" stroke="#711d17" stroke-width="3"/><path d="M8 2l1 7 5 1-6 5 5 1 1 6" stroke="#ffccb3" stroke-width="1.5"/>',
  flame: '<path fill="#f29747" stroke="#ffc96b" d="M11 1Q18 6 16 11Q19 10 19 7C30 24 1 28 4 13Q5 10 8 7Q7 11 9 12Q13 7 11 1Z"/><path fill="#ffefac" stroke="none" d="M12 12Q18 17 14 21Q11 23 9.5 19Q9 17 12 12Z"/>',
  check: '<path stroke-width="3" d="M4 12l5 5L20 6"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
};
const icon = name => `<svg aria-hidden="true" class="i i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const sprig = `<svg aria-hidden="true" class="sprig" viewBox="0 0 90 26" fill="currentColor">
  <path d="M85 17Q48 21 8 11Q48 24 85 17M77 18Q71 5 52 3Q56 16 77 18M51 18Q43 8 27 7Q34 16 51 18M61 20Q51 26 37 23Q44 19 61 20"/>
  <circle cx="6" cy="10" r="2.7"/><circle cx="82" cy="9" r="3"/><circle cx="18" cy="18" r="1.9"/>
</svg>`;
const label = key => `<span data-label="${key}"></span>`;
const value = key => `<b data-value="${key}"></b>`;
const stat = key => `<div class="stat ${key}">${label(key)}${value(key)}</div>`;

export function mountUI(gameState, actions) {
  const root = document.querySelector('#game-container');
  root.innerHTML = `
    <div class="studio" aria-hidden="true">${studio()}</div>
    <div class="tools">
      <button id="pause">${icon('pause')}</button>
      <button id="mute">${icon('sound')}${icon('muted')}</button>
      <button id="language" aria-controls="choices" aria-expanded="false">${icon('language')}<span></span></button>
      <div id="choices" hidden>
        ${['en', 'ru'].map(lang => `<button data-lang="${lang}" lang="${lang}">${label(lang)}${icon('check')}</button>`).join('')}
      </div>
    </div>
    <div class="layout">
      <div class="turntable"><div id="wheel" role="img"></div></div>
      <div class="menu">
        <div class="heading">
          <div class="duration">${sprig}${icon('clock')}${label('duration')}${sprig}</div>
          <h1></h1>
        </div>
        <div class="tally">${stat('time')}${stat('score')}${stat('fired')}</div>
        <div class="instructions">
          <div>${icon('jewel')}${label('glaze')}</div>
          <div>${icon('crack')}${label('avoid')}</div>
          <div>${icon('flame')}${label('perfect')}</div>
        </div>
        <div class="tracking">
          <div class="level">${label('speed')} <span class="bars"><i></i><i></i><i></i></span> ${value('tier')}</div>
          <div class="points">${stat('fired')}${stat('multiplier')}</div>
          <div class="marks" aria-hidden="true">${'<i></i>'.repeat(6)}</div>
          <div class="feedback" aria-live="polite"></div>
        </div>
        <button id="action">${icon('play')}${icon('replay')}<span></span></button>
        <div class="controls">${label('controls')}</div>
        <div class="record">${icon('best')}${label('best')}${value('best')}</div>
      </div>
    </div>
    <button id="show-licenses" class="version" aria-haspopup="dialog" aria-controls="licenses"><span>${label('licenses')} · v${import.meta.env.VITE_GAME_VERSION || version}</span></button>`;

  const find = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const pause = find('#pause'), mute = find('#mute'), language = find('#language');
  const choices = find('#choices'), action = find('#action'), feedback = find('.feedback');
  const values = all('[data-value]'), labels = all('[data-label]');
  const options = all('[data-lang]'), marks = all('.marks i');
  let locale, copy, formatter, last = {};

  function toggleLanguage(open) {
    language.setAttribute('aria-expanded', String(open));
    choices.hidden = !open;
    if (open) find('[data-lang="' + locale + '"]').focus({ preventScroll: true });
  }
  function bind(button, callback) {
    button.addEventListener('click', event => {
      button.blur();
      callback(event);
    });
  }
  const licenses = document.getElementById('licenses');
  find('#show-licenses').addEventListener('click', () => {
    licenses.showModal();
    document.getElementById('notices').scrollTop = 0;
  });
  bind(action, () => actions.act());
  bind(pause, () => actions.pause());
  bind(mute, () => actions.mute());
  bind(language, () => toggleLanguage(choices.hidden));
  for (const option of options) {
    bind(option, event => {
      toggleLanguage(false);
      actions.language(option.dataset.lang);
      if (event.detail === 0) language.focus();
    });
  }
  document.addEventListener('pointerdown', event => {
    if (choices.hidden || event.target.closest('#choices,#language')) return;
    toggleLanguage(false);
    if (!event.target.closest('button')) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', event => {
    if (choices.hidden) return;
    if (event.key === 'Escape') {
      toggleLanguage(false);
      language.focus();
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      options.find(option => option !== document.activeElement).focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  choices.addEventListener('focusout', event => {
    if (event.relatedTarget && !event.relatedTarget.closest('#choices,#language')) toggleLanguage(false);
  });

  function refresh() {
    const { mode, muted, tier, score, best, remaining, lap, multiplier, fired, notice } = gameState;
    const lang = gameState.locale === 'ru' ? 'ru' : 'en';
    const changed = locale !== lang;
    if (changed) {
      locale = lang;
      copy = catalogs[lang];
      formatter = new Intl.NumberFormat(lang);
      document.documentElement.lang = lang;
      document.title = copy.title;
      document.getElementById('licenses-title').textContent = copy.licenses;
      document.getElementById('licenses-close').textContent = copy.close;
      for (const node of labels) node.textContent = copy[node.dataset.label];
      for (const option of options) option.setAttribute('aria-pressed', String(lang === option.dataset.lang));
      find('#language span').textContent = lang.toUpperCase();
      language.setAttribute('aria-label', copy.language);
      pause.setAttribute('aria-label', copy.pause);
      find('#wheel').setAttribute('aria-label', copy.wheel);
    }
    if (changed || last.mode !== mode) {
      if (last.mode !== mode) toggleLanguage(false);
      root.dataset.mode = mode;
      find('h1').textContent = copy[mode === 'playing' ? 'title' : mode];
      find('#action span').textContent = copy[mode === 'over' ? 'restart' : mode === 'paused' ? 'resume' : 'play'];
    }
    if (changed || last.muted !== muted) {
      mute.setAttribute('aria-label', copy[muted ? 'unmute' : 'mute']);
      mute.dataset.muted = String(muted);
    }
    const seconds = Math.ceil(remaining / 1000);
    if (changed || last.seconds !== seconds || last.score !== score || last.best !== best ||
        last.tier !== tier || last.multiplier !== multiplier || last.fired !== fired) {
      const current = {
        tier: tier + ' / 3',
        time: Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'),
        score: formatter.format(score), best: formatter.format(best), fired, multiplier: '×' + multiplier,
      };
      for (const node of values) node.textContent = current[node.dataset.value];
      root.dataset.tier = tier;
      root.classList.toggle('ending', seconds <= 10);
    }
    if (mode === 'playing') {
      if (changed || last.mode !== mode || last.notice !== notice || last.lap !== lap) {
        feedback.dataset.notice = notice;
        feedback.textContent = copy[notice] || copy.plate + ' ' + lap + ' / 15';
      }
      marks.forEach((element, index) => {
        const result = gameState.marks[index]?.result || '';
        if (element.dataset.result !== result) element.dataset.result = result;
      });
    }
    last = { mode, muted, seconds, tier, score, best, multiplier, fired, notice, lap };
  }
  refresh();
  return refresh;
}
