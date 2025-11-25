import { useEffect } from "react";

export const useAutoScroll = (containerRef: React.RefObject<HTMLDivElement | null>, currentLineIndex: number) => {
  useEffect(() => {
    const el = document.getElementById(`line-${currentLineIndex}`);
    if (el && containerRef.current) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [currentLineIndex]);
};
