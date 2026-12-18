import type * as React from 'react';

/** Fluid's logo, drawn from its terminal cells in currentColor. */
export interface LogoProps {
  /** lockup (default): mark then FLUID. stacked: mark over FLUID. mark: the tile with its drop. flat: the tile without its drop, below 24px. word: FLUID alone. */
  kind?: 'lockup' | 'stacked' | 'mark' | 'flat' | 'word';
  /** Letter height in px for lockup, stacked and word; the tile's height for mark and flat. Default 32. */
  size?: number;
  /** The one ink: var(--mark), var(--indigo), var(--lilac) or var(--on-indigo). Defaults to the inherited color. */
  color?: string;
  /** Accessible name. Default "Fluid"; pass "" when a neighbouring element already names it. */
  title?: string;
  className?: string;
  style?: React.CSSProperties;
}
export declare function Logo(props: LogoProps): React.ReactElement;

/** A field of the logo's cells stepping ░▒▓█ toward one bottom corner; decorative. */
export interface CellFieldProps {
  /** Cells across. Default 32. */
  cols?: number;
  /** Cells down. Default 8. */
  rows?: number;
  /** A cell's width in px; its height is 1.75 times that. Default 12. */
  cell?: number;
  /** The side whose bottom corner is solid. Default right. */
  from?: 'left' | 'right';
  /** How far across the bottom row the steps reach, 0 to 1. Default 0.5. */
  reach?: number;
  /** How much the reach shrinks toward the top row, 0 to 1. Default 0.45. */
  slope?: number;
  /** The one ink. Defaults to the inherited color. */
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}
export declare function CellField(props: CellFieldProps): React.ReactElement;

declare global {
  interface Window {
    Fluid: { Logo: typeof Logo; CellField: typeof CellField };
  }
}
