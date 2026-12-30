export interface TextReplacement {
  start: number;
  end: number;
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

export function wrapSelection(
  content: string,
  start: number,
  end: number,
  prefix: string,
  suffix: string,
  placeholder = "text",
): TextReplacement {
  const selectedText = content.slice(start, end) || placeholder;
  return {
    start,
    end,
    text: `${prefix}${selectedText}${suffix}`,
    selectionStart: start + prefix.length,
    selectionEnd: start + prefix.length + selectedText.length,
  };
}

export function prefixSelectedLines(
  content: string,
  start: number,
  end: number,
  prefix: string,
  placeholder = "List item",
): TextReplacement {
  const lineStart = content.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
  const nextLineBreak = content.indexOf("\n", end);
  const lineEnd = nextLineBreak === -1 ? content.length : nextLineBreak;
  const selectedLines = content.slice(lineStart, lineEnd).split("\n");
  if (selectedLines.length === 1 && selectedLines[0] === "") selectedLines[0] = placeholder;
  const text = selectedLines.map((line) => `${prefix}${line}`).join("\n");
  return {
    start: lineStart,
    end: lineEnd,
    text,
    selectionStart: lineStart + prefix.length,
    selectionEnd: lineStart + text.length,
  };
}

export function insertTemplate(
  start: number,
  end: number,
  template: string,
  selectionOffset = template.length,
  selectedLength = 0,
): TextReplacement {
  return {
    start,
    end,
    text: template,
    selectionStart: start + selectionOffset,
    selectionEnd: start + selectionOffset + selectedLength,
  };
}
