import { Fragment } from "react";

export function CommaText({ text }: { text: string }) {
  const parts = text.split(",");

  return (
    <span role="text" aria-label={text}>
      <span aria-hidden="true">
        {parts.map((part, index) => (
          <Fragment key={index}>
            {part}
            {index < parts.length - 1 && (
              <span className="comma-marker" role="presentation">,</span>
            )}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
