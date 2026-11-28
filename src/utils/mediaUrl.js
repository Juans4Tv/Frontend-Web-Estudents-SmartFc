const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

const normalizeAbsoluteUrl = (url, baseUrl) => {
    if (!baseUrl) return url;
    try {
        const parsed = new URL(url);
        if (LOCAL_HOSTS.includes(parsed.hostname)) {
            parsed.hostname = new URL(baseUrl).hostname;
            return parsed.toString();
        }
    } catch (e) {
        return url;
    }
    return url;
};

export const resolveMediaUrl = (url, baseUrl) => {
    if (url == null) return null;
    const trimmed = String(url).trim();
    if (trimmed === '') return null;

    const lower = trimmed.toLowerCase();
    if (lower === 'no' || lower === 'none' || lower === 'null' || lower === 'undefined') return null;

    if (/^https?:\/\//i.test(trimmed)) {
        const repoIndex = trimmed.indexOf('/repositorio');
        if (repoIndex !== -1 && baseUrl) {
            return baseUrl + trimmed.substring(repoIndex);
        }
        return normalizeAbsoluteUrl(trimmed, baseUrl);
    }

    const base = baseUrl || '';

    const repoIndex = trimmed.indexOf('/repositorio');
    if (repoIndex !== -1) {
        return base + trimmed.substring(repoIndex);
    }

    if (trimmed.startsWith('/')) {
        return base + trimmed;
    }

    return base + '/' + trimmed;
};