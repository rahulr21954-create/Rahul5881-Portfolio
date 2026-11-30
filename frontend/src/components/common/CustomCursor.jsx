
import { useEffect, useState } from "react";

function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    const update = () => setEnabled(media.matches);

    update();
    media.addEventListener("change", update);

    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    document.body.classList.add("custom-cursor-enabled");

    const handleHover = (event) => {
      const target = event.target.closest(
        "a, button, [role='button'], .cursor-hover"
      );

      setHovering(Boolean(target));
    };

    document.addEventListener("pointerover", handleHover);

    return () => {
      document.body.classList.remove("custom-cursor-enabled");
      document.removeEventListener("pointerover", handleHover);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      className={`premium-cursor ${hovering ? "is-hovering" : ""}`}
      aria-hidden="true"
    >
      <div className="premium-cursor__outer">
        <div className="premium-cursor__inner" />
      </div>

      <div className="premium-cursor__dot" />
    </div>
  );
}

export default CustomCursor;
