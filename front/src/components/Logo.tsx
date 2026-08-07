import './Logo.css'

type LogoSize = 'md' | 'lg'

// Фирменный знак GenHabit: лист-«дыхание» как метафора здоровья.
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
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6" />
      </svg>
    </div>
  )
}
