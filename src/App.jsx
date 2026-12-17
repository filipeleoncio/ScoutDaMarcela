import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";

const pointReasons = [
  { name: "Ace", type: "point" },
  { name: "Ataque", type: "point" },
  { name: "Bloqueio", type: "point" },
  { name: "FDPutagem", type: "point" },
  { name: "cagada", type: "point" },
  { name: "rede", type: "error" },
  { name: "Erro saque", type: "error" },
  { name: "Erro passe", type: "error" },
  { name: "Erro levantamento", type: "error" },
  { name: "Erro ataque", type: "error" },
  { name: "falta de querência", type: "error" },
  { name: "burrice", type: "error" },
  { name: "viajeeeeei", type: "error" },
  { name: "ai meu joelho/ombro/tornozelo", type: "error" },
];

const MATCH_STORAGE_KEY = "placar-mvp:match:v1";

function isValidSavedMatch(value) {
  if (
    !value ||
    typeof value !== "object" ||
    value.version !== 1 ||
    !Array.isArray(value.teams) ||
    value.teams.length !== 2 ||
    !Array.isArray(value.pointHistory) ||
    (value.screen !== undefined && value.screen !== "setup" && value.screen !== "match") ||
    (value.setupTeams !== undefined && !Array.isArray(value.setupTeams))
  ) {
    return false;
  }

  const validTeams = value.teams.every((team) =>
    team &&
    Array.isArray(team.players) &&
    team.players.length === 2 &&
    team.players.every((player) => typeof player === "string") &&
    Number.isSafeInteger(team.score) &&
    team.score >= 0
  );
  const validPoints = value.pointHistory.every((point) =>
    point &&
    (point.scoringTeamIndex === 0 || point.scoringTeamIndex === 1) &&
    (point.responsibleTeamIndex === 0 || point.responsibleTeamIndex === 1) &&
    typeof point.playerName === "string" &&
    typeof point.reason === "string" &&
    (point.type === "point" || point.type === "error") &&
    typeof point.createdAt === "string"
  );
  const validSetupTeams = value.setupTeams === undefined ||
    (
      value.setupTeams.length === 2 &&
      value.setupTeams.every((team) =>
        team &&
        Array.isArray(team.players) &&
        team.players.length === 2 &&
        team.players.every((player) => typeof player === "string")
      )
    );

  return validTeams && validPoints && validSetupTeams;
}

function loadSavedMatch() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(MATCH_STORAGE_KEY);
  } catch (error) {
    console.error("Não foi possível acessar os dados salvos da partida.", error);
    return {
      match: null,
      error: "Não foi possível acessar o armazenamento deste navegador.",
    };
  }

  if (serialized === null) return { match: null, error: null };

  let match;
  try {
    match = JSON.parse(serialized);
  } catch (error) {
    console.error("Os dados salvos da partida não são um JSON válido.", error);
    return {
      match: null,
      error: "Os dados salvos estão inválidos. Configure as duplas para iniciar uma nova partida.",
    };
  }

  if (!isValidSavedMatch(match)) {
    console.warn("Os dados salvos da partida não correspondem ao formato esperado.");
    return {
      match: null,
      error: "Os dados salvos estão em um formato inválido. Configure as duplas para iniciar uma nova partida.",
    };
  }

  return { match, error: null };
}

function AppTitle() {
  return <h1 className="page-title">Scout da tia Marcela</h1>;
}

function useModalAccessibility(onClose) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const previousFocus = document.activeElement;
    const getFocusableElements = () => Array.from(
      dialog.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    );
    const focusableElements = getFocusableElements();
    (focusableElements[0] || dialog).focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const currentFocusableElements = getFocusableElements();
      if (currentFocusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const firstElement = currentFocusableElements[0];
      const lastElement = currentFocusableElements[currentFocusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    dialog.addEventListener("keydown", handleKeyDown);
    return () => {
      dialog.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  return dialogRef;
}

function ScoreCard({ players, score, onAdd, onRemove, accent }) {
  const teamName = players.join(" & ");

  return (
    <section className={`score-card ${accent}`}>
      <h2 className="team-name-display">{teamName}</h2>
      <div className="score" aria-live="polite">
        {String(score).padStart(2, "0")}
      </div>
      <div className="score-actions">
        <button
          className="score-button secondary"
          onClick={onRemove}
          disabled={score === 0}
          aria-label={`Diminuir ponto de ${teamName || "time"}`}
        >
          <Minus size={22} />
        </button>
        <button
          className="score-button primary"
          onClick={onAdd}
          aria-label={`Adicionar ponto para ${teamName || "time"}`}
        >
          <Plus size={24} />
        </button>
      </div>
    </section>
  );
}

function TeamSetup({
  setupTeams,
  onSetupChange,
  onConfirm,
  onClearNames,
  setupError,
  storageError,
}) {
  return (
    <main className="page setup-page">
      <AppTitle />
      <section className="setup-card">
        <header className="setup-header">
          <div className="setup-heading">
            <div>
              <p className="eyebrow">NOVA PARTIDA</p>
              <h1>Configurar duplas</h1>
            </div>
          </div>
          <button
            className="clear-names-button"
            type="button"
            onClick={onClearNames}
          >
            Limpar nomes
          </button>
        </header>

        {storageError && (
          <p className="storage-warning" role="status">{storageError}</p>
        )}
        {setupError && (
          <p className="setup-error" role="alert">{setupError}</p>
        )}

        <form className="setup-form" onSubmit={onConfirm}>
          <div className="setup-grid">
            {setupTeams.map((team, teamIndex) => (
              <fieldset
                className={`team-form ${teamIndex === 0 ? "blue" : "orange"}`}
                key={teamIndex}
              >
                <legend>Dupla {teamIndex + 1}</legend>
                {team.players.map((player, playerIndex) => (
                  <label key={playerIndex}>
                    Jogador {playerIndex + 1}
                    <input
                      type="text"
                      value={player}
                      maxLength={24}
                      placeholder={`Nome do jogador ${playerIndex + 1}`}
                      onChange={(event) =>
                        onSetupChange(
                          teamIndex,
                          event.target.value,
                          playerIndex,
                        )
                      }
                      required
                    />
                  </label>
                ))}
              </fieldset>
            ))}
          </div>

          <button className="confirm-button" type="submit">
            <Check size={18} />
            Confirmar nomes
          </button>
        </form>
      </section>
    </main>
  );
}

function PointModal({
  teams,
  scoringTeamIndex,
  selectedReason,
  onReasonSelect,
  onPlayerSelect,
  onBack,
  onClose,
}) {
  const dialogRef = useModalAccessibility(onClose);
  const isSelectingPlayer = Boolean(selectedReason);
  const responsibleTeamIndex =
    selectedReason?.type === "error" ? 1 - scoringTeamIndex : scoringTeamIndex;
  const responsibleTeam = teams[responsibleTeamIndex];

  return (
    <div className="point-modal-overlay" onMouseDown={onClose}>
      <section
        className="point-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="point-modal-title"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="point-modal-header">
          <div>
            <p className="eyebrow">
              {isSelectingPlayer ? "QUEM FOI?" : "REGISTRAR PONTO"}
            </p>
            <h2 id="point-modal-title">
              {isSelectingPlayer
                ? selectedReason.type === "error"
                  ? "Quem cometeu o erro?"
                  : "Quem fez o ponto?"
                : "Qual foi a jogada?"}
            </h2>
          </div>
          <button
            className="modal-close-button"
            type="button"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </header>

        {isSelectingPlayer ? (
          <>
            <p className="point-modal-description">
              {selectedReason.type === "error"
                ? `Selecione quem errou pela dupla ${responsibleTeam.players.join(" & ")}.`
                : `Selecione quem pontuou pela dupla ${responsibleTeam.players.join(" & ")}.`}
            </p>
            <div className="player-options">
              {responsibleTeam.players.map((player, playerIndex) => (
                <button
                  type="button"
                  className="player-option"
                  key={playerIndex}
                  onClick={() => onPlayerSelect(playerIndex)}
                >
                  {player}
                </button>
              ))}
            </div>
            <button
              className="modal-back-button"
              type="button"
              onClick={onBack}
            >
              <ArrowLeft size={16} />
              Voltar às jogadas
            </button>
          </>
        ) : (
          <div className="reason-options">
            {pointReasons.map((reason) => (
              <button
                type="button"
                className={`reason-option ${reason.type}`}
                key={reason.name}
                onClick={() => onReasonSelect(reason)}
              >
                {reason.name}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ConfirmActionModal({ action, teams, onCancel, onConfirm }) {
  const dialogRef = useModalAccessibility(onCancel);
  const isResetAction = action.type === "reset";
  const isEditAction = action.type === "edit";
  const teamName = action.type === "removePoint"
    ? teams[action.teamIndex].players.join(" & ")
    : null;

  return (
    <div className="confirm-modal-overlay" onMouseDown={onCancel}>
      <section
        className="confirm-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="confirm-modal-header">
          <div>
            <p className="eyebrow">CONFIRMAR AÇÃO</p>
            <h2 id="confirm-modal-title">
              {isResetAction
                ? "Zerar placar?"
                : isEditAction
                  ? "Alterar nomes?"
                  : "Remover ponto?"}
            </h2>
          </div>
          <button
            className="modal-close-button"
            type="button"
            onClick={onCancel}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </header>

        <p className="point-modal-description">
          {isResetAction
            ? "O placar e o histórico de pontos serão apagados."
            : isEditAction
              ? "Você voltará à configuração das duplas. Ao confirmar os novos nomes, o placar e o histórico serão reiniciados."
              : `Será removido um ponto de ${teamName}. O registro mais recente dessa dupla também será retirado do histórico.`}
        </p>

        <div className="confirmation-actions">
          <button
            className="confirmation-cancel"
            type="button"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className={`confirmation-proceed ${isResetAction ? "danger" : ""}`}
            type="button"
            onClick={onConfirm}
          >
            {isResetAction
              ? "Sim, zerar placar"
              : isEditAction
                ? "Sim, alterar nomes"
                : "Sim, remover ponto"}
          </button>
        </div>
      </section>
    </div>
  );
}

function Statistics({ teams, pointHistory }) {
  const timelineRowHeight = 40;
  const timelineHeight = pointHistory.length * timelineRowHeight;
  const teamNames = teams.map((team) => team.players.join(" & "));

  return (
    <section className="statistics" aria-label="Histórico de pontos">
      <header className="timeline-teams">
        <h2 className="timeline-team left">{teamNames[0]}</h2>
        <span aria-hidden="true" />
        <h2 className="timeline-team right">{teamNames[1]}</h2>
      </header>

      {pointHistory.length === 0 ? (
        <p className="timeline-empty">Nenhum ponto registrado ainda.</p>
      ) : (
        <ol className="timeline-list">
          <svg
            className="timeline-svg"
            viewBox={`0 0 64 ${timelineHeight}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {pointHistory.slice(1).map((point, index) => {
              const previousPoint = pointHistory[index];
              const startX = previousPoint.scoringTeamIndex === 0 ? 12 : 52;
              const endX = point.scoringTeamIndex === 0 ? 12 : 52;
              const startY = index * timelineRowHeight + timelineRowHeight / 2;
              const endY =
                (index + 1) * timelineRowHeight + timelineRowHeight / 2;
              return (
                <line
                  key={`line-${index}`}
                  x1={startX}
                  y1={startY}
                  x2={endX}
                  y2={endY}
                  className={`timeline-line team-${point.scoringTeamIndex}`}
                />
              );
            })}
          </svg>

          {pointHistory.map((point, index) => {
            const reason = `${point.reason} ${point.playerName}`;
            return (
              <li className="timeline-row" key={`${point.createdAt}-${index}`}>
                <p
                  className={`timeline-reason left ${point.scoringTeamIndex === 0 ? 'visible' : ''}`}
                  title={point.scoringTeamIndex === 0 ? reason : undefined}
                >
                  {point.scoringTeamIndex === 0 ? reason : ''}
                </p>
                <span className="timeline-center" aria-hidden="true">
                  <span className={`timeline-dot team-${point.scoringTeamIndex}`} />
                </span>
                <p
                  className={`timeline-reason right ${point.scoringTeamIndex === 1 ? 'visible' : ''}`}
                  title={point.scoringTeamIndex === 1 ? reason : undefined}
                >
                  {point.scoringTeamIndex === 1 ? reason : ''}
                </p>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export default function App() {
  const [savedMatchState] = useState(loadSavedMatch);
  const savedMatch = savedMatchState.match;
  const [teams, setTeams] = useState(() => savedMatch?.teams ?? [
    { players: ["Jogador 1", "Jogador 2"], score: 0 },
    { players: ["Jogador 3", "Jogador 4"], score: 0 },
  ]);
  const [setupTeams, setSetupTeams] = useState(() => savedMatch?.setupTeams
    ? savedMatch.setupTeams.map((team) => ({ players: [...team.players] }))
    : savedMatch
      ? savedMatch.teams.map((team) => ({ players: [...team.players] }))
    : [{ players: ["", ""] }, { players: ["", ""] }]);
  const [showSetup, setShowSetup] = useState(() =>
    savedMatch ? savedMatch.screen === "setup" : true
  );
  const [activeTab, setActiveTab] = useState("placar");
  const [pointHistory, setPointHistory] = useState(() => savedMatch?.pointHistory ?? []);
  const [scoringTeamIndex, setScoringTeamIndex] = useState(null);
  const [selectedReason, setSelectedReason] = useState(null);
  const [confirmationAction, setConfirmationAction] = useState(null);
  const [setupError, setSetupError] = useState(null);
  const [storageError, setStorageError] = useState(savedMatchState.error);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        MATCH_STORAGE_KEY,
        JSON.stringify({
          version: 1,
          screen: showSetup ? "setup" : "match",
          teams,
          setupTeams,
          pointHistory,
        }),
      );
      setStorageError(null);
    } catch (error) {
      console.error("Não foi possível salvar a partida neste navegador.", error);
      setStorageError("Não foi possível salvar a partida. Ela será perdida ao atualizar a página.");
    }
  }, [showSetup, teams, setupTeams, pointHistory]);

  function updateTeam(index, changes) {
    setTeams((current) =>
      current.map((team, i) => (i === index ? { ...team, ...changes } : team)),
    );
  }

  function changeScore(index, amount) {
    updateTeam(index, { score: Math.max(0, teams[index].score + amount) });
    if (amount < 0 && teams[index].score > 0) {
      setPointHistory((current) => {
        let latestPointIndex = current.length - 1;
        while (
          latestPointIndex >= 0 &&
          current[latestPointIndex].scoringTeamIndex !== index
        ) {
          latestPointIndex -= 1;
        }
        if (latestPointIndex === -1) return current;
        return current.filter(
          (_, pointIndex) => pointIndex !== latestPointIndex,
        );
      });
    }
  }

  function resetMatch() {
    setTeams((current) => current.map((team) => ({ ...team, score: 0 })));
    setPointHistory([]);
    closePointModal();
  }

  function confirmPendingAction() {
    if (confirmationAction?.type === "reset") {
      resetMatch();
    } else if (confirmationAction?.type === "edit") {
      setShowSetup(true);
    } else if (confirmationAction?.type === "removePoint") {
      changeScore(confirmationAction.teamIndex, -1);
    }
    setConfirmationAction(null);
  }

  function openPointModal(teamIndex) {
    setScoringTeamIndex(teamIndex);
    setSelectedReason(null);
  }

  function closePointModal() {
    setScoringTeamIndex(null);
    setSelectedReason(null);
  }

  function recordPoint(playerIndex) {
    const responsibleTeamIndex =
      selectedReason.type === "error" ? 1 - scoringTeamIndex : scoringTeamIndex;
    const responsiblePlayer = teams[responsibleTeamIndex].players[playerIndex];

    updateTeam(scoringTeamIndex, { score: teams[scoringTeamIndex].score + 1 });
    setPointHistory((current) => [
      ...current,
      {
        scoringTeamIndex,
        responsibleTeamIndex,
        playerName: responsiblePlayer,
        reason: selectedReason.name,
        type: selectedReason.type,
        createdAt: new Date().toISOString(),
      },
    ]);
    closePointModal();
  }

  function changeSetupTeam(teamIndex, value, playerIndex) {
    setSetupError(null);
    setSetupTeams((current) =>
      current.map((team, index) => {
        if (index !== teamIndex) return team;
        return {
          ...team,
          players: team.players.map((player, i) =>
            i === playerIndex ? value : player,
          ),
        };
      }),
    );
  }

  function clearSetupNames() {
    setSetupTeams((current) =>
      current.map((team) => ({
        ...team,
        players: team.players.map(() => ""),
      })),
    );
    setSetupError(null);
  }

  function confirmTeams(event) {
    event.preventDefault();
    const normalizedTeams = setupTeams.map((team) => ({
      players: team.players.map((player) => player.trim()),
      score: 0,
    }));

    if (normalizedTeams.some((team) => team.players.some((player) => !player))) {
      setSetupError("Preencha os nomes dos quatro jogadores antes de continuar.");
      return;
    }

    event.currentTarget.querySelector(":focus")?.blur();
    setTeams(
      normalizedTeams,
    );
    setSetupError(null);
    setPointHistory([]);
    setShowSetup(false);
  }

  if (showSetup) {
    return (
      <TeamSetup
        setupTeams={setupTeams}
        onSetupChange={changeSetupTeam}
        onConfirm={confirmTeams}
        onClearNames={clearSetupNames}
        setupError={setupError}
        storageError={storageError}
      />
    );
  }

  return (
    <main className="page">
      <AppTitle />
      <div className="scoreboard">
        <nav className="tabs" aria-label="Abas da partida">
          <button
            className={activeTab === "placar" ? "active" : ""}
            onClick={() => setActiveTab("placar")}
            type="button"
          >
            <Trophy size={16} />
            Placar
          </button>
          <button
            className={activeTab === "estatisticas" ? "active" : ""}
            onClick={() => setActiveTab("estatisticas")}
            type="button"
          >
            <BarChart3 size={16} />
            Estatísticas
          </button>
        </nav>

        {activeTab === "placar" ? (
          <div className="score-grid">
            {teams.map((team, index) => (
              <ScoreCard
                key={index}
                players={team.players}
                score={team.score}
                accent={index === 0 ? "blue" : "orange"}
                onAdd={() => openPointModal(index)}
                onRemove={() =>
                  setConfirmationAction({ type: "removePoint", teamIndex: index })
                }
              />
            ))}
          </div>
        ) : (
          <Statistics teams={teams} pointHistory={pointHistory} />
        )}

        {storageError && (
          <p className="storage-warning" role="status">{storageError}</p>
        )}

        <footer className="footer">
          <button
            className="footer-edit-teams"
            onClick={() => setConfirmationAction({ type: "edit" })}
          >
            <ArrowLeft size={14} />
            Alterar nomes
          </button>
          <button
            className="reset-button"
            onClick={() => setConfirmationAction({ type: "reset" })}
          >
            <RotateCcw size={15} />
            Zerar placar
          </button>
        </footer>
      </div>
      {scoringTeamIndex !== null && (
        <PointModal
          teams={teams}
          scoringTeamIndex={scoringTeamIndex}
          selectedReason={selectedReason}
          onReasonSelect={setSelectedReason}
          onPlayerSelect={recordPoint}
          onBack={() => setSelectedReason(null)}
          onClose={closePointModal}
        />
      )}
      {confirmationAction !== null && (
        <ConfirmActionModal
          action={confirmationAction}
          teams={teams}
          onCancel={() => setConfirmationAction(null)}
          onConfirm={confirmPendingAction}
        />
      )}
    </main>
  );
}
