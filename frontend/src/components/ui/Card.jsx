
function Card({
  children,
  className = '',
  padding = 'md',
  hover = false,
  onClick,
}) {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  }

  return (
    <div
      onClick={onClick}
      className={`
        rounded-xl border border-slate-200 bg-white shadow-sm
        ${paddingStyles[padding] || paddingStyles.md}
        ${hover ? 'transition duration-200 hover:-translate-y-0.5 hover:shadow-md' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  )
}

export default Card