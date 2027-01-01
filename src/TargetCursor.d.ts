import type { ComponentType, RefObject } from "react";

declare const TargetCursor: ComponentType<{
  targetSelector?: string;
  cursorColor?: string;
  cursorColorOnTarget?: string;
  spinDuration?: number;
  hoverDuration?: number;
  parallaxOn?: boolean;
  hideDefaultCursor?: boolean;
  size?: number;
  cornerSize?: number;
  thickness?: number;
  padding?: number;
  matchRadius?: boolean;
  dotSize?: number;
  blendMode?: "normal" | "difference" | "exclusion";
  showLabel?: boolean;
  clickEffect?: boolean;
  container?: Element | RefObject<Element>;
}>;
export default TargetCursor;
