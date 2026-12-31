declare module "page-flip" {
  type Point = { x: number; y: number };
  export class PageFlip {
    constructor(element: HTMLElement, settings: Record<string, unknown>);
    loadFromHTML(pages: HTMLElement[]): void;
    flip(page: number): void;
    turnToPage(page: number): void;
    getCurrentPageIndex(): number;
    getPageCount(): number;
    getState(): string;
    getFlipController(): {
      start(point: Point): boolean;
      fold(point: Point): void;
      reset(): void;
      setState(state: string): void;
    };
    getRender(): {
      setFlippingPage(page: null): void;
      setBottomPage(page: null): void;
      clearShadow(): void;
    };
    on(event: string, handler: (e: { data: unknown }) => void): void;
    destroy(): void;
  }
}
