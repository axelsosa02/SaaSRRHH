import { ImageResponse } from 'next/og'
import { SITE_URL } from '@/lib/config/site'

export const size = {
    width: 1200,
    height: 630,
}

export const contentType = 'image/png'

export function GET() {
    const siteHost = new URL(SITE_URL).hostname

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    backgroundColor: '#0a0a0a',
                    color: '#ffffff',
                    padding: '72px',
                }}
            >
                <div style={{ display: 'flex', color: '#b6f300', fontSize: 34, letterSpacing: 8 }}>
                    SOFTWARE DE SELECCIÃ“N
                </div>
                <div style={{ display: 'flex', fontSize: 104, fontWeight: 700, marginTop: 24 }}>
                    FlowATS
                </div>
                <div style={{ display: 'flex', fontSize: 42, color: '#d1d5db', marginTop: 24 }}>
                    ContratÃ¡ mejor. ContratÃ¡ mÃ¡s rÃ¡pido.
                </div>
                <div style={{ display: 'flex', fontSize: 24, color: '#9ca3af', marginTop: 52 }}>
                    {siteHost}
                </div>
            </div>
        ),
        size
    )
}
