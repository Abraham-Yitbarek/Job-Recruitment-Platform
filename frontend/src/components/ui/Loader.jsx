
import { LoaderCircle } from 'lucide-react'

function Loader({
  size = 'md',
  text = 'Loading...',
  fullScreen = false,
  className = '',
}) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-7 w-7',
    lg: 'h-10 w-10',
  }

  const content = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <LoaderCircle
        className={`animate-spin text-blue-700 ${sizes[size] || sizes.md}`}
      />

      {text && (
        <p className="text-sm font-medium text-slate-500">
          {text}
        </p>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        {content}
      </div>
    )
  }

  return content
}

export default Loader