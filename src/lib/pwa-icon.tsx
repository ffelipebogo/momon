import { ImageResponse } from "next/og";
import { AppMark } from "@/components/brand/app-mark";

export function pwaIcon(size: number) {
  return new ImageResponse(<AppMark size={size} />, {
    width: size,
    height: size,
  });
}
