import { describe, expect, it } from "vitest";
import {
  AVATAR_MAX_SIDE,
  MEAL_IMAGE_MAX_SIDE,
  MIN_DIMENSION,
  computeTargetDimensions,
  formatBytes,
} from "@/lib/image";

describe("computeTargetDimensions", () => {
  it("keeps valid dimensions unchanged", () => {
    expect(computeTargetDimensions(800, 600, MIN_DIMENSION, MEAL_IMAGE_MAX_SIDE)).toEqual({
      width: 800,
      height: 600,
    });
  });

  it("upscales small images so the short side meets minSide", () => {
    const res = computeTargetDimensions(100, 200, MIN_DIMENSION, MEAL_IMAGE_MAX_SIDE);
    expect(res.width).toBe(224);
    expect(res.height).toBe(448);
  });

  it("upscales square tiny images to minSide x minSide", () => {
    expect(computeTargetDimensions(64, 64, MIN_DIMENSION, MEAL_IMAGE_MAX_SIDE)).toEqual({
      width: 224,
      height: 224,
    });
  });

  it("downscales large meal images so the long side is at most maxSide", () => {
    const res = computeTargetDimensions(4000, 3000, MIN_DIMENSION, MEAL_IMAGE_MAX_SIDE);
    expect(res.width).toBe(1600);
    expect(res.height).toBe(1200);
  });

  it("downscales large avatars so the long side is at most AVATAR_MAX_SIDE", () => {
    const res = computeTargetDimensions(2048, 3072, undefined, AVATAR_MAX_SIDE);
    expect(res.width).toBe(683);
    expect(res.height).toBe(1024);
  });

  it("does not upscale avatars when minSide is undefined", () => {
    expect(computeTargetDimensions(120, 120, undefined, AVATAR_MAX_SIDE)).toEqual({
      width: 120,
      height: 120,
    });
  });

  it("handles extreme aspect ratios without dropping below minSide", () => {
    const res = computeTargetDimensions(4000, 200, MIN_DIMENSION, MEAL_IMAGE_MAX_SIDE);
    expect(Math.min(res.width, res.height)).toBeGreaterThanOrEqual(MIN_DIMENSION);
  });
});

describe("formatBytes", () => {
  it("formats bytes, KB, and MB cleanly", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(2 * 1024 * 1024)).toBe("2.00 MB");
  });
});
