const ROMAN_LABELS = [
  "i",
  "ii",
  "iii",
  "iv",
  "v",
  "vi",
  "vii",
  "viii",
  "ix",
  "x",
];

function normalizeLineBreaks(text) {
  return typeof text === "string"
    ? text.replace(/(?:\\r)?\\n/g, "\n").replace(/\r\n?/g, "\n")
    : "";
}

function normalizeQuestionNumber(value) {
  if (Number.isInteger(value) && value > 0) return String(value);
  if (typeof value !== "string") return "";
  const match = value.trim().match(/^(?:Q(?:uestion)?\s*)?(\d+)$/i);
  return match ? match[1] : "";
}

function normalizeLabel(value) {
  return typeof value === "string"
    ? value.trim().replace(/^\(|\)$/g, "")
    : "";
}

function normalizeMarks(value) {
  if (Number.isInteger(value) && value >= 0) return value;
  if (typeof value !== "string") return undefined;
  const match = value.trim().match(/^\[?(\d+)\]?$/);
  return match ? Number(match[1]) : undefined;
}

function splitTrailingMark(text, mark) {
  const match = text.match(/\s+\[(\d+)\]\s*$/);
  return {
    text: match ? text.slice(0, match.index).trimEnd() : text,
    marks: normalizeMarks(mark) ?? (match ? Number(match[1]) : undefined),
  };
}

function stripRepeatedLabel(text, label) {
  if (!label) return text;
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`^\\s*\\(${escaped}\\)\\s*`, "i"), "");
}

function normalizeStructuredPart(part) {
  if (!part || typeof part !== "object") return null;
  const label = normalizeLabel(part.label);
  const rawText = stripRepeatedLabel(
    normalizeLineBreaks(typeof part.text === "string" ? part.text.trim() : ""),
    label,
  );
  const split = splitTrailingMark(rawText, part.marks);
  const subparts = Array.isArray(part.subparts)
    ? part.subparts.map(normalizeStructuredPart).filter(Boolean)
    : Array.isArray(part.parts)
      ? part.parts.map(normalizeStructuredPart).filter(Boolean)
      : [];

  if (!split.text && !subparts.length) return null;
  return {
    label,
    text: split.text,
    ...(split.marks !== undefined ? { marks: split.marks } : {}),
    ...(subparts.length ? { subparts } : {}),
  };
}

function getAppendTarget(currentPart, currentSubpart, stemLines) {
  if (currentSubpart) return currentSubpart.lines;
  if (currentPart) return currentPart.lines;
  return stemLines;
}

function stripQuestionNumberPrefix(line, questionNumber) {
  const number = normalizeQuestionNumber(questionNumber);
  if (!number) return line;
  const escaped = number.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefix = line.match(
    new RegExp(
      `^\\s*(?:question\\s+)?${escaped}(?:[.):])?(?=\\s|\\(|$)`,
      "i",
    ),
  );
  return prefix ? line.slice(prefix[0].length).trimStart() : line;
}

function isFenceClose(line, fence) {
  const match = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
  return (
    match &&
    match[1][0] === fence.character &&
    match[1].length >= fence.length
  );
}

function isInsideInlineCodeOrMath(text, stopAt) {
  let codeSize = 0;
  let dollarSize = 0;
  let latexClose = "";

  for (let index = 0; index < stopAt;) {
    if (codeSize) {
      if (text[index] === "`") {
        const run = text.slice(index).match(/^`+/)[0].length;
        if (run === codeSize) codeSize = 0;
        index += run;
      } else {
        index += 1;
      }
      continue;
    }

    if (latexClose) {
      if (text[index] === "\\") {
        let run = 1;
        while (text[index + run] === "\\") run += 1;
        if (
          run <= 2 &&
          text[index + run] === latexClose
        ) {
          latexClose = "";
          index += run + 1;
        } else {
          index += run;
        }
      } else {
        index += 1;
      }
      continue;
    }

    if (text[index] === "`") {
      codeSize = text.slice(index).match(/^`+/)[0].length;
      index += codeSize;
      continue;
    }
    if (text[index] === "\\") {
      let run = 1;
      while (text[index + run] === "\\") run += 1;
      const delimiter = text[index + run];
      if (run <= 2 && (delimiter === "(" || delimiter === "[")) {
        latexClose = delimiter === "(" ? ")" : "]";
        index += run + 1;
      } else {
        index += run;
      }
      continue;
    }
    if (text[index] === "$") {
      let run = 1;
      while (text[index + run] === "$") run += 1;
      if (run <= 2) {
        if (dollarSize === run) dollarSize = 0;
        else if (!dollarSize) dollarSize = run;
      }
      index += run;
      continue;
    }
    index += 1;
  }

  return Boolean(codeSize || dollarSize || latexClose);
}

function splitInlinePartMarkers(line, match, currentPart, lastRoman) {
  const content = match[3];
  const contentStart = match[0].length - content.length;
  const initialLabel = match[1].toLowerCase();
  let currentLetter = initialLabel.charCodeAt(0) - 97;
  let currentLetterLabel = initialLabel;
  const initialRoman = match[2]
    ? ROMAN_LABELS.indexOf(match[2].toLowerCase())
    : -1;
  let currentRoman =
    currentPart?.label === initialLabel && initialRoman === -1
      ? lastRoman
      : initialRoman;
  const markerPattern =
    /\s+\(([a-h])\)(?:\s*\(([ivxlcdm]+)\))?\s*|\s+\((i{1,3}|iv|v|vi{0,3}|ix|x)\)\s*/gi;
  const splitPositions = [];
  let previousContentStart = 0;

  for (const marker of content.matchAll(markerPattern)) {
    const position = marker.index;
    if (isInsideInlineCodeOrMath(content, position)) continue;
    const precedingText = content
      .slice(previousContentStart, position)
      .trimEnd();
    if (!/(?:[.!?:;]|\[\d+\])$/.test(precedingText)) continue;

    if (marker[1]) {
      const label = marker[1].toLowerCase();
      const letterIndex = label.charCodeAt(0) - 97;
      if (marker[2]) {
        const roman = marker[2].toLowerCase();
        const romanIndex = ROMAN_LABELS.indexOf(roman);
        if (
          label === currentLetterLabel &&
          romanIndex > currentRoman
        ) {
          currentRoman = romanIndex;
        } else if (letterIndex > currentLetter) {
          currentLetter = letterIndex;
          currentLetterLabel = label;
          currentRoman = romanIndex;
        } else {
          continue;
        }
      } else if (letterIndex > currentLetter) {
        currentLetter = letterIndex;
        currentLetterLabel = label;
        currentRoman = -1;
      } else {
        continue;
      }
    } else {
      const romanIndex = ROMAN_LABELS.indexOf(marker[3].toLowerCase());
      if (
        !currentLetterLabel ||
        romanIndex <= currentRoman
      ) {
        continue;
      }
      currentRoman = romanIndex;
    }

    splitPositions.push(contentStart + position);
    previousContentStart = position + marker[0].length;
  }

  if (!splitPositions.length) return [line];
  const segments = [];
  let start = 0;
  for (const position of splitPositions) {
    segments.push(line.slice(start, position).trimEnd());
    start = position;
  }
  segments.push(line.slice(start).trimStart());
  return segments;
}

function parseLabeledText(source, questionNumber) {
  const lines = normalizeLineBreaks(source).split("\n");
  const stemLines = [];
  const parts = [];
  let currentPart = null;
  let currentSubpart = null;
  let lastLetter = -1;
  let lastRoman = -1;
  let fence = null;
  let displayMath = null;
  let checkedQuestionNumber = false;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    let line = lines[lineIndex];
    if (!checkedQuestionNumber && line.trim()) {
      line = stripQuestionNumberPrefix(line, questionNumber);
      checkedQuestionNumber = true;
    }

    const target = getAppendTarget(currentPart, currentSubpart, stemLines);
    if (fence) {
      target.push(line);
      if (isFenceClose(line, fence)) fence = null;
      continue;
    }
    const openingFence = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (openingFence) {
      target.push(line);
      fence = {
        character: openingFence[1][0],
        length: openingFence[1].length,
      };
      continue;
    }
    if (displayMath) {
      target.push(line);
      if (displayMath.test(line)) displayMath = null;
      continue;
    }
    const displayOpen = line.match(/^\s*(\$\$|\\\[)/);
    if (displayOpen) {
      target.push(line);
      displayMath = displayOpen[1] === "$$" ? /\$\$/ : /\\\]/;
      if (displayMath.test(line.slice(displayOpen[0].length))) displayMath = null;
      continue;
    }

    const letterMatch = line.match(
      /^\s*(?:[-*+]\s+)?(?:\*\*)?\(([a-h])\)(?:\*\*)?\s*(?:\(([ivxlcdm]+)\)\s*)?(.*)$/i,
    );
    if (letterMatch) {
      const splitLines = splitInlinePartMarkers(
        line,
        letterMatch,
        currentPart,
        lastRoman,
      );
      if (splitLines.length > 1) {
        lines.splice(lineIndex, 1, ...splitLines);
        line = lines[lineIndex];
      }
    }
    const currentLetterMatch = line.match(
      /^\s*(?:[-*+]\s+)?(?:\*\*)?\(([a-h])\)(?:\*\*)?\s*(?:\(([ivxlcdm]+)\)\s*)?(.*)$/i,
    );
    if (currentLetterMatch) {
      const label = currentLetterMatch[1].toLowerCase();
      const letterIndex = label.charCodeAt(0) - 97;
      if (currentPart && label === currentPart.label && currentLetterMatch[2]) {
        const roman = currentLetterMatch[2].toLowerCase();
        const romanIndex = ROMAN_LABELS.indexOf(roman);
        if (romanIndex > lastRoman) {
          currentSubpart = { label: roman, lines: [currentLetterMatch[3]] };
          currentPart.subparts.push(currentSubpart);
          lastRoman = romanIndex;
          continue;
        }
      }
      if (letterIndex > lastLetter) {
        currentPart = { label, lines: [], subparts: [] };
        parts.push(currentPart);
        currentSubpart = null;
        lastLetter = letterIndex;
        lastRoman = -1;

        const content = currentLetterMatch[3];
        if (currentLetterMatch[2]) {
          const roman = currentLetterMatch[2].toLowerCase();
          const romanIndex = ROMAN_LABELS.indexOf(roman);
          if (romanIndex !== -1) {
            currentSubpart = { label: roman, lines: [] };
            currentPart.subparts.push(currentSubpart);
            lastRoman = romanIndex;
            currentSubpart.lines.push(content);
            continue;
          }
        }
        currentPart.lines.push(content);
        continue;
      }
    }

    const romanMatch = line.match(
      /^\s*(?:[-*+]\s+)?(?:\*\*)?\((i{1,3}|iv|v|vi{0,3}|ix|x)\)(?:\*\*)?\s*(.*)$/i,
    );
    if (romanMatch && currentPart) {
      const label = romanMatch[1].toLowerCase();
      const romanIndex = ROMAN_LABELS.indexOf(label);
      if (romanIndex > lastRoman) {
        currentSubpart = { label, lines: [romanMatch[2]] };
        currentPart.subparts.push(currentSubpart);
        lastRoman = romanIndex;
        continue;
      }
    }

    getAppendTarget(currentPart, currentSubpart, stemLines).push(line);
  }

  function finishPart(part) {
    const split = splitTrailingMark(part.lines.join("\n").trim(), part.marks);
    return {
      label: part.label,
      text: split.text,
      ...(split.marks !== undefined ? { marks: split.marks } : {}),
      ...(part.subparts?.length
        ? { subparts: part.subparts.map(finishPart) }
        : {}),
    };
  }

  return {
    stem: stemLines.join("\n").trim(),
    parts: parts.map(finishPart).filter((part) => part.text || part.subparts),
  };
}

export function parseCambridgeQuestion(questionText, structuredParts, questionNumber) {
  const source = normalizeLineBreaks(questionText).trim();
  const parsed = parseLabeledText(source, questionNumber);
  if (parsed.parts.length) return parsed;

  return {
    stem: source,
    parts: Array.isArray(structuredParts)
      ? structuredParts.map(normalizeStructuredPart).filter(Boolean)
      : [],
  };
}

export function getCambridgeQuestionNumber(value) {
  return normalizeQuestionNumber(value);
}
