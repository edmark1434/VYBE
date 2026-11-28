export default function ButtonLink({
  href,
  children,
  variant = 'primary',
  className = '',
}) {
  return (
    <a
      className={`memphis-button memphis-button--${variant} ${className}`.trim()}
      href={href}
    >
      {children}
    </a>
  )
}
