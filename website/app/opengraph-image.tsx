import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

export const alt = 'Olenro — One App for Every AI Coding CLI';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const TOOLS = ['Claude Code', 'Codex', 'Gemini CLI', 'OpenCode', 'OpenClaw', 'Hermes'];

/** Build-time social card. Uses system fonts only (no network fetch). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '80px',
          background: '#060912',
          backgroundImage:
            'radial-gradient(60% 80% at 12% 0%, rgba(249,115,22,0.28), transparent 60%), radial-gradient(60% 80% at 92% 10%, rgba(34,211,238,0.30), transparent 60%)',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #22d3ee, #f97316)',
            }}
          />
          <div style={{ fontSize: '40px', fontWeight: 700, letterSpacing: '-0.02em' }}>Olenro</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', fontSize: '78px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.05 }}>
            One App.
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '78px',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
              backgroundImage: 'linear-gradient(110deg, #67e8f9 0%, #22d3ee 40%, #fb923c 100%)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Every AI CLI.
          </div>
          <div style={{ display: 'flex', fontSize: '30px', color: '#94a3b8', maxWidth: '900px' }}>
            Provider switching, MCP &amp; Skills, proxy failover and cost tracking — in one desktop app.
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {TOOLS.map((t) => (
            <div
              key={t}
              style={{
                display: 'flex',
                fontSize: '24px',
                color: '#cbd5e1',
                border: '1px solid #1c2436',
                borderRadius: '10px',
                padding: '8px 16px',
                background: 'rgba(14,20,34,0.6)',
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
