import { useEffect } from "react";

function GlobalBackground() {
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    if (!mediaQuery.matches) return;

    let animationFrame;

    const handlePointerMove = (event) => {
      cancelAnimationFrame(animationFrame);

      animationFrame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty(
          "--mouse-x",
          `${event.clientX}px`
        );

        document.documentElement.style.setProperty(
          "--mouse-y",
          `${event.clientY}px`
        );
      });
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div className="global-background" aria-hidden="true">
      <div className="global-background__grid" />

      <div className="global-background__glow global-background__glow--blue" />

      <div className="global-background__glow global-background__glow--coral" />

      <div className="global-background__spotlight" />

      <div className="global-background__orb global-background__orb--one" />

      <div className="global-background__orb global-background__orb--two" />

      <div className="global-background__grain" />
    </div>
  );
}

export default GlobalBackground;