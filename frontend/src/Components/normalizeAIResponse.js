const INLINE_LATEX =
  /\\(?:text|mathrm|mathbf|mathit)\{[^{}]*\}|\\(?:frac|sqrt)\{[^{}]*\}(?:\{[^{}]*\})?|\\(?:times|rightarrow|leftarrow|leftrightarrow|to|approx|cdot|pi|pm|div|leq|geq|neq|Delta|delta|alpha|beta|gamma|theta|lambda|mu|rho|sigma|omega|phi|psi|epsilon|Gamma|Theta|Lambda|Omega)\b|[A-Za-z0-9]+(?:[_^](?:\{[^{}]*\}|[A-Za-z0-9+-]+))+(?:[A-Za-z0-9]+(?:[_^](?:\{[^{}]*\}|[A-Za-z0-9+-]+))+)*/g;
const BARE_LATEX_CHARACTERS =
  /^[\\a-zA-Z0-9\s{}_^=+*/().,%×÷≈<>-]+$/;
const BARE_LATEX_START = /^\s*(?:\\[a-zA-Z]+\b|\d|[A-Za-z]+[_^])/;
const LATEX_COMMAND = /\\[a-zA-Z]+/;
const MATH_RELATION = /(?:=|\\(?:rightarrow|leftarrow|leftrightarrow|to)\b)/;
const TEXT_ARGUMENT_COMMAND =
  /^\\(?:text|mathrm|mathbf|mathit|mathsf|textsf|texttt|textrm|operatorname)\s*\{/;

function countRun(text, index, character) {
  let end = index;
  while (text[end] === character) end += 1;
  return end - index;
}

function findClosingBackticks(text, start, size) {
  for (let index = start; index < text.length;) {
    if (text[index] !== "`") {
      index += 1;
      continue;
    }

    const run = countRun(text, index, "`");
    if (run === size) return index + run;
    index += run;
  }

  return -1;
}

function findClosingDollar(text, start, size) {
  for (let index = start; index < text.length;) {
    if (size === 1 && (text[index] === "\n" || text[index] === "\r")) {
      return -1;
    }
    if (text[index] !== "$") {
      index += 1;
      continue;
    }

    let slashes = 0;
    for (let previous = index - 1; text[previous] === "\\"; previous -= 1) {
      slashes += 1;
    }
    const run = countRun(text, index, "$");
    if (slashes % 2 === 0 && run === size) return index + run;
    index += run;
  }

  return -1;
}

function findClosingLatexDelimiter(text, start, closingCharacter) {
  for (let index = start; index < text.length;) {
    if (text[index] !== "\\") {
      index += 1;
      continue;
    }

    const run = countRun(text, index, "\\");
    if (
      run <= 2 &&
      run > 0 &&
      text[index + run] === closingCharacter
    ) {
      return { start: index, end: index + run + 1 };
    }
    index += run;
  }

  return null;
}

function findBalancedGroupEnd(text, start) {
  let depth = 0;
  for (let index = start; index < text.length; index += 1) {
    if (text[index] === "\\") {
      const slashes = countRun(text, index, "\\");
      if (slashes % 2 === 1 && ["{", "}"].includes(text[index + slashes])) {
        index += slashes;
      } else {
        index += slashes - 1;
      }
      continue;
    }

    if (text[index] === "{") depth += 1;
    if (text[index] === "}") {
      depth -= 1;
      if (depth === 0) return index + 1;
    }
  }

  return -1;
}

function normalizeLegacySubscripts(expression) {
  let output = "";
  let index = 0;

  while (index < expression.length) {
    const textCommand = expression.slice(index).match(TEXT_ARGUMENT_COMMAND);
    if (textCommand) {
      const groupStart = index + textCommand[0].length - 1;
      const groupEnd = findBalancedGroupEnd(expression, groupStart);
      if (groupEnd !== -1) {
        output += expression.slice(index, groupEnd);
        index = groupEnd;
        continue;
      }
    }

    if (expression[index] === "\\" && expression[index + 1] === "_") {
      const previous = output.trimEnd().at(-1);
      const next = expression[index + 2];
      if (
        previous &&
        /[A-Za-z0-9}]/.test(previous) &&
        (next === "{" || /[A-Za-z0-9+-]/.test(next || ""))
      ) {
        output += "_";
        index += 2;
        continue;
      }
    }

    output += expression[index];
    index += 1;
  }

  return output;
}

function isBareLatexEquation(line) {
  return (
    BARE_LATEX_CHARACTERS.test(line) &&
    BARE_LATEX_START.test(line) &&
    LATEX_COMMAND.test(line) &&
    MATH_RELATION.test(line)
  );
}

function wrapBareLatexLine(line) {
  const listPrefix = line.match(/^(\s*\d+[.)]\s+)(.*)$/);
  const prefix = listPrefix?.[1] || "";
  const candidate = listPrefix ? listPrefix[2] : line;

  if (!isBareLatexEquation(candidate)) {
    return line.replace(
      INLINE_LATEX,
      (expression) => `$${normalizeLegacySubscripts(expression)}$`,
    );
  }

  const leading = candidate.match(/^\s*/)[0];
  const trailing = candidate.match(/\s*$/)[0];
  const expression = candidate.slice(
    leading.length,
    candidate.length - trailing.length,
  );
  return `${prefix}${leading}$${normalizeLegacySubscripts(expression)}$${trailing}`;
}

function wrapBareLatex(text) {
  const normalized = text.replace(/(?:\\r)?\\n/g, "\n");

  return normalized
    .split(/(\n)/)
    .map((line) => {
      if (line === "\n") return line;
      return wrapBareLatexLine(line);
    })
    .join("");
}

function normalizePlainMarkdown(text) {
  let output = "";
  let plainStart = 0;
  let index = 0;

  while (index < text.length) {
    if (text[index] === "$") {
      const size = countRun(text, index, "$");
      if (size <= 2) {
        const closing = findClosingDollar(text, index + size, size);
        if (closing !== -1) {
          output += wrapBareLatex(text.slice(plainStart, index));
          const contentEnd = closing - size;
          output +=
            text.slice(index, index + size) +
            normalizeLegacySubscripts(
              text.slice(index + size, contentEnd),
            ) +
            text.slice(contentEnd, closing);
          index = closing;
          plainStart = index;
          continue;
        }

        output += wrapBareLatex(text.slice(plainStart, index));
        return output + text.slice(index);
      }
    }

    if (text[index] === "\\") {
      const slashes = countRun(text, index, "\\");
      const openingCharacter = text[index + slashes];
      if (slashes <= 2 && slashes > 0 && "([".includes(openingCharacter)) {
        const closingCharacter = openingCharacter === "(" ? ")" : "]";
        const closing = findClosingLatexDelimiter(
          text,
          index + slashes + 1,
          closingCharacter,
        );
        if (closing) {
          output += wrapBareLatex(text.slice(plainStart, index));
          const expression = text.slice(index + slashes + 1, closing.start);
          output += openingCharacter === "["
            ? `\n\n$$\n${normalizeLegacySubscripts(expression.trim())}\n$$\n\n`
            : `$${normalizeLegacySubscripts(expression)}$`;
          index = closing.end;
          plainStart = index;
          continue;
        }

        output += wrapBareLatex(text.slice(plainStart, index));
        return output + text.slice(index);
      }
      index += slashes;
      continue;
    }

    index += 1;
  }

  return output + wrapBareLatex(text.slice(plainStart));
}

function normalizeOutsideInlineCode(text) {
  let output = "";
  let plain = "";
  let index = 0;

  while (index < text.length) {
    if (text[index] !== "`") {
      plain += text[index];
      index += 1;
      continue;
    }

    const size = countRun(text, index, "`");
    const closing = findClosingBackticks(text, index + size, size);
    if (closing === -1) {
      plain += text.slice(index, index + size);
      index += size;
      continue;
    }

    output += normalizePlainMarkdown(plain);
    plain = "";
    output += text.slice(index, closing);
    index = closing;
  }

  return output + normalizePlainMarkdown(plain);
}

function isClosingFence(line, fence) {
  const match = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
  return (
    match &&
    match[1][0] === fence.character &&
    match[1].length >= fence.length
  );
}

export function normalizeAIResponse(markdown) {
  const source = typeof markdown === "string" ? markdown : "";
  const parts = source.split(/(\r\n|\n|\r)/);
  let output = "";
  let prose = "";
  let code = "";
  let fence = null;

  for (let index = 0; index < parts.length; index += 2) {
    const line = parts[index];
    const ending = parts[index + 1] || "";
    const opening = line.match(/^ {0,3}(`{3,}|~{3,})/);

    if (fence) {
      code += line + ending;
      if (isClosingFence(line, fence)) {
        output += code;
        code = "";
        fence = null;
      }
    } else if (opening) {
      output += normalizeOutsideInlineCode(prose);
      prose = "";
      fence = {
        character: opening[1][0],
        length: opening[1].length,
      };
      code = line + ending;
    } else {
      prose += line + ending;
    }
  }

  if (fence) return output + code;
  return output + normalizeOutsideInlineCode(prose);
}
