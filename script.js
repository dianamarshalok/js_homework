// CLASS APPROACH START

class RangeSlider {
  static default = {
    min: 0,
    max: 100,
    step: 1,
    minGap: 0,
  }


  static clamp(
    value, 
    min = RangeSlider.default.min, 
    max = RangeSlider.default.max
  ){
    return Math.min(Math.max(value, min), max);
  }

  static roundToStep(
    value, 
    step = RangeSlider.default.step, 
    min = RangeSlider.default.min
  ){
    return Math.round((value - min) / step) * step + min;
  }

  static valueToPercent(
    value, 
    min = RangeSlider.default.min, 
    max = RangeSlider.default.max
  ){
    return ((value - min) / (max - min)) * 100;
  }

  static percentToValue(
    percent, 
    min = RangeSlider.default.min, 
    max = RangeSlider.default.max
  ){
    return min + (percent / 100) * (max - min);
  }

  #config;
  #elements;
  #state;
  #onChange;

  constructor(root, option = {}){
    if(!root){
      throw new Error('RangeSlider: root not found');
    }

    const {onChange, ...config} = option;

    this.#config = {...RangeSlider.default, ...config};
    this.#onChange = onChange;
    this.#state = { 
      from: this.#config.min, 
      to:this.#config.max 
    };
    this.#elements = this.#findElements(root);

    this.#setupAttributes();
    this.#bindEvents();
    this.#update();
  }

  get values() {
    return { ...this.#state };
  }

  setValue(from, to){
    this.#state = {
      from: this.#config.min, 
      to: this.#config.max
    }
    this.#applyValue('to', to);
    this.#applyValue('from', from);
    this.#update();
  }
  destrey(){
    this.#unbindEvents();
  }
  #findElements(root){
    return {
      track: root.querySelector('.rangeSlider__track'),
      fill: root.querySelector('.rangeSlider__fill'),
      thumbs: {
        from: root.querySelector('[data-thumb="from"]'),
        to: root.querySelector('[data-thumb="to"]'),
      },
      inputs: {
        from: root.querySelector('[data-input="from"]'),
        to: root.querySelector('[data-input="to"]'),
      }
    }
  }
  #setupAttributes(){
    const { min, max, step } = this.#config;
    const {thumbs, inputs } = this.#elements;

    for( const thumb of ['from', 'to'] ){
      thumbs[thumb].setAttribute('aria-valuemin', min);
      thumbs[thumb].setAttribute('aria-valuemax', max);
      inputs[thumb].min = min;
      inputs[thumb].max = max;
      inputs[thumb].step = step;
    }
  }
  #applyValue(thumb, rawValue){
    const { min, max, step, minGap } = this.#config;
    const value = RangeSlider.roundToStep(rawValue, step, min);

    if (thumb === 'from') {
      this.#state.from = RangeSlider.clamp(value, min, this.#state.to - minGap);
    } else {
      this.#state.to = RangeSlider.clamp(value, this.#state.from + minGap, max)
    }
  }

  #setValue(thumb, rawValue){
    this.#applyValue(thumb, rawValue);
    this.#update();
  }

  #update(){
    this.#render();
    if (this.#onChange) this.#onChange(this.values);
  }

  #render(){
    const { min, max } = this.#config;
    const { from, to } = this.#state;
    const {thumbs, fill, inputs } = this.#elements;
    const fromPercent = RangeSlider.valueToPercent(from, min, max);
    const toPercent = RangeSlider.valueToPercent(to, min, max);

    thumbs.from.style.left = fromPercent + "%";
    thumbs.to.style.left = toPercent + "%";

    thumbs.from.style.zIndex = fromPercent >50 ? '3' : '';

    fill.style.left = fromPercent + "%";
    fill.style.width = toPercent - fromPercent + "%";

    inputs.from.value = from;
    inputs.to.value = to;

    thumbs.from.setAttribute('aria-valuenow', from);
    thumbs.to.setAttribute('aria-valuenow', to);
  }

  #getValueFromPointer(event){
    const { min, max } = this.#config;
    const rect = this.#elements.track.getBoundingClientRect();
    const x = event.clientX - rect.left; 
    const percent = RangeSlider.clamp((x / rect.width) * 100, 0, 100);

    return RangeSlider.percentToValue(percent, min, max);
  }

  #getClossesThumb(value){
    const distanceToFrom = Math.abs(value - this.#state.from);
    const distanceToTo = Math.abs(value - this.#state.to);

    return distanceToFrom <= distanceToTo ? 'from' : 'to';
  }


  #handleThumbPointerDown = (e) => {
    const thumbElen = e.currentTarget;
    e.preventDefault();
    thumbElen.setPointerCapture(e.pointerId);
    thumbElen.classList.add('isActive');
    thumbElen.focus();
  }

  #handleThumbPointerMove = (e) => {
    const thumbElen = e.currentTarget;
    if (!thumbElen.hasPointerCapture(e.pointerId)) return;

    this.#setValue(thumbElen.dataset.thumb,
      this.#getValueFromPointer(e)
    );
  }

  #handleThumbPointerUp = (e) => {
    const thumbElen = e.currentTarget;
    thumbElen.releasePointerCapture(e.pointerId);
    thumbElen.classList.remove('isActive');
  }

  #handleThumbKeyDown = (e) => {
    const thumbElen = e.currentTarget;
    const thumb = thumbElen.dataset.thumb;
    const { step } = this.#config;

    let delta = 0;
    if(e.key === 'ArrowRight' || e.key === 'ArrowUp') delta = step;
    if(e.key === 'ArrowLeft' || e.key === 'ArrowDown') delta = -step;
    if(delta === 0) return;

    e.preventDefault();
    this.#setValue(thumb, this.#state[thumb] + delta)
  }

  #handleTrackPointerDown = (e) => {
    const { track, fill } = this.#elements;
    if (e.target !== track && e.target !== fill) return;

    const value = this.#getValueFromPointer(e);
    this.#setValue(this.#getClossesThumb(value), value);
  }
  
  #handleInputChange = (e) => {
    const input = e.currentTarget;
    const number = Number(input.value);
    if (input.value === '' || Number.isNaN(number)){
      this.#render();

      return;
    }
    this.#setValue(input.dataset.input, number);
  }

  #bindEvents(){
    const { track, thumbs, inputs } = this.#elements;

    for (const thumbElen of [thumbs.from, thumbs.to]){
      thumbElen.addEventListener('pointerdown', this.#handleThumbPointerDown);
      thumbElen.addEventListener('pointermove', this.#handleThumbPointerMove);
      thumbElen.addEventListener('pointerup', this.#handleThumbPointerUp);
      thumbElen.addEventListener('keydown', this.#handleThumbKeyDown);
    }

    track.addEventListener('pointerdown', this.#handleTrackPointerDown);

    for (const input of [inputs.from, inputs.to]){
      input.addEventListener('change', this.#handleInputChange)
    }
  }

  #unbindEvents(){
    const { track, thumbs, inputs } = this.#elements;

    for (const thumbElen of [thumbs.from, thumbs.to]){
      thumbElen.removeEventListener('pointerdown', this.#handleThumbPointerDown);
      thumbElen.removeEventListener('pointermove', this.#handleThumbPointerMove);
      thumbElen.removeEventListener('pointerup', this.#handleThumbPointerUp);
      thumbElen.removeEventListener('keydown', this.#handleThumbKeyDown);
    }

    track.removeEventListener('pointerdown', this.#handleTrackPointerDown);

    for (const input of [inputs.from, inputs.to]){
      input.removeEventListener('change', this.#handleInputChange);
    }
  }
}
 
const priceOutput = document.querySelector('#priceResult');
const yearOutput = document.querySelector('#yearResult');

const priseSlider = new RangeSlider(document.querySelector('#priceSlider'),{
  min: 0,
  max: 10000,
  step: 100,
  minGap: 500,
  onChange: (values) => {
    priceOutput.textContent = values.from + ' - ' + values.to + 'грн'
  },
  
})

const yearSlider = new RangeSlider(document.querySelector('#yearSlider'),{
  min: 1990,
  max: 2026,
  onChange: (values) => {
    yearOutput.textContent = 
    values.from === values.to
    ? values.from + ' рік'
    : values.from + ' - ' + values.to + ' роки'
  },
  
})