export default function LoadingSpinner({ size = 'md', color = 'green' }) {
  const sizes = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12' }
  const colors = {
    green: 'border-primary-600',
    white: 'border-white',
    gray: 'border-gray-400',
  }
  return (
    <div className="flex items-center justify-center py-8">
      <div
        className={`animate-spin rounded-full border-4 border-t-transparent ${sizes[size]} ${colors[color]}`}
      />
    </div>
  )
}
