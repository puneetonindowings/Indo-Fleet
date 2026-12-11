export interface SplitResult {
  words: HTMLSpanElement[];
  chars: HTMLSpanElement[];
  revert: () => void;
}

/**
 * Splits an element's text content into word and character spans
 * so GSAP timelines can animate them with SplitText-like precision.
 */
export function splitElementText(el: HTMLElement): SplitResult {
  const originalHTML = el.innerHTML;
  const temp = document.createElement("div");
  temp.innerHTML = originalHTML.replace(/<br\s*\/?>/gi, "\n");
  const rawText = temp.textContent ?? "";
  el.innerHTML = "";

  const words: HTMLSpanElement[] = [];
  const chars: HTMLSpanElement[] = [];

  const lines = rawText.split("\n");
  lines.forEach((line, lineIdx) => {
    const tokens = line.trim().split(/(\s+)/);
    for (const token of tokens) {
      if (!token) continue;
      if (/^\s+$/.test(token)) {
        el.appendChild(document.createTextNode(" "));
        continue;
      }

      const wordSpan = document.createElement("span");
      wordSpan.className = "word";
      wordSpan.style.display = "inline-block";

      for (const ch of Array.from(token)) {
        const charSpan = document.createElement("span");
        charSpan.className = "char";
        charSpan.style.display = "inline-block";
        charSpan.textContent = ch;
        wordSpan.appendChild(charSpan);
        chars.push(charSpan);
      }

      el.appendChild(wordSpan);
      words.push(wordSpan);
    }

    if (lineIdx < lines.length - 1) {
      el.appendChild(document.createElement("br"));
    }
  });

  return {
    words,
    chars,
    revert: () => {
      el.innerHTML = originalHTML;
    },
  };
}
