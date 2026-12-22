// One strict stand-in for the browser, shared by every SEO Desk view test (there is no jsdom here).
//
// It is strict where the browser is unforgiving and the old per-file stand-ins were lenient:
// `append`, `prepend` and `replaceChildren` throw when given an array (a browser prints
// "[object HTMLDivElement],..." instead of drawing it) or null, undefined or a boolean (a browser
// prints "null"). Only the desk's own `h` and `mount` flatten arrays and skip empty children, and
// `fakeH` here IS that `h`, drawing through the fake document.
//
// Text is kept as plain strings in `children`, so `textOf` reads it back. Event handlers given to
// `fakeH` as `onclick` and friends are listeners, as in the browser: fire them with `click` or `fire`.
//
// Import the page modules first, then call `installDocument()`: app.js starts the whole shell when
// it finds a document at import time. `fakeH` needs the document, so install it before drawing.

const registry = new Map();
let doc = null;

const REFLECTED = ['hidden', 'disabled', 'open'];

export class FakeElement {
  constructor(tag) {
    this.tag = String(tag).toLowerCase();
    this.tagName = this.tag.toUpperCase();
    this.attrs = {};
    this.children = [];
    this.listeners = {};
    // dataset reads and writes the data-* attributes, as in a browser (dataset.someKey is data-some-key).
    const attrName = (k) => `data-${String(k).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    this.dataset = new Proxy(
      {},
      {
        get: (_, k) => (typeof k === 'string' ? this.attrs[attrName(k)] : undefined),
        set: (_, k, v) => {
          this.attrs[attrName(k)] = String(v);
          return true;
        },
        deleteProperty: (_, k) => delete this.attrs[attrName(k)],
        has: (_, k) => attrName(k) in this.attrs,
        ownKeys: () =>
          Object.keys(this.attrs)
            .filter((a) => a.startsWith('data-'))
            .map((a) => a.slice(5).replace(/-([a-z])/g, (_m, c) => c.toUpperCase())),
        getOwnPropertyDescriptor: (_, k) =>
          attrName(k) in this.attrs
            ? { value: this.attrs[attrName(k)], enumerable: true, configurable: true, writable: true }
            : undefined,
      }
    );
    this.style = {};
    this.parent = null;
    this.value = '';
    this.checked = false;
    this.scrolled = 0;
    this.scrollTop = 0;
    this.classList = {
      add: (...names) => this.#setClasses([...this.#classes(), ...names]),
      remove: (...names) => this.#setClasses(this.#classes().filter((c) => !names.includes(c))),
      toggle: (name, force) => {
        const on = force ?? !this.#classes().includes(name);
        if (on) this.classList.add(name);
        else this.classList.remove(name);
        return on;
      },
      contains: (name) => this.#classes().includes(name),
    };
  }

  #classes() {
    return String(this.attrs.class ?? '')
      .split(/\s+/)
      .filter(Boolean);
  }
  #setClasses(list) {
    this.attrs.class = [...new Set(list)].join(' ');
  }

  get className() {
    return this.attrs.class ?? '';
  }
  set className(v) {
    this.attrs.class = String(v);
  }
  get id() {
    return this.attrs.id ?? '';
  }
  set id(v) {
    this.setAttribute('id', v);
  }

  setAttribute(k, v) {
    this.attrs[k] = String(v);
    if (k === 'id') registry.set(String(v), this);
  }
  getAttribute(k) {
    return k in this.attrs ? this.attrs[k] : null;
  }
  hasAttribute(k) {
    return k in this.attrs;
  }
  removeAttribute(k) {
    delete this.attrs[k];
  }
  toggleAttribute(k, force) {
    const on = force ?? !(k in this.attrs);
    if (on) this.attrs[k] = '';
    else delete this.attrs[k];
    return on;
  }

  addEventListener(type, fn) {
    (this.listeners[type] ??= []).push(fn);
  }
  removeEventListener(type, fn) {
    this.listeners[type] = (this.listeners[type] ?? []).filter((f) => f !== fn);
  }
  dispatchEvent(event) {
    for (const fn of [...(this.listeners[event.type] ?? [])]) fn(event);
    return true;
  }

  // ---------------------------------------------------------------- the strict part

  #take(xs, method) {
    for (const x of xs) {
      if (Array.isArray(x)) throw new TypeError(`${method} was given an array: spread it`);
      if (x === null || x === undefined || typeof x === 'boolean')
        throw new TypeError(`${method} was given ${x}: the browser would print it as text`);
      if (typeof x === 'object' && !(x instanceof FakeElement))
        throw new TypeError(`${method} was given a plain object: the browser would print [object Object]`);
    }
    return xs.map((x) => {
      if (typeof x !== 'object') return String(x);
      x.remove();
      x.parent = this;
      return x;
    });
  }
  append(...xs) {
    this.children.push(...this.#take(xs, 'append'));
  }
  prepend(...xs) {
    this.children.unshift(...this.#take(xs, 'prepend'));
  }
  replaceChildren(...xs) {
    const fresh = this.#take(xs, 'replaceChildren');
    for (const c of this.children) if (typeof c === 'object') c.parent = null;
    this.children = fresh;
  }
  before(...xs) {
    if (!this.parent) return;
    const fresh = this.#take(xs, 'before');
    const p = this.parent;
    p.children.splice(p.children.indexOf(this), 0, ...fresh);
    for (const c of fresh) if (typeof c === 'object') c.parent = p;
  }
  after(...xs) {
    if (!this.parent) return;
    const fresh = this.#take(xs, 'after');
    const p = this.parent;
    p.children.splice(p.children.indexOf(this) + 1, 0, ...fresh);
    for (const c of fresh) if (typeof c === 'object') c.parent = p;
  }
  replaceWith(...xs) {
    if (!this.parent) return;
    this.after(...xs);
    this.remove();
  }
  remove() {
    if (!this.parent) return;
    const p = this.parent;
    p.children.splice(p.children.indexOf(this), 1);
    this.parent = null;
  }

  // ---------------------------------------------------------------- reading the tree

  get parentNode() {
    return this.parent;
  }
  get parentElement() {
    return this.parent;
  }
  get childNodes() {
    return this.children;
  }
  get firstElementChild() {
    return this.children.find((c) => typeof c === 'object') ?? null;
  }
  get lastElementChild() {
    return this.children.filter((c) => typeof c === 'object').at(-1) ?? null;
  }
  get isConnected() {
    return Boolean(doc) && selfAndAncestors(this).at(-1) === doc.documentElement;
  }
  get textContent() {
    return textOf(this);
  }
  set textContent(v) {
    this.replaceChildren(String(v ?? ''));
  }
  get innerText() {
    return this.textContent;
  }
  contains(other) {
    for (let n = other; n; n = n.parent) if (n === this) return true;
    return false;
  }
  matches(selector) {
    return parseSelector(selector).some((chain) => matchesChain(this, chain));
  }
  closest(selector) {
    return selfAndAncestors(this).find((n) => n.matches(selector)) ?? null;
  }
  querySelectorAll(selector) {
    const chains = parseSelector(selector);
    return walk(this).filter((e) => e !== this && chains.some((chain) => matchesChain(e, chain, this)));
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  // ---------------------------------------------------------------- what the browser does on screen

  focus() {
    if (doc) doc.activeElement = this;
    this.focused = true;
  }
  blur() {
    if (doc?.activeElement === this) doc.activeElement = doc.body;
    this.focused = false;
  }
  scrollIntoView() {
    this.scrolled += 1;
  }
  getBoundingClientRect() {
    return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 };
  }
  get offsetTop() {
    return 0;
  }
  get offsetHeight() {
    return 0;
  }
  get clientHeight() {
    return 0;
  }
}

// `hidden`, `disabled` and `open` are attributes as well as properties, as in the browser.
for (const name of REFLECTED) {
  Object.defineProperty(FakeElement.prototype, name, {
    get() {
      return name in this.attrs;
    },
    set(v) {
      if (v) this.attrs[name] = '';
      else delete this.attrs[name];
    },
  });
}

// ---------------------------------------------------------------- selectors

// The element itself, then its parent, up to the top of the tree.
function selfAndAncestors(el) {
  const line = [];
  for (let n = el; n; n = n.parent) line.push(n);
  return line;
}

// Enough of CSS for the desk: comma lists, descendant chains, and compound parts made of a tag,
// .classes, [attr], [attr=value] or [attr="value"], and :last-child.
function parseSelector(selector) {
  return String(selector)
    .split(',')
    .map((part) =>
      part
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((compound) => {
          const out = { tag: null, classes: [], attrs: [], lastChild: false };
          const re = /^[a-zA-Z][\w-]*|\.[\w-]+|\[([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]|:last-child/g;
          let m;
          let seen = 0;
          while ((m = re.exec(compound))) {
            seen += m[0].length;
            if (m[0] === ':last-child') out.lastChild = true;
            else if (m[0][0] === '.') out.classes.push(m[0].slice(1));
            else if (m[0][0] === '[') out.attrs.push({ name: m[1], value: m[2] ?? m[3] ?? m[4] });
            else out.tag = m[0].toLowerCase();
          }
          if (seen !== compound.length) throw new Error(`fake-dom cannot read the selector "${compound}"`);
          return out;
        })
    );
}

function matchesCompound(el, c) {
  if (!(el instanceof FakeElement)) return false;
  if (c.tag && el.tag !== c.tag) return false;
  const classes = String(el.attrs.class ?? '').split(/\s+/);
  if (!c.classes.every((cls) => classes.includes(cls))) return false;
  for (const a of c.attrs) {
    if (!(a.name in el.attrs)) return false;
    if (a.value !== undefined && el.attrs[a.name] !== a.value) return false;
  }
  if (c.lastChild && (!el.parent || el.parent.lastElementChild !== el)) return false;
  return true;
}

function matchesChain(el, chain, scope = null) {
  if (!matchesCompound(el, chain.at(-1))) return false;
  let i = chain.length - 2;
  for (let n = el.parent; n && i >= 0; n = n.parent) {
    if (scope && n === scope.parent) break;
    if (matchesCompound(n, chain[i])) i -= 1;
  }
  return i < 0;
}

// ---------------------------------------------------------------- the document

// Puts a fresh document on globalThis and returns it. Call it after the page modules are imported.
export function installDocument() {
  registry.clear();
  const root = new FakeElement('html');
  const body = new FakeElement('body');
  root.append(body);
  const listeners = {};
  doc = {
    documentElement: root,
    body,
    activeElement: body,
    createElement: (tag) => new FakeElement(tag),
    createTextNode: (t) => String(t),
    getElementById: (id) => {
      const el = registry.get(String(id));
      return el && el.isConnected ? el : null;
    },
    querySelector: (s) => root.querySelector(s),
    querySelectorAll: (s) => root.querySelectorAll(s),
    contains: (el) => root.contains(el),
    addEventListener(type, fn) {
      (listeners[type] ??= []).push(fn);
    },
    removeEventListener(type, fn) {
      listeners[type] = (listeners[type] ?? []).filter((f) => f !== fn);
    },
    dispatchEvent(event) {
      for (const fn of [...(listeners[event.type] ?? [])]) fn(event);
      return true;
    },
  };
  globalThis.Node = FakeElement;
  globalThis.document = doc;
  return doc;
}

// The desk's own `h` and `mount` from static/app.js, not a copy: they look up `document` and `Node` when
// called, so after `installDocument()` they draw into the fake. app.js only starts the shell when a
// document exists at import time, and this import runs before any test installs one.
const app = await import('../../static/app.js');
export const fakeH = app.h;
export const mount = app.mount;

// ---------------------------------------------------------------- reading what was drawn

export const textOf = (el) =>
  el === null || el === undefined ? '' : typeof el === 'object' ? (el.children ?? []).map(textOf).join('') : String(el);

export const walk = (el, out = []) => {
  if (el && typeof el === 'object') {
    out.push(el);
    for (const c of el.children ?? []) walk(c, out);
  }
  return out;
};

export const hasClass = (el, cls) =>
  String(el?.attrs?.class ?? '')
    .split(/\s+/)
    .includes(cls);
export const byClass = (root, cls) => walk(root).filter((e) => hasClass(e, cls));
export const byTag = (root, tag) => walk(root).filter((e) => e.tag === tag);
export const byRole = (root, role) => walk(root).filter((e) => e.attrs?.role === role);
export const buttons = (root) => byTag(root, 'button');

// Runs every listener for `type` on `el`, awaiting each, with a small event object.
export async function fire(el, type, event = {}) {
  const e = { type, target: el, currentTarget: el, preventDefault() {}, stopPropagation() {}, ...event };
  for (const fn of [...(el.listeners?.[type] ?? [])]) await fn(e);
  return e;
}

// The same, but synchronous, for tests that check the state straight after the click.
export function fireNow(el, type, event = {}) {
  const e = { type, target: el, currentTarget: el, preventDefault() {}, stopPropagation() {}, ...event };
  for (const fn of [...(el.listeners?.[type] ?? [])]) fn(e);
  return e;
}

export const click = (el, event) => fireNow(el, 'click', event);
export const clickAsync = (el, event) => fire(el, 'click', event);
export const key = (el, k, event = {}) => fireNow(el, 'keydown', { key: k, ...event });
