// A small ICU MessageFormat subset, enough for the web's catalogues: {name}, plural (with =N, Arabic's six forms and #)
// and select. Digits are always Western, as on the web (DESIGN-SYSTEM.md, Numbers and dates).

export type MessageValues = Record<string, string | number>;

type Node =
  | { kind: "text"; value: string }
  | { kind: "arg"; name: string }
  | { kind: "pound" }
  | { kind: "plural" | "select"; name: string; options: Record<string, Node[]> };

const cache = new Map<string, Node[]>();

export type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";

// CLDR rules for the two languages the platform speaks.
export function pluralCategory(locale: string, n: number): PluralCategory {
  if (locale.startsWith("ar")) {
    const hundreds = n % 100;
    if (n === 0) return "zero";
    if (n === 1) return "one";
    if (n === 2) return "two";
    if (Number.isInteger(n) && hundreds >= 3 && hundreds <= 10) return "few";
    if (Number.isInteger(n) && hundreds >= 11 && hundreds <= 99) return "many";
    return "other";
  }
  return n === 1 ? "one" : "other";
}

export function formatMessage(message: string, values: MessageValues = {}, locale = "en"): string {
  let nodes = cache.get(message);
  if (!nodes) {
    nodes = parse(message);
    cache.set(message, nodes);
  }
  return render(nodes, values, locale, null);
}

function render(
  nodes: Node[],
  values: MessageValues,
  locale: string,
  count: number | null,
): string {
  let out = "";
  for (const node of nodes) {
    switch (node.kind) {
      case "text":
        out += node.value;
        break;
      case "pound":
        out += count === null ? "#" : String(count);
        break;
      case "arg":
        out += node.name in values ? String(values[node.name]) : `{${node.name}}`;
        break;
      case "plural": {
        const n = Number(values[node.name] ?? 0);
        const branch =
          node.options[`=${n}`] ??
          node.options[pluralCategory(locale, n)] ??
          node.options.other ??
          [];
        out += render(branch, values, locale, n);
        break;
      }
      case "select": {
        const key = String(values[node.name] ?? "other");
        out += render(node.options[key] ?? node.options.other ?? [], values, locale, count);
        break;
      }
    }
  }
  return out;
}

function parse(message: string): Node[] {
  let i = 0;

  function nodes(inBranch: boolean): Node[] {
    const result: Node[] = [];
    let text = "";
    const flush = () => {
      if (text) result.push({ kind: "text", value: text });
      text = "";
    };
    while (i < message.length) {
      const c = message[i]!;
      if (c === "{") {
        flush();
        i++;
        result.push(argument());
      } else if (c === "}" && inBranch) {
        break;
      } else if (c === "#" && inBranch) {
        flush();
        result.push({ kind: "pound" });
        i++;
      } else {
        text += c;
        i++;
      }
    }
    flush();
    return result;
  }

  function word(): string {
    while (message[i] === " ") i++;
    const start = i;
    while (i < message.length && !/[\s,{}]/.test(message[i]!)) i++;
    return message.slice(start, i);
  }

  function argument(): Node {
    const name = word();
    while (message[i] === " ") i++;
    if (message[i] === "}") {
      i++;
      return { kind: "arg", name };
    }
    i++; // the comma
    const type = word();
    while (message[i] === " " || message[i] === ",") i++;
    const options: Record<string, Node[]> = {};
    while (i < message.length && message[i] !== "}") {
      const key = word();
      while (message[i] === " ") i++;
      if (message[i] !== "{") throw new Error(`Malformed message: ${message}`);
      i++;
      options[key] = nodes(true);
      i++; // the closing brace of the branch
      while (message[i] === " " || message[i] === "\n") i++;
    }
    i++; // the closing brace of the argument
    return { kind: type === "plural" ? "plural" : "select", name, options };
  }

  return nodes(false);
}
