declare module 'split-type' {
  export default class SplitType {
    lines: HTMLElement[] | null;
    words: HTMLElement[] | null;
    chars: HTMLElement[] | null;
    isSplit: boolean;
    constructor(
      target: string | HTMLElement | HTMLElement[] | NodeListOf<HTMLElement>,
      options?: {
        types?: string | string[];
        splitClass?: string;
        lineClass?: string;
        wordClass?: string;
        charClass?: string;
        tagName?: string;
        absolute?: boolean;
      },
    );
    split(options?: Record<string, unknown>): void;
    revert(): void;
  }
}

export {};
