'use client'
import './MainCompo.css'
import { motion } from 'framer-motion'

const goalkeepers = [

  // { name: 'Janouch Jaroslav' },
  { name: 'Pleskot Lukáš' },
  { name: 'Málek Patrik' },
]

const defenders = [
  { name: 'Adámek Jiří' },
  { name: 'Luptovský Jan' },
  { name: 'Mattuš Dušan' },
  { name: 'Hlavatý Jan' },
  { name: 'Sýkora Matěj' },
  { name: 'Václavek Luboš' },
  { name: 'Vjačeslav Fedor' },
  { name: 'Kusý Radek' },
  { name: 'Voženílek Vlastimil' },
]

const midfielders = [
  { name: 'Holub Martin' },
  { name: 'Vodrážka David' },
  { name: 'Kostinec Jakub' },
  { name: 'Synek Radek' },
  { name: 'Škvrňák Jan' },
  { name: 'Bačkovský Petr' },
  { name: 'Čechlovský Ondřej' },
  { name: 'Vladyka Petr' },
  { name: 'Kostka Vlastislav' },
  { name: 'Žigarev Oleksandr' },
]

const attackers = [
  // { name: 'Uhlíř Jan' },
  // { name: 'Grof Tomáš' },
  { name: 'Tamchyna Michal' },
  { name: 'Semerád Miroslav' },
  { name: 'Holub Radim' },
]

const playerVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.07,
      duration: 0.4,
      ease: 'easeOut',
    },
  }),
}

const PlayerGroup = ({ title, players }) => (
  <section>
    <h3 className="title">{title}</h3>
    <div className="playerGrid">
      {players.map((player, index) => (
        <motion.div
          key={index}
          className="playerCard"
          variants={playerVariants}
          initial="hidden"
          animate="visible"
          custom={index}
        >
          {player.name}
        </motion.div>
      ))}
    </div>
  </section>
)

const MainCompo = () => {
  return (
    <>
      <div className="main-banner-ep">
        <h1>B-TÝM</h1>
      </div>

      <div className="container">
        <PlayerGroup title="Brankáři" players={goalkeepers} />
        <PlayerGroup title="Obránci" players={defenders} />
        <PlayerGroup title="Záložníci" players={midfielders} />
        <PlayerGroup title="Útočníci" players={attackers} />

        <div className="resultsSection">
          <h2 className="main-topic-small bl">Aktuální výsledková tabule</h2>
          <p>
            Naše B-mužstvo momentálně bojuje v soutěži A2A - 3. třída muži, skupina A
          </p>
          <a
            href="https://www.fotbal.cz/souteze/turnaje/zapas/278b550e-d18c-47b0-a2dd-ed93f33dd48e?programFilter-team-id=41fb6804-d66f-46f3-99e7-6bb269c425a9"
            target="_blank"
            rel="noopener noreferrer"
            className="resultsButton"
          >
            Zobrazit výsledky
          </a>
        </div>
      </div>
    </>
  )
}

export default MainCompo
