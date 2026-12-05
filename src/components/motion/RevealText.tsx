import { Fragment } from "react";

/** Splits text into words that slide up out of a mask one after another as the line scrolls in. */
export default function RevealText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((w, i) => (
          <Fragment key={i}>
            <span className="word" style={{ "--i": i } as React.CSSProperties}>
              <span>{w}</span>
            </span>{" "}
          </Fragment>
        ))}
      </span>
    </>
  );
}
