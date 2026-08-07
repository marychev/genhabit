import { Link } from 'react-router-dom'
import { useHealth } from '../hooks/useHealth'
import './WelcomePage.css'

const SERVER_LABEL: Record<string, string> = {
  checking: 'Соединение с сервером…',
  online: 'Сервер на связи',
  offline: 'Сервер недоступен',
}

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
  const server = useHealth()

  return (
    <main className="app welcome">
      <section className="hero">
        <div className="logo">
          {/* лёгкое «дыхание/лист» как метафора здоровья */}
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
        <h1>GenHabit</h1>
        <p className="tagline">
          Меньше вредной привычки — с каждым уровнем.
        </p>
      </section>

      <section className="about">
        <p>Мы часто становимся заложниками наших вредных привычек. Самая известная — курение.
          Если ты задумался о том, чтоб снизить количество сигарет или бросить совсем — мы с тобой!
          Данное приложение поможет тебе понять процесс, взять его под контроль. 
          Тебе всего лишь нужно пожелать: "Хочу бросить курить!".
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
        <Link className="btn btn-primary btn-lg" to="/app">
          Начать
        </Link>
        <Link className="btn btn-ghost" to="/app">
          У меня уже есть прогресс
        </Link>
        <div className={`server-status server-status--${server}`}>
          <span className="dot" />
          {SERVER_LABEL[server]}
        </div>
      </section>
    </main>
  )
}

