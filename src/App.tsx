import { useState } from 'react';
import GameScreen from './components/GameScreen';
import HowToPlayModal from './components/HowToPlayModal';
import PrologScreen from './components/PrologScreen';
import ReportScreen from './components/ReportScreen';
import TitleMenu from './components/TitleMenu';
import { EventChoice } from './data/events';
import {
  ChoiceResolution,
  DayTurnData,
  PlayerState,
  buildRapor,
  createInitialPlayerState,
  resolveChoice,
  startDayTurn,
} from './engine/gameEngine';
import { soundManager } from './utils/audio';

type AppScreen = 'PROLOG' | 'MENU' | 'PLAYING' | 'REPORT';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('PROLOG');
  const [guideOpen, setGuideOpen] = useState(false);
  const [muted, setMuted] = useState(false);

  const [player, setPlayer] = useState<PlayerState>(() => createInitialPlayerState());
  const [turn, setTurn] = useState<DayTurnData | null>(null);
  const [resolution, setResolution] = useState<ChoiceResolution | null>(null);

  const handleToggleMute = () => {
    const nowMuted = soundManager.toggleMute();
    setMuted(nowMuted);
  };

  const startNewGame = () => {
    soundManager.startBgm();
    const initial = createInitialPlayerState();
    const { turn: firstTurn, nextCardState } = startDayTurn(initial);
    setPlayer({
      ...initial,
      kartuKemarin: nextCardState.kartuKemarin,
      kartuDipakai: nextCardState.kartuDipakai,
    });
    setTurn(firstTurn);
    setResolution(null);
    setScreen('PLAYING');
  };

  const handleSelectChoice = (choice: EventChoice) => {
    if (!turn || resolution) return;
    const res = resolveChoice(player, turn.event, choice);
    setPlayer(res.nextState);
    setResolution(res);
  };

  const handleNextDay = () => {
    if (!resolution) return;
    if (player.selesai) {
      setScreen('REPORT');
      return;
    }
    const nextDayPlayer: PlayerState = {
      ...player,
      hari: player.hari + 1,
    };
    const { turn: nextTurn, nextCardState } = startDayTurn(nextDayPlayer);
    setPlayer({
      ...nextDayPlayer,
      kartuKemarin: nextCardState.kartuKemarin,
      kartuDipakai: nextCardState.kartuDipakai,
    });
    setTurn(nextTurn);
    setResolution(null);
  };

  const handleFinishProlog = () => {
    soundManager.startBgm();
    setScreen('MENU');
  };

  return (
    <div className="min-h-screen w-full font-sans">
      {screen === 'PROLOG' && <PrologScreen onFinish={handleFinishProlog} />}

      {screen === 'MENU' && (
        <TitleMenu
          onStart={startNewGame}
          onOpenGuide={() => setGuideOpen(true)}
          onReplayProlog={() => setScreen('PROLOG')}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'PLAYING' && turn && (
        <GameScreen
          player={player}
          turn={turn}
          resolution={resolution}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenGuide={() => setGuideOpen(true)}
          onReturnMenu={() => setScreen('MENU')}
          onSelectChoice={handleSelectChoice}
          onNextDay={handleNextDay}
        />
      )}

      {screen === 'REPORT' && (
        <ReportScreen
          rapor={buildRapor(player)}
          onPlayAgain={startNewGame}
          onReturnMenu={() => setScreen('MENU')}
        />
      )}

      <HowToPlayModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
