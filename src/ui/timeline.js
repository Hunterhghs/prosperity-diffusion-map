import { YEAR_MIN, YEAR_MAX, ANIMATION_INTERVAL_MS } from '../config.js';

export class TimelineController {
  constructor(onYearChange) {
    this._onYearChange = onYearChange;
    this._year = YEAR_MIN;
    this._playing = false;
    this._speed = 1;
    this._timer = null;

    this._slider = document.getElementById('timeline-slider');
    this._display = document.getElementById('year-display');
    this._playBtn = document.getElementById('play-btn');
    this._speedSelect = document.getElementById('speed-select');
    this._iconPlay = this._playBtn.querySelector('.icon-play');
    this._iconPause = this._playBtn.querySelector('.icon-pause');

    this._buildTicks();
    this._bind();
  }

  get year() { return this._year; }

  _bind() {
    this._slider.addEventListener('input', () => {
      this._year = parseInt(this._slider.value, 10);
      this._display.textContent = this._year;
      this._onYearChange(this._year);
    });

    this._playBtn.addEventListener('click', () => this.togglePlay());

    this._speedSelect.addEventListener('change', () => {
      this._speed = parseFloat(this._speedSelect.value);
      if (this._playing) {
        this._stopTimer();
        this._startTimer();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
      if (e.code === 'Space') { e.preventDefault(); this.togglePlay(); }
      if (e.code === 'ArrowRight') { e.preventDefault(); this._step(1); }
      if (e.code === 'ArrowLeft') { e.preventDefault(); this._step(-1); }
    });
  }

  _buildTicks() {
    const container = document.querySelector('.timeline-ticks');
    if (!container) return;
    for (let y = YEAR_MIN; y <= YEAR_MAX; y += 25) {
      const tick = document.createElement('span');
      tick.className = 'tick';
      tick.dataset.year = y;
      tick.textContent = y;
      const pct = ((y - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100;
      tick.style.left = `${pct}%`;
      container.appendChild(tick);
    }
  }

  togglePlay() {
    this._playing ? this.pause() : this.play();
  }

  play() {
    if (this._year >= YEAR_MAX) {
      this._year = YEAR_MIN;
      this._syncSlider();
    }
    this._playing = true;
    this._updateIcons();
    this._startTimer();
  }

  pause() {
    this._playing = false;
    this._updateIcons();
    this._stopTimer();
  }

  _startTimer() {
    const interval = ANIMATION_INTERVAL_MS / this._speed;
    this._timer = setInterval(() => this._tick(), interval);
  }

  _stopTimer() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  _tick() {
    this._year += 1;
    if (this._year > YEAR_MAX) {
      this._year = YEAR_MAX;
      this.pause();
      return;
    }
    this._syncSlider();
    this._onYearChange(this._year);
  }

  _step(dir) {
    this.pause();
    this._year = Math.max(YEAR_MIN, Math.min(YEAR_MAX, this._year + dir));
    this._syncSlider();
    this._onYearChange(this._year);
  }

  _syncSlider() {
    this._slider.value = this._year;
    this._display.textContent = this._year;
  }

  _updateIcons() {
    this._iconPlay.style.display = this._playing ? 'none' : 'block';
    this._iconPause.style.display = this._playing ? 'block' : 'none';
    this._playBtn.setAttribute('aria-label', this._playing ? 'Pause animation' : 'Play animation');
    this._playBtn.setAttribute('title', this._playing ? 'Pause' : 'Play');
  }

  destroy() {
    this._stopTimer();
  }
}
