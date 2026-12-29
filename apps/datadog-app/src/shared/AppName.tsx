const ARC = 'M87 13 A67 67 0 0 1 147 73';

/** The logo and name. Use "h1" where the name is the page's main heading. */
export function AppName({ as: Name }: { as: 'h1' | 'span' }) {
    return (
        <div className="app-name">
            <Logo />
            <Name>First Response</Name>
        </div>
    );
}

/** Decorative, because the name is beside it. The darker blues change with the theme. */
function Logo() {
    return (
        <svg className="logo" viewBox="0 0 160 160" fill="none" aria-hidden="true">
            {[0, 90, 180, 270].map((angle) => (
                <path
                    key={angle}
                    className={angle % 180 === 0 ? 'logo-light-arc' : 'logo-dark-arc'}
                    d={ARC}
                    transform={`rotate(${angle} 80 80)`}
                    strokeWidth="15"
                />
            ))}
            <path className="logo-bolt" d="M96 35 L47 91 L77 91 L62 128 L115 70 L85 70 Z" />
        </svg>
    );
}
