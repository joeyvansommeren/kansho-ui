import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  cleanup();
});

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!("ResizeObserver" in globalThis)) {
  // cmdk and Radix internals expect this browser API in test environment.
  // jsdom does not provide it by default.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).ResizeObserver = ResizeObserverMock;
}

const elementPrototype = Element.prototype as Element & {
  scrollIntoView?: (arg?: boolean | ScrollIntoViewOptions) => void;
};

if (typeof elementPrototype.scrollIntoView !== "function") {
  elementPrototype.scrollIntoView = () => {};
}

if (typeof window !== "undefined" && !window.localStorage) {
  // vitest's jsdom environment does not expose a working localStorage (Node's
  // experimental one needs --localstorage-file). ThemeToggle persists the
  // theme preference here, so provide a simple in-memory Storage.
  const store = new Map<string, string>();
  const localStorageMock: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    value: localStorageMock,
    configurable: true,
  });
}

if (typeof window !== "undefined" && typeof window.matchMedia !== "function") {
  // BrailleLoader (mounted by StatusGlyph) reads prefers-reduced-motion via
  // matchMedia, which jsdom does not implement. Default to "no preference".
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return false;
    },
  });
}
