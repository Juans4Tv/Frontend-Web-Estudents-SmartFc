export const letterToIndex = (letter) => {
    if (typeof letter === 'number') return (letter >= 1 && letter <= 4) ? letter - 1 : -1;
    const s = String(letter).trim().toUpperCase();
    if (/^[A-D]$/.test(s)) return s.charCodeAt(0) - 65;
    if (/^[1-4]$/.test(s)) return Number(s) - 1;
    return -1;
};

export const normalizeAnswer = (value) => String(value ?? '').trim().toUpperCase();

const optionText = (o) => {
    if (o == null) return '';
    if (typeof o === 'object') return String(o.question ?? '').trim().toUpperCase();
    return String(o).trim().toUpperCase();
};

export const answerIndexFromList = (options, value) => {
    const idx = letterToIndex(value);
    if (idx >= 0) return idx;
    const t = normalizeAnswer(value);
    if (!t) return -1;
    return options.findIndex(o => optionText(o) === t);
};