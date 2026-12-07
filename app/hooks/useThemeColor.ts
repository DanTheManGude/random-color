"use client";

import { useEffect } from "react";

export function useThemeColor(color: string) {
  useEffect(() => {
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;

    document.documentElement.style.backgroundColor = color;
    document.body.style.backgroundColor = color;

    let metaThemeColor = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    const createdMeta = !metaThemeColor;

    if (!metaThemeColor) {
      metaThemeColor = document.createElement("meta");
      metaThemeColor.name = "theme-color";
      document.head.appendChild(metaThemeColor);
    }

    const prevMetaContent = metaThemeColor.content;
    metaThemeColor.content = color;

    return () => {
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
      if (createdMeta) {
        metaThemeColor?.remove();
      } else if (metaThemeColor) {
        metaThemeColor.content = prevMetaContent;
      }
    };
  }, [color]);
}
