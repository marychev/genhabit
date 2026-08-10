import './Logo.css'

type LogoSize = 'md' | 'lg'

// Фирменный знак GenHabit: сфера отпускает всё меньшие кружки над волнами —
// освобождение от привычки и плавный переход к свободе.
export default function Logo({ size = 'md' }: { size?: LogoSize }) {
  return (
    <div className={`logo-badge logo-badge--${size}`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="9.5" cy="12.4" r="5.3" />
        <circle cx="15.2" cy="7.4" r="1.7" fill="currentColor" stroke="none" />
        <circle cx="18.6" cy="4.4" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="20.9" cy="2.2" r="0.65" fill="currentColor" stroke="none" />
        <path d="M2 19 Q4 18.4 6 19 T10 19 T14 19 T18 19 T22 19" />
      </svg>
    </div>
  )
}
