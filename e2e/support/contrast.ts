import type { Page } from '@playwright/test';

export interface ContrastFailure {
  scheme: 'light' | 'dark';
  screen: string;
  text: string;
  ratio: number;
  required: number;
  color: string;
  background: string;
}

/**
 * WCAG 2 contrast of every visible piece of text on the page, in light and in dark: text colour
 * (with its alpha and its ancestors' opacity) against the background colours composited under it.
 * Normal text needs 4.5:1, large text (24px, or 18.66px bold) 3:1. Disabled controls are exempt.
 */
export async function auditContrast(page: Page, screen: string): Promise<ContrastFailure[]> {
  const failures: ContrastFailure[] = [];
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.waitForTimeout(150);
    const found = await page.evaluate(() => {
      type RGBA = [number, number, number, number];
      const probe = document.createElement('canvas').getContext('2d')!;
      const parse = (css: string): RGBA => {
        const m = css.match(/rgba?\(([^)]+)\)/);
        if (m) {
          const p = m[1]!.split(/[\s,/]+/).filter(Boolean).map(Number);
          return [p[0]!, p[1]!, p[2]!, p[3] ?? 1];
        }
        // oklch(), color(srgb …) and friends: let the canvas resolve them to rgb.
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = '#000';
        probe.fillStyle = css;
        probe.fillRect(0, 0, 1, 1);
        const d = probe.getImageData(0, 0, 1, 1).data;
        return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
      };
      const over = (top: RGBA, bottom: RGBA): RGBA => {
        const a = top[3] + bottom[3] * (1 - top[3]);
        if (a === 0) return [0, 0, 0, 0];
        const ch = (i: number) => (top[i]! * top[3] + bottom[i]! * bottom[3] * (1 - top[3])) / a;
        return [ch(0), ch(1), ch(2), a];
      };
      const lum = (c: RGBA) => {
        const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
      };
      const css = (c: RGBA) => `rgb(${c.slice(0, 3).map(Math.round).join(' ')})`;
      const background = (el: Element): RGBA => {
        const layers: RGBA[] = [];
        for (let node: Element | null = el; node; node = node.parentElement) {
          const bg = parse(getComputedStyle(node).backgroundColor);
          if (bg[3] > 0) layers.push(bg);
          if (bg[3] >= 1) break;
        }
        let out: RGBA = parse(getComputedStyle(document.documentElement).backgroundColor);
        if (out[3] < 1) out = over(out, matchMedia('(prefers-color-scheme: dark)').matches ? [18, 18, 18, 1] : [255, 255, 255, 1]);
        for (const layer of layers.reverse()) out = over(layer, out);
        return out;
      };
      const results: { text: string; ratio: number; required: number; color: string; background: string; }[] = [];
      const seen = new Set<Element>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const elements: Element[] = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent?.trim() || !n.parentElement || seen.has(n.parentElement)) continue;
        seen.add(n.parentElement);
        elements.push(n.parentElement);
      }
      document.querySelectorAll('input:not([type=checkbox]):not([type=radio]), select, textarea').forEach(el => {
        if ((el as HTMLInputElement).value) elements.push(el);
      });
      for (const el of elements) {
        if (el.closest('script, style, option, [aria-hidden=true], .sr-only') || (el as HTMLButtonElement).disabled || el.closest('[disabled]')) continue;
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        if (rect.width === 0 || rect.height === 0 || style.visibility === 'hidden') continue;
        let opacity = 1;
        for (let node: Element | null = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
        if (opacity === 0) continue;
        const bg = background(el);
        const fg = parse(style.color);
        const text = over([fg[0], fg[1], fg[2], fg[3] * opacity], bg);
        const [l1, l2] = [lum(text), lum(bg)].sort((a, b) => b - a);
        const ratio = (l1! + 0.05) / (l2! + 0.05);
        const size = parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
        const required = large ? 3 : 4.5;
        if (ratio < required) {
          const label = ((el as HTMLInputElement).value ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 60);
          results.push({ text: label, ratio: Math.round(ratio * 100) / 100, required, color: css(text), background: css(bg) });
        }
      }
      return results;
    });
    failures.push(...found.map(f => ({ ...f, scheme, screen })));
  }
  await page.emulateMedia({ colorScheme: null, reducedMotion: null });
  return failures;
}
