// Kawan E9 — tipe data utama (TypeScript)
// Sumber kebenaran bentuk data direktori; dipakai data.ts dan
// diselaraskan dengan data/places.json yang disinkronkan aplikasi native.

type PlaceType = "nodongbu" | "shelter" | "masjid";

interface Place {
  id: string;
  type: PlaceType;
  name: string;
  nameKr: string;
  region: string;
  addr: string;
  latin: string;
  phone: string;
  altPhone: string;
  note: string;
}

interface PlacesFile {
  version: number;
  updated: string;
  count: number;
  places: Place[];
}

interface NodongbuCenter {
  id: number;
  zone: string;
  zoneLabel: string;
  nameId: string;
  nameKr: string;
  roadAddr: string;
  latinAddr: string;
  floor: string;
  phone: string;
  area: string;
  isUpdated?: boolean;
}

interface ShelterCenter {
  id: string;
  region: string;
  nameId: string;
  nameKr: string;
  roadAddr: string;
  latinAddr: string;
  phone: string;
  altPhone: string;
  note: string;
  highlight?: boolean;
}

interface Mosque {
  city: string;
  name: string;
  addr: string;
  phone: string;
}

interface ManufacturingSector {
  code: string;
  popular: boolean;
  kr: string;
  pron: string;
  idName: string;
  desc: string;
}

interface KamusEntry {
  cat: string;
  kr: string;
  pron: string;
  id: string;
}

// Bridge Android (WebActivity) dan helper frame dari index.html
interface AndroidBridge {
  copyText(text: string): void;
  openExternal(url: string): void;
  saveFile(name: string, mime: string, base64: string): void;
  setDarkMode(dark: boolean): void;
}

interface Window {
  AndroidBridge?: AndroidBridge;
  __kawanFrame?: (cb: FrameRequestCallback) => void;
  __androidBack?: () => boolean;
  lucide?: { createIcons: (opts?: { attrs?: Record<string, string | number> }) => void };
}

// Deklarasi tambahan untuk API vendor & properti dinamis kode lama
interface Navigator { standalone?: boolean }
interface HTMLElement {
  value?: string;
  href?: string;
  options?: HTMLOptionsCollection;
  selectedIndex?: number;
  webkitRequestFullscreen?: () => Promise<void>;
  mozRequestFullScreen?: () => Promise<void>;
  msRequestFullscreen?: () => Promise<void>;
}
interface Document {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void>;
  mozCancelFullScreen?: () => Promise<void>;
  msExitFullscreen?: () => Promise<void>;
}
interface EventTarget {
  closest?: (selector: string) => Element | null;
  value?: string;
  id?: string;
}
interface Element {
  offsetWidth?: number;
  style?: CSSStyleDeclaration;
}
interface Window { __topHolOffset?: number }
