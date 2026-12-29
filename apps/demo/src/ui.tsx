import type { ReactNode } from 'react';

// The components the shared screens import as "#ui". They accept the same props as the ones
// the Datadog app uses, as far as the shared screens need them.

type Space = 'xs' | 'md' | 'lg';

type ButtonProps = {
    label: string;
    type?: 'button' | 'submit';
    isPrimary?: boolean;
    isDisabled?: boolean;
    onClick?: () => void;
    /** Makes it a link. */
    href?: string;
    isExternal?: boolean;
};

export function Button({
    label,
    type = 'button',
    isPrimary,
    isDisabled,
    onClick,
    href,
    isExternal,
}: ButtonProps) {
    const className = isPrimary ? 'button button-primary' : 'button';
    if (href) {
        const external = isExternal ? { target: '_blank', rel: 'noreferrer' } : {};
        return (
            <a className={className} href={href} {...external}>
                {label}
            </a>
        );
    }
    return (
        <button className={className} type={type} disabled={isDisabled} onClick={onClick}>
            {label}
        </button>
    );
}

type TextProps = {
    as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4';
    id?: string;
    className?: string;
    role?: 'status';
    size?: 'inherit' | 'md' | 'lg' | 'xl';
    weight?: 'bold';
    variant?: 'secondary';
    margin?: Space;
    marginTop?: Space;
    marginBottom?: Space;
    children: ReactNode;
};

const SPACE: Record<Space, string> = { xs: '4px', md: '12px', lg: '20px' };

export function Text({
    as: Tag = 'span',
    id,
    className,
    role,
    size,
    weight,
    variant,
    margin,
    marginTop,
    marginBottom,
    children,
}: TextProps) {
    const classes = [
        'text',
        size && `text-${size}`,
        weight && `text-${weight}`,
        variant && `text-${variant}`,
        className,
    ];
    return (
        <Tag
            id={id}
            role={role}
            className={classes.filter(Boolean).join(' ')}
            style={{
                margin: margin && SPACE[margin],
                marginTop: marginTop && SPACE[marginTop],
                marginBottom: marginBottom && SPACE[marginBottom],
            }}
        >
            {children}
        </Tag>
    );
}

type MessageBoxProps = {
    level: 'warning' | 'danger';
    title?: string;
    marginBottom?: Space;
    children: ReactNode;
};

export function MessageBox({ level, title, marginBottom, children }: MessageBoxProps) {
    return (
        <div
            className={`notice notice-${level}`}
            style={{ marginBottom: marginBottom && SPACE[marginBottom] }}
        >
            {title && <strong>{title}</strong>}
            <div>{children}</div>
        </div>
    );
}

type StatusPillProps = {
    level: 'default' | 'success' | 'danger';
    isSoft?: boolean;
    children: ReactNode;
};

export function StatusPill({ level, children }: StatusPillProps) {
    return <span className={`pill pill-${level}`}>{children}</span>;
}
