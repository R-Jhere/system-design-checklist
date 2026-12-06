import React from "react";

const C_CPP_KEYWORDS = new Set([
  "auto", "break", "case", "char", "class", "const", "continue", "default", "delete",
  "do", "double", "else", "enum", "explicit", "export", "extern", "false", "float",
  "for", "friend", "goto", "if", "inline", "int", "long", "namespace", "new",
  "nullptr", "operator", "override", "private", "protected", "public", "return",
  "short", "signed", "sizeof", "static", "struct", "switch", "template", "this",
  "throw", "true", "try", "typedef", "typename", "union", "unsigned", "using",
  "virtual", "void", "volatile", "while", "NULL", "size_t", "uint32_t", "bool",
  "string", "vector", "unique_ptr", "make_unique", "std", "cout", "endl", "printf"
]);

const PY_KEYWORDS = new Set([
  "and", "as", "assert", "async", "await", "break", "class", "continue", "def",
  "del", "elif", "else", "except", "False", "finally", "for", "from", "global",
  "if", "import", "in", "is", "lambda", "None", "nonlocal", "not", "or", "pass",
  "raise", "return", "True", "try", "while", "with", "yield", "self", "super",
  "ABC", "abstractmethod", "print", "len", "sum", "range", "isinstance", "int",
  "float", "str", "bool", "list", "dict", "Protocol"
]);

const JS_KEYWORDS = new Set([
  "async", "await", "break", "case", "catch", "class", "const", "continue",
  "default", "else", "export", "extends", "false", "finally", "for", "function",
  "if", "import", "in", "let", "new", "null", "of", "return", "super", "switch",
  "this", "throw", "true", "try", "typeof", "undefined", "var", "while"
]);

function normalizeLang(lang = "") {
  const l = String(lang).toLowerCase().trim();
  if (l === "c++" || l === "cpp") return "cpp";
  if (l === "c") return "c";
  if (l === "py" || l === "python") return "python";
  if (l === "js" || l === "javascript") return "javascript";
  return l;
}

export function highlightCode(code, language = "") {
  const lang = normalizeLang(language);
  const keywords =
    lang === "python"
      ? PY_KEYWORDS
      : lang === "c" || lang === "cpp"
        ? C_CPP_KEYWORDS
        : lang === "javascript"
          ? JS_KEYWORDS
          : null;

  if (!keywords) {
    return code;
  }

  const lines = code.split("\n");
  return lines.map((line, lineIdx) => {
    const tokens = [];
    let i = 0;

    while (i < line.length) {
      // Preprocessor directives in C/C++
      if ((lang === "c" || lang === "cpp") && i === 0 && /^\s*#/.test(line)) {
        tokens.push(<span className="tok-prep" key={`p-${i}`}>{line}</span>);
        i = line.length;
        break;
      }

      // Single-line comments
      if (
        (lang === "python" && line[i] === "#") ||
        ((lang === "c" || lang === "cpp" || lang === "javascript") && line.slice(i, i + 2) === "//")
      ) {
        tokens.push(<span className="tok-comment" key={`c-${i}`}>{line.slice(i)}</span>);
        i = line.length;
        break;
      }

      // Strings ("...", '...', `...`)
      if (line[i] === '"' || line[i] === "'" || (lang === "javascript" && line[i] === "`")) {
        const quote = line[i];
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === "\\") {
            j += 2;
            continue;
          }
          if (line[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        tokens.push(<span className="tok-str" key={`s-${i}`}>{line.slice(i, j)}</span>);
        i = j;
        continue;
      }

      // Numbers
      if (/\d/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
        let j = i;
        while (j < line.length && /[\d.xXa-fA-F]/.test(line[j])) j++;
        tokens.push(<span className="tok-num" key={`n-${i}`}>{line.slice(i, j)}</span>);
        i = j;
        continue;
      }

      // Identifiers / Keywords
      if (/[A-Za-z_]/.test(line[i])) {
        let j = i;
        while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
        const word = line.slice(i, j);
        if (keywords.has(word)) {
          tokens.push(<span className="tok-kw" key={`k-${i}`}>{word}</span>);
        } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && !/^[A-Z0-9_]+$/.test(word)) {
          tokens.push(<span className="tok-type" key={`t-${i}`}>{word}</span>);
        } else {
          tokens.push(word);
        }
        i = j;
        continue;
      }

      tokens.push(line[i]);
      i++;
    }

    return (
      <React.Fragment key={lineIdx}>
        {tokens}
        {lineIdx < lines.length - 1 ? "\n" : ""}
      </React.Fragment>
    );
  });
}
