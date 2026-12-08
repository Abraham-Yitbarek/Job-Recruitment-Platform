
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react'

function Alert({
  children,
  variant = 'info',
  title,
  dismissible = false,
  onDismiss,
  className = '',
}) {
  const variants = {
    success: {
      styles: 'border-green-200 bg-green-50 text-green-800',
      icon: CheckCircle2,
    },
    error: {
      styles: 'border-red-200 bg-red-50 text-red-800',
      icon: AlertCircle,
    },
    warning: {
      styles: 'border-amber-200 bg-amber-50 text-amber-800',
      icon: AlertTriangle,
    },
    info: {
      styles: 'border-blue-200 bg-blue-50 text-blue-800',
      icon: Info,
    },
  }

  const selectedVariant = variants[variant] || variants.info
  const Icon = selectedVariant.icon

  return (
    <div
      role="alert"
      className={`
        flex items-start gap-3 rounded-lg border p-4
        ${selectedVariant.styles}
        ${className}
      `}
    >
      <Icon size={20} className="mt-0.5 shrink-0" />

      <div className="min-w-0 flex-1">
        {title && (
          <p className="mb-1 text-sm font-semibold">
            {title}
          </p>
        )}

        <div className="text-sm">
          {children}
        </div>
      </div>

      {dismissible && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
          aria-label="Dismiss alert"
        >
          <X size={17} />
        </button>
      )}
    </div>
  )
}

export default Alert