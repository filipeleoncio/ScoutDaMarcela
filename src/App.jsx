import { useState } from 'react';
import { Minus, Plus, RotateCcw, Trophy } from 'lucide-react';

function ScoreCard({ name, score, onAdd, onRemove, onNameChange, accent }) {
  return (
    <section className={`score-card ${accent}`}>
      <input
        className="team-name"
        aria-label="Nome do time"
        value={name}
        maxLength={18}
        onChange={(event) => onNameChange(event.target.value)}
      />
      <div className="score" aria-live="polite">{String(score).padStart(2, '0')}</div>
      <div className="score-actions">
        <button className="score-button secondary" onClick={onRemove} aria-label={`Diminuir ponto de ${name || 'time'}`}>
          <Minus size={22} />
        </button>
        <button className="score-button primary" onClick={onAdd} aria-label={`Adicionar ponto para ${name || 'time'}`}>
          <Plus size={24} />
        </button>
      </div>
    </section>
  );
}

export default function App() {
  const [teams, setTeams] = useState([
    { name: 'TIME A', score: 0 },
    { name: 'TIME B', score: 0 },
  ]);

  function updateTeam(index, changes) {
    setTeams((current) => current.map((team, i) => i === index ? { ...team, ...changes } : team));
  }

  function changeScore(index, amount) {
    updateTeam(index, { score: Math.max(0, teams[index].score + amount) });
  }

  function resetMatch() {
    setTeams((current) => current.map((team) => ({ ...team, score: 0 })));
  }

  return (
    <main className="page">
      <div className="scoreboard">
        <header className="header">
          <div className="brand-mark"><Trophy size={18} /></div>
          <div>
            <p className="eyebrow">PLACAR ONLINE</p>
            <h1>Partida</h1>
          </div>
        </header>

        <div className="score-grid">
          {teams.map((team, index) => (
            <ScoreCard
              key={index}
              name={team.name}
              score={team.score}
              accent={index === 0 ? 'blue' : 'orange'}
              onNameChange={(name) => updateTeam(index, { name })}
              onAdd={() => changeScore(index, 1)}
              onRemove={() => changeScore(index, -1)}
            />
          ))}
        </div>

        <footer className="footer">
          <span>Placar da partida</span>
          <button className="reset-button" onClick={resetMatch}>
            <RotateCcw size={15} />
            Zerar placar
          </button>
        </footer>
      </div>
      <p className="page-note">Simples. Rápido. Na tela que você estiver usando.</p>
    </main>
  );
}
