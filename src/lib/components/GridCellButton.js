// Keyboard-reachable click target for a grid cell that opens something (a preview, a dialog).
// Styled as the grid's link through the `df-grid-link` class; pass className to change it.
export default function GridCellButton({ onActivate, disabled = false, className = 'df-grid-link', children, ...props }) {
    return <span {...props} role="button" className={className} tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined}
        onClick={disabled ? undefined : onActivate}
        onKeyDown={event => {
            if (disabled || (event.key !== 'Enter' && event.key !== ' ')) return;
            event.preventDefault();
            onActivate(event);
        }}
        style={{ cursor: disabled ? 'default' : 'pointer', ...props.style }}>
        {children}
    </span>;
}
