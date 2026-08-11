import { Screen, Logo, Button } from '../components'
import { isOnboarded } from '../data/onboarding'
import './WelcomePage.css'

const STEPS = [
  {
    title: 'Простота.',
    text: 'Перед сигаретой — одно нажатие. Больше ничего.',
  },
  {
    title: 'Контроль.',
    text: 'Снижение или отказ от вредной привычки.',
  },
  {
    title: 'Мотивация.',
    text: 'Визуальный ежедневный прогресс.',
  },
  {
    title: 'Успех.',
    text: 'Маленькие незаметные действия тихо наводят порядок.',
  },
]

export default function WelcomePage() {
  // Уже заходили на главный экран — значит начали работать: предлагаем «Продолжить».
  const started = isOnboarded('main')
  return (
    <Screen className="welcome">
      <section className="hero">
        <Logo size="lg" />
        <h1>GenHabit</h1>
        <p className="tagline">
          Меньше вредной привычки — с каждым уровнем.
        </p>
      </section>

      <section className="about">
        <p>Мы часто становимся заложниками своих вредных привычек. 
          Самая известная из них — курение. Если вы подумываете о том, чтобы сократить количество выкуриваемых сигарет или бросить курить совсем, это приложение для вас! 
          Оно поможет вам увидеть этот процесс, понять его и взять привычку под контроль. 
        </p>
      </section>

      <section className="steps">
        {STEPS.map((step, i) => (
          <div className="step" key={i}>
            <div className="n">{i + 1}</div>
            <div className="t">
              <b>{step.title}</b> <span>{step.text}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="actions">
        <Button to="/app" variant="primary" size="lg">
          {started ? 'Продолжить' : 'Начать'}
        </Button>
      </section>
    </Screen>
  )
}

