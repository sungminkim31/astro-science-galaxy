/**
 * Unified Keyboard + On-Screen Touch Input Manager.
 */
export class InputController {
  constructor() {
    this.keys = {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
    };
    this.touch = {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
    };
    this.jumpJustPressed = false;
    this.resetJustPressed = false;
    this.prevJump = false;

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  detach() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.clearAll();
  }

  clearAll() {
    for (const k of Object.keys(this.keys)) this.keys[k] = false;
    for (const k of Object.keys(this.touch)) this.touch[k] = false;
    this.jumpJustPressed = false;
    this.resetJustPressed = false;
    this.prevJump = false;
  }

  _handleBlur() {
    this.clearAll();
  }

  _mapCode(code) {
    switch (code) {
      case 'ArrowLeft':
      case 'KeyA':
        return 'left';
      case 'ArrowRight':
      case 'KeyD':
        return 'right';
      case 'ArrowUp':
      case 'KeyW':
        return 'up';
      case 'ArrowDown':
      case 'KeyS':
        return 'down';
      case 'Space':
        return 'jump';
      default:
        return null;
    }
  }

  _handleKeyDown(e) {
    // Do not hijack keys while focused inside a modal button/dialog except game movement
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

    if (e.code === 'KeyR') {
      this.resetJustPressed = true;
      return;
    }

    const action = this._mapCode(e.code);
    if (!action) return;

    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    this.keys[action] = true;
  }

  _handleKeyUp(e) {
    const action = this._mapCode(e.code);
    if (!action) return;
    this.keys[action] = false;
  }

  setTouchAction(action, pressed) {
    if (action in this.touch) {
      this.touch[action] = Boolean(pressed);
    }
  }

  /**
   * Call once per simulation frame to read edge-triggered jump & current held states.
   */
  sample(isZeroG = false) {
    const left = this.keys.left || this.touch.left;
    const right = this.keys.right || this.touch.right;
    const up = this.keys.up || this.touch.up;
    const down = this.keys.down || this.touch.down;
    // In normal gravity, pressing Up/W also acts as Jump for intuitive 8-year-old controls
    const jumpHeld = this.keys.jump || this.touch.jump || (!isZeroG && up);

    const jumpPressed = jumpHeld && !this.prevJump;
    this.prevJump = jumpHeld;

    const reset = this.resetJustPressed;
    this.resetJustPressed = false;

    return {
      left,
      right,
      up,
      down,
      jumpHeld,
      jumpPressed,
      reset,
    };
  }
}

export function isTouchDevice() {
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches
  );
}
