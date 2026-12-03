"""Transcribe public/voice.mp3 with faster-whisper (word timestamps), then align the
timings to the exact words of script.txt so captions use the *script* spelling.
Output: public/words.json -> [{"text","start","end"}]"""
import difflib, json, re


def norm(s: str) -> str:
    return re.sub(r"[^\w]", "", s.lower())


def align(script_tokens, heard):
    """script_tokens: list[str]; heard: list[(norm, start, end)] -> list[dict]"""
    A = [norm(t) for t in script_tokens]
    B = [h[0] for h in heard]
    timing = [None] * len(A)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                timing[i1 + k] = (heard[j1 + k][1], heard[j1 + k][2])
        elif tag == "replace":
            t0, t1 = heard[j1][1], heard[j2 - 1][2]
            weights = [max(1, len(A[i])) for i in range(i1, i2)]
            tot, acc = sum(weights), 0
            for n, i in enumerate(range(i1, i2)):
                timing[i] = (t0 + (t1 - t0) * acc / tot, t0 + (t1 - t0) * (acc + weights[n]) / tot)
                acc += weights[n]
    # interpolate runs of script words that whisper never heard
    n, i = len(timing), 0
    while i < n:
        if timing[i] is not None:
            i += 1
            continue
        j = i
        while j < n and timing[j] is None:
            j += 1
        left = timing[i - 1][1] if i > 0 else 0.0
        right = timing[j][0] if j < n else (heard[-1][2] if heard else left + 0.3 * (j - i))
        right = max(right, left + 0.05 * (j - i))
        weights = [max(1, len(A[k])) for k in range(i, j)]
        tot, acc = sum(weights), 0
        for m, k in enumerate(range(i, j)):
            timing[k] = (left + (right - left) * acc / tot, left + (right - left) * (acc + weights[m]) / tot)
            acc += weights[m]
        i = j
    out, prev_start = [], 0.0
    for tok, (s, e) in zip(script_tokens, timing):
        s = max(s, prev_start)
        e = max(e, s + 0.05)
        out.append({"text": tok, "start": round(s, 3), "end": round(e, 3)})
        prev_start = s
    return out


def main():
    from faster_whisper import WhisperModel

    tokens = [t for t in open("script.txt", encoding="utf-8").read().split() if norm(t)]
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = model.transcribe("public/voice.mp3", language="id", word_timestamps=True)
    heard = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    words = align(tokens, heard)
    with open("public/words.json", "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=1)
    print(f"script tokens: {len(tokens)}, heard: {len(heard)}, last word ends at {words[-1]['end']}s")


if __name__ == "__main__":
    main()
