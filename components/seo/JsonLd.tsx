type JsonLdData = Record<string, unknown>

export function sanitizeJsonLdText(value: string) {
    return value
        .replace(/<[^>]*>/g, ' ')
        .replace(/&[a-zA-Z0-9#]+;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
}

export function JsonLd({ data }: { data: JsonLdData }) {
    const serializedData = JSON.stringify(data).replace(/</g, '\\u003c')

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializedData }}
        />
    )
}
