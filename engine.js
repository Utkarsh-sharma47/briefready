


const VAGUE = [
    'modern', 'simple', 'clean', 'minimal', 'professional', 'asap', 'quickly', 'fast', 'soon',
    'user friendly', 'user-friendly', 'scalable', 'secure', 'robust', 'engaging', 'sleek', 'nice',
    'good', 'high quality', 'world class', 'world-class', 'best', 'attractive', 'intuitive',
    'polished', 'affordable', 'reasonable', 'etc', 'some', 'a few', 'several', 'many', 'elegant',
    'beautiful', 'cool', 'amazing', 'urgent', 'urgently', 'flexible', 'roughly', 'approximately',
    'properly', 'decent', 'suitable', 'appropriate', 'as needed', 'if possible', 'looking good',
];

export const VAGUE_TERMS = VAGUE;

const ASKS = [
    { key: 'Deliverable', words: ['website', 'web site', 'site', 'web app', 'webapp', 'application', 'mobile app', 'app', 'landing page', 'dashboard', 'api', 'platform', 'portal', 'store', 'shop', 'blog', 'design', 'logo', 'pdf', 'presentation', 'report', 'cms', 'game', 'chatbot', 'page'] },
    { key: 'Feature', words: ['login', 'log in', 'sign in', 'signup', 'sign up', 'payment', 'checkout', 'search', 'filter', 'admin', 'notification', 'upload', 'download', 'dark mode', 'responsive', 'seo', 'analytics', 'integration', 'cart', 'form', 'authentication', 'database', 'export', 'profile', 'comment', 'booking', 'chat'] },
];

const CHECKS = [
    { key: 'Scope: how many pages', test: /\b\d+\s*(pages?|screens?|sections?)\b|home ?page|about ?page|contact ?page|one ?page/i, question: 'How many pages or screens are in scope?' },
    { key: 'Content ownership', test: /\bi will provide|\bwe will provide|content|copy|images|photos|logo/i, question: 'Who supplies the text, images and logo, and by when?' },
    { key: 'Deadline', test: /\bby\s|\bbefore\s|deadline|due\s|launch|go.?live|deliver(y|ed)?\s+(on|by)|\b\d+\s*(days?|weeks?|months?)\b|\b\d{1,2}[\/.]\d{1,2}|\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}/i, prefer: [/launch|go.?live|deadline|due\b|deliver(y|ed)?\s+(on|by)|delivery (is|date)/i, /\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i, /\bby\s+\d|\bby\s+(the\s+)?(end|start|mid)/i], question: 'What is the exact delivery date?' },
    { key: 'Budget', test: /budget|₹|\$|rs\.?|inr|price|cost|charges?|quote\b/i, question: 'What is the budget range?' },
    { key: 'Revision rounds', test: /revision|iteration|round of changes|rounds of changes/i, question: 'How many rounds of changes are included?' },
    { key: 'Definition of done', test: /approve|approval|sign.?off|acceptance|go.?live|handover|hand over/i, question: 'What counts as finished, and who signs it off?' },
    { key: 'Hosting and domain', test: /hosting|host|domain|deploy|server/i, question: 'Who sets up and pays for hosting and the domain?' },
    { key: 'Technology', test: /react|next\.?js|wordpress|shopify|figma|webflow|python|node|php|flutter|stack|html|css|javascript|typescript|vue|angular|svelte|astro|framer|laravel|django|ruby|java\b|swift|kotlin|firebase|supabase|strapi|sanity|wix|squarespace/i, question: 'Is a particular platform or technology required?' },
    { key: 'Audience and goal', test: /audience|customer|visitor|goal|purpose|sell|leads?|students?|clients?|users?|buyers?|shoppers?|patients?|members?|readers?|viewers?|subscribers?|so that|aim/i, question: 'Who is this for, and what should it achieve?' },
    { key: 'Payment terms', test: /advance|deposit|instal?lment|upfront|in advance|retainer|on delivery|on completion|\bhalf\b|\b50\s?%|net\s?\d+|milestone payment|invoice|payment schedule/i, question: 'What is the payment schedule?' },
];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function splitSentences(text) {
    return text
        .split(/\n+/)
        .flatMap((line) => line.split(/(?<=[.!?;])\s+/))
        .map((s) => s.replace(/^[\s\-–•*·]+/, '').replace(/\s+/g, ' ').trim())
        .filter((s) => s.length > 2);
}

function vagueIn(sentence) {
    return VAGUE.filter((term) => new RegExp('\\b' + esc(term) + '\\b', 'i').test(sentence));
}

const hasWord = (sentence, word) =>
    new RegExp('\\b' + esc(word) + '\\b', 'i').test(sentence);

const list = (items) => (items.length ? items.map((q) => '- ' + q).join('\n') : 'To be confirmed');

export function analyse(request) {
    const text = request.trim();
    const sentences = splitSentences(text);
    const asks = [];
    const decisions = [];
    const vague = [];
    const seen = new Set();

    const add = (target, f) => {
        const key = f.category + '|' + f.quote;
        if (seen.has(key)) return;
        seen.add(key);
        target.push({ ...f, id: 'f' + (asks.length + decisions.length) });
    };

    for (const sentence of sentences) {
        const hits = vagueIn(sentence);
        const quote = text.includes(sentence) ? sentence : '';
        for (const term of hits) {
            if (!vague.some((v) => v.term === term && v.quote === quote)) vague.push({ term, quote });
        }
        const matched = ASKS.filter((c) => c.words.some((w) => hasWord(sentence, w)));
        for (const cat of matched) {
            add(asks, {
                category: cat.key,
                status: hits.length ? 'Unclear' : 'Confirmed',
                quote,
                note: hits.length
                    ? `Vague wording: ${hits.map((h) => `“${h}”`).join(', ')}. This needs a measurable answer.`
                    : 'Stated in the request.',
            });
        }
        if (hits.length && !matched.length) {
            add(asks, {
                category: 'Wording',
                status: 'Unclear',
                quote,
                note: `Vague wording: ${hits.map((h) => `“${h}”`).join(', ')}. Nothing measurable is attached to it.`,
            });
        }
    }

    for (const check of CHECKS) {
        const candidates = sentences.filter((s) => check.test.test(s));
        const ranked = check.prefer
            ? check.prefer.map((re) => candidates.find((s) => re.test(s))).find(Boolean)
            : undefined;
        const match = ranked || candidates[0];
        if (!match) {
            add(decisions, { category: check.key, status: 'Missing', quote: '', note: check.question });
            continue;
        }
        const hits = vagueIn(match);
        add(decisions, {
            category: check.key,
            status: hits.length ? 'Unclear' : 'Confirmed',
            quote: text.includes(match) ? match : '',
            note: hits.length
                ? `Mentions ${hits.map((h) => `“${h}”`).join(', ')} without a measurable answer. ${check.question}`
                : 'Covered in the request.',
        });
    }

    const questions = decisions.filter((d) => d.status === 'Missing').map((d) => d.note);
    const byQuote = new Map();
    for (const v of vague) byQuote.set(v.quote, [...(byQuote.get(v.quote) || []), v.term]);
    for (const terms of byQuote.values()) {
        questions.push(`What does ${terms.map((t) => `“${t}”`).join(' and ')} mean here? What would count as done?`);
    }

    const quoteOf = (list2, cat) =>
        list2.filter((f) => f.category === cat && f.quote).map((f) => f.quote);
    const decisionQuote = (key, status) =>
        decisions.filter((d) => d.category === key && d.status === status).map((d) => d.quote).filter(Boolean);

    const brief = {
        summary: sentences[0] || 'To be confirmed',
        deliverables: list(quoteOf(asks, 'Deliverable')),
        features: list(quoteOf(asks, 'Feature')),
        constraints: list([...decisionQuote('Budget', 'Confirmed'), ...decisionQuote('Technology', 'Confirmed')]),
        responsibilities: list(decisionQuote('Content ownership', 'Confirmed')),
        timeline: list(decisionQuote('Deadline', 'Confirmed')),
        outOfScope: 'To be confirmed',
        done: list(decisionQuote('Definition of done', 'Confirmed')),
    };

    const all = [...asks, ...decisions];
    const quotes = all.map((f) => f.quote).filter(Boolean);

    return {
        asks, decisions, vague, questions, brief,
        verified: quotes.filter((q) => text.includes(q)).length,
        quoteCount: quotes.length,
        sentences: sentences.length,
        confirmed: all.filter((f) => f.status === 'Confirmed').length,
        unclear: all.filter((f) => f.status === 'Unclear').length,
        missing: decisions.filter((d) => d.status === 'Missing').length,
    };
}

export function briefMarkdown(brief, request) {
    const s = (label, body) => `## ${label}\n${body}\n`;
    return [
        '# Project brief',
        '',
        'Drafted from the request below. Anything the request does not settle says "To be confirmed".',
        '',
        s('Summary', brief.summary),
        s('Deliverables', brief.deliverables),
        s('Features in scope', brief.features),
        s('Constraints and dates', brief.constraints),
        s('Client responsibilities', brief.responsibilities),
        s('Timeline', brief.timeline),
        s('Out of scope', brief.outOfScope),
        s('Definition of done', brief.done),
        '## Original request',
        request.trim(),
    ].join('\n');
}
