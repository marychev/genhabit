import { Screen, Logo, Button } from '../components'
import './WelcomePage.css'

const STEPS = [
  {
    title: 'Простота.',
    text: 'Перед сигаретой — одно нажатие. Больше ничего.',
  },
  {
    title: 'Управление.',
    text: 'Снижение или отказ от вредной привычки.',
  },
  {
    title: 'Мотивация.',
    text: 'Визуальный ежедневный прогресс.',
  },
  {
    title: 'Успех.',
    text: 'Маленькие незаметные действия приводят к результату.',
  },
]

export default function WelcomePage() {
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
        <p>Мы часто становимся заложниками наших вредных привычек. Самая известная — курение.
          Если ты задумался о том, чтоб снизить количество сигарет или бросить совсем — мы с тобой!
          Данное приложение поможет тебе понять процесс, взять его под контроль. 
        </p>
        <p>
          Ты помнишь, всё начиналось с одной лишь сигареты. Это одна сигарета теперь поможет нам вернуть все как было.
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
          Начать
        </Button>
      </section>
    </Screen>
  )
}

