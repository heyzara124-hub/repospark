// Each word slides up from behind a mask, one after another.
export function WordReveal({
    text,
    baseDelay = 0,
    step = 70,
  }: {
    text: string
    baseDelay?: number
    step?: number
  }) {
    return (
      <>
        {/* Screen readers read the sentence once, normally */}
        <span className="sr-only">{text}</span>
        <span aria-hidden>
          {text.split(" ").map((word, i) => (
            <span key={i}>
              <span className="inline-block overflow-hidden pb-1 align-bottom">
                <span
                  className="inline-block motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-full motion-safe:duration-700"
                  style={{
                    animationDelay: `${baseDelay + i * step}ms`,
                    animationFillMode: "backwards",
                  }}
                >
                  {word}
                </span>
              </span>{" "}
            </span>
          ))}
        </span>
      </>
    )
  }