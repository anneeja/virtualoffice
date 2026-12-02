import { useState, useEffect, useRef, useCallback } from 'react'
import { X, Gamepad2, Trophy, RotateCcw, Users, Bot, Zap, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react'
import type { XOState, LeaderboardEntry, ReflexState } from '../hooks/useMultiplayer'

interface ArcadeModalProps {
  isOpen: boolean
  activeTab: 'snake' | 'xo' | 'reflex'
  onSelectTab: (tab: 'snake' | 'xo' | 'reflex') => void
  onClose: () => void
  myId: string
  xoState: XOState
  snakeLeaderboard: LeaderboardEntry[]
  reflexState: ReflexState
  onJoinXO: (seat: 'X' | 'O') => void
  onLeaveXO: () => void
  onMakeXOMove: (index: number) => void
  onResetXO: () => void
  onSubmitSnakeScore: (score: number) => void
  onJoinReflex: () => void
  onLeaveReflex: () => void
  onStartReflex: () => void
  onClickReflex: () => void
  onResetReflex: () => void
}

type Point = { x: number; y: number }
const GRID_SIZE = 16

function checkLocalWinner(board: ('X' | 'O' | null)[]): 'X' | 'O' | 'draw' | null {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ]
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a]
  }
  if (board.every((c) => c !== null)) return 'draw'
  return null
}

export const ArcadeModal = ({
  isOpen,
  activeTab,
  onSelectTab,
  onClose,
  myId,
  xoState,
  snakeLeaderboard,
  reflexState,
  onJoinXO,
  onLeaveXO,
  onMakeXOMove,
  onResetXO,
  onSubmitSnakeScore,
  onJoinReflex,
  onLeaveReflex,
  onStartReflex,
  onClickReflex,
  onResetReflex,
}: ArcadeModalProps) => {

  // =================== RETRO SNAKE STATE ===================
  const [snake, setSnake] = useState<Point[]>([
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ])
  const [food, setFood] = useState<Point>({ x: 12, y: 8 })
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [isSnakeRunning, setIsSnakeRunning] = useState(false)
  const [isGameOver, setIsGameOver] = useState(false)

  const dirRef = useRef<Point>({ x: 1, y: 0 })
  const nextDirRef = useRef<Point>({ x: 1, y: 0 })
  const scoreSubmittedRef = useRef(false)

  const resetSnake = useCallback(() => {
    setSnake([
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 },
    ])
    setFood({ x: 12, y: 8 })
    dirRef.current = { x: 1, y: 0 }
    nextDirRef.current = { x: 1, y: 0 }
    setScore(0)
    setIsGameOver(false)
    setIsSnakeRunning(true)
    scoreSubmittedRef.current = false
  }, [])

  const setSnakeDirection = useCallback((nx: number, ny: number) => {
    const cur = dirRef.current
    if (cur.x + nx === 0 && cur.y + ny === 0) return // Prevent 180° instant reverse
    nextDirRef.current = { x: nx, y: ny }
  }, [])

  // Snake keyboard controls
  useEffect(() => {
    if (!isOpen || activeTab !== 'snake') return

    const handleKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault()
      }
      const k = e.key.toLowerCase()
      if (k === 'arrowup' || k === 'w') setSnakeDirection(0, -1)
      else if (k === 'arrowdown' || k === 's') setSnakeDirection(0, 1)
      else if (k === 'arrowleft' || k === 'a') setSnakeDirection(-1, 0)
      else if (k === 'arrowright' || k === 'd') setSnakeDirection(1, 0)
      else if (k === ' ' && (!isSnakeRunning || isGameOver)) resetSnake()
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, activeTab, isSnakeRunning, isGameOver, resetSnake, setSnakeDirection])

  // Snake game tick
  useEffect(() => {
    if (!isOpen || activeTab !== 'snake' || !isSnakeRunning || isGameOver) return

    const speedMs = Math.max(85, 165 - Math.floor(score / 30) * 8)
    const timer = window.setInterval(() => {
      setSnake((prev) => {
        dirRef.current = nextDirRef.current
        const head = prev[0]
        const nextHead = {
          x: head.x + dirRef.current.x,
          y: head.y + dirRef.current.y,
        }

        // Wall or self collision
        const hitWall =
          nextHead.x < 0 || nextHead.x >= GRID_SIZE || nextHead.y < 0 || nextHead.y >= GRID_SIZE
        const hitSelf = prev.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)

        if (hitWall || hitSelf) {
          setIsGameOver(true)
          setIsSnakeRunning(false)
          return prev
        }

        const nextSnake = [nextHead, ...prev]
        if (nextHead.x === food.x && nextHead.y === food.y) {
          setScore((s) => s + 10)
          // Spawn new food away from snake
          let fx = Math.floor(Math.random() * GRID_SIZE)
          let fy = Math.floor(Math.random() * GRID_SIZE)
          while (nextSnake.some((seg) => seg.x === fx && seg.y === fy)) {
            fx = Math.floor(Math.random() * GRID_SIZE)
            fy = Math.floor(Math.random() * GRID_SIZE)
          }
          setFood({ x: fx, y: fy })
        } else {
          nextSnake.pop()
        }
        return nextSnake
      })
    }, speedMs)

    return () => window.clearInterval(timer)
  }, [isOpen, activeTab, isSnakeRunning, isGameOver, food, score])

  // Submit high score on game over
  useEffect(() => {
    if (isGameOver && score > 0 && !scoreSubmittedRef.current) {
      scoreSubmittedRef.current = true
      setBestScore((prev) => Math.max(prev, score))
      onSubmitSnakeScore(score)
    }
  }, [isGameOver, score, onSubmitSnakeScore])

  // =================== XO (TIC-TAC-TOE) STATE ===================
  const [xoMode, setXoMode] = useState<'multiplayer' | 'bot'>('multiplayer')
  const [botBoard, setBotBoard] = useState<('X' | 'O' | null)[]>(Array(9).fill(null))
  const [botWinner, setBotWinner] = useState<'X' | 'O' | 'draw' | null>(null)
  const [isBotThinking, setIsBotThinking] = useState(false)

  const handleBotMove = (idx: number) => {
    if (botBoard[idx] !== null || botWinner || isBotThinking) return
    const next = [...botBoard]
    next[idx] = 'X'
    const w = checkLocalWinner(next)
    setBotBoard(next)
    if (w) {
      setBotWinner(w)
      return
    }

    setIsBotThinking(true)
    setTimeout(() => {
      const empty = next.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1)
      if (empty.length > 0) {
        // Smart bot: win if possible, block X if needed, else center/random
        let pick = empty[Math.floor(Math.random() * empty.length)]
        for (const candidate of empty) {
          const test = [...next]
          test[candidate] = 'O'
          if (checkLocalWinner(test) === 'O') {
            pick = candidate
            break
          }
        }
        if (next[pick] === null) {
          for (const candidate of empty) {
            const test = [...next]
            test[candidate] = 'X'
            if (checkLocalWinner(test) === 'X') {
              pick = candidate
              break
            }
          }
        }
        if (next[4] === null && checkLocalWinner(next) === null) {
          // Prefer center if neither side is winning immediately
          const winOrBlock = empty.some((c) => {
            const t1 = [...next]
            t1[c] = 'O'
            const t2 = [...next]
            t2[c] = 'X'
            return checkLocalWinner(t1) === 'O' || checkLocalWinner(t2) === 'X'
          })
          if (!winOrBlock) pick = 4
        }

        next[pick] = 'O'
        setBotBoard([...next])
        setBotWinner(checkLocalWinner(next))
      }
      setIsBotThinking(false)
    }, 320)
  }

  const resetBotXO = () => {
    setBotBoard(Array(9).fill(null))
    setBotWinner(null)
    setIsBotThinking(false)
  }

  if (!isOpen) return null

  const myXOSeat =
    xoState.playerX?.id === myId ? 'X' : xoState.playerO?.id === myId ? 'O' : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-2xl bg-slate-900 border border-indigo-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 sm:py-4 bg-slate-950/70 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Office Arcade & Lounge</h2>
              <p className="text-[11px] text-slate-400">Play solo or challenge coworkers live!</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-slate-800 p-1 rounded-xl border border-white/5">
              <button
                onClick={() => onSelectTab('xo')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'xo' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                ❌⭕ XO
              </button>
              <button
                onClick={() => onSelectTab('reflex')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'reflex' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                ⚡ Reflex Party
              </button>
              <button
                onClick={() => onSelectTab('snake')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'snake' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                🐍 Snake
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto">
          {activeTab === 'snake' ? (
            <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-5 items-start">
              {/* Snake Board */}
              <div className="flex flex-col items-center">
                <div className="w-full flex items-center justify-between mb-2 px-1">
                  <span className="text-xs font-semibold text-emerald-400">
                    Score: <span className="font-mono text-sm text-white">{score}</span>
                  </span>
                  <span className="text-xs font-semibold text-amber-400">
                    Personal Best: <span className="font-mono text-sm text-white">{bestScore}</span>
                  </span>
                </div>

                <div
                  className="relative w-72 h-72 sm:w-80 sm:h-80 bg-slate-950 rounded-2xl border-2 border-emerald-500/40 shadow-inner overflow-hidden grid"
                  style={{
                    gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
                    const x = idx % GRID_SIZE
                    const y = Math.floor(idx / GRID_SIZE)
                    const isHead = snake[0].x === x && snake[0].y === y
                    const isBody = !isHead && snake.some((s) => s.x === x && s.y === y)
                    const isFood = food.x === x && food.y === y

                    return (
                      <div
                        key={idx}
                        className={`w-full h-full border border-white/[0.02] ${
                          isHead
                            ? 'bg-emerald-400 rounded-xs shadow-[0_0_8px_#34d399]'
                            : isBody
                            ? 'bg-emerald-600/90 rounded-[2px]'
                            : isFood
                            ? 'bg-amber-400 rounded-full scale-75 shadow-[0_0_8px_#fbbf24] animate-pulse'
                            : ''
                        }`}
                      />
                    )
                  })}

                  {/* Overlay Start / Game Over */}
                  {(!isSnakeRunning || isGameOver) && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
                      {isGameOver ? (
                        <>
                          <div className="text-lg font-extrabold text-rose-400 mb-1">GAME OVER!</div>
                          <div className="text-xs text-slate-300 mb-3">Final Score: {score}</div>
                        </>
                      ) : (
                        <>
                          <div className="text-base font-bold text-emerald-400 mb-1">🐍 Retro Office Snake</div>
                          <div className="text-[11px] text-slate-400 mb-3">
                            Use Arrow Keys or WASD to steer
                          </div>
                        </>
                      )}
                      <button
                        onClick={resetSnake}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {isGameOver ? 'Play Again' : 'Start Game'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Touch / Mouse D-Pad */}
                <div className="mt-3 grid grid-cols-3 gap-1.5 w-32">
                  <div />
                  <button
                    onClick={() => setSnakeDirection(0, -1)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex justify-center cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <div />
                  <button
                    onClick={() => setSnakeDirection(-1, 0)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex justify-center cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSnakeDirection(0, 1)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex justify-center cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSnakeDirection(1, 0)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex justify-center cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Live Office Leaderboard */}
              <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">
                  <Trophy className="w-4 h-4" />
                  <span>Office Top 5</span>
                </div>
                {snakeLeaderboard.length === 0 ? (
                  <p className="text-xs text-slate-500">No high scores yet. Be the first on the board!</p>
                ) : (
                  <div className="space-y-2">
                    {snakeLeaderboard.map((entry, idx) => (
                      <div
                        key={entry.name}
                        className="flex items-center justify-between bg-slate-900/90 px-3 py-2 rounded-xl border border-white/5 text-xs"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="font-mono font-bold text-amber-400">#{idx + 1}</span>
                          <span className="text-white font-medium truncate">{entry.name}</span>
                        </div>
                        <span className="font-mono font-bold text-emerald-400">{entry.score}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'xo' ? (
            <div className="flex flex-col items-center">
              {/* Mode Switch: Multiplayer vs AI Bot */}
              <div className="flex items-center gap-2 bg-slate-950/70 p-1 rounded-xl border border-white/10 mb-4">
                <button
                  onClick={() => setXoMode('multiplayer')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    xoMode === 'multiplayer' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Live Office Table
                </button>
                <button
                  onClick={() => setXoMode('bot')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    xoMode === 'bot' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" />
                  VS AI Bot
                </button>
              </div>

              {xoMode === 'multiplayer' ? (
                <>
                  {/* Player Seats */}
                  <div className="w-full max-w-md grid grid-cols-2 gap-3 mb-4">
                    <div
                      className={`p-3 rounded-2xl border flex items-center justify-between ${
                        xoState.turn === 'X' && !xoState.winner
                          ? 'bg-rose-500/15 border-rose-400/50'
                          : 'bg-slate-800/60 border-white/10'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] font-bold text-rose-400">PLAYER X</div>
                        <div className="text-xs font-semibold text-white truncate max-w-[110px]">
                          {xoState.playerX ? xoState.playerX.name : 'Empty Seat'}
                        </div>
                      </div>
                      {!xoState.playerX ? (
                        <button
                          onClick={() => onJoinXO('X')}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Join X
                        </button>
                      ) : xoState.playerX.id === myId ? (
                        <button
                          onClick={onLeaveXO}
                          className="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] cursor-pointer"
                        >
                          Leave
                        </button>
                      ) : null}
                    </div>

                    <div
                      className={`p-3 rounded-2xl border flex items-center justify-between ${
                        xoState.turn === 'O' && !xoState.winner
                          ? 'bg-sky-500/15 border-sky-400/50'
                          : 'bg-slate-800/60 border-white/10'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] font-bold text-sky-400">PLAYER O</div>
                        <div className="text-xs font-semibold text-white truncate max-w-[110px]">
                          {xoState.playerO ? xoState.playerO.name : 'Empty Seat'}
                        </div>
                      </div>
                      {!xoState.playerO ? (
                        <button
                          onClick={() => onJoinXO('O')}
                          className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Join O
                        </button>
                      ) : xoState.playerO.id === myId ? (
                        <button
                          onClick={onLeaveXO}
                          className="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] cursor-pointer"
                        >
                          Leave
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {/* Status Banner */}
                  <div className="mb-3 text-xs font-semibold">
                    {xoState.winner === 'draw' ? (
                      <span className="text-amber-400">🤝 It&apos;s a Draw!</span>
                    ) : xoState.winner ? (
                      <span className="text-emerald-400">🎉 Player {xoState.winner} Wins!</span>
                    ) : !xoState.playerX || !xoState.playerO ? (
                      <span className="text-slate-400">Waiting for players to join seats (X &amp; O)...</span>
                    ) : myXOSeat === xoState.turn ? (
                      <span className="text-emerald-400">✨ Your Turn ({myXOSeat})!</span>
                    ) : (
                      <span className="text-slate-300">Waiting for {xoState.turn}&apos;s move...</span>
                    )}
                  </div>

                  {/* 3x3 Live Board */}
                  <div className="grid grid-cols-3 gap-2.5 bg-slate-950/70 p-3 rounded-2xl border border-white/10">
                    {xoState.board.map((cell, idx) => (
                      <button
                        key={idx}
                        onClick={() => onMakeXOMove(idx)}
                        disabled={
                          Boolean(xoState.winner) ||
                          cell !== null ||
                          myXOSeat !== xoState.turn ||
                          !xoState.playerX ||
                          !xoState.playerO
                        }
                        className="w-20 h-20 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:hover:bg-slate-800 border border-white/10 flex items-center justify-center text-3xl font-black transition-all cursor-pointer disabled:cursor-default"
                      >
                        {cell === 'X' && <span className="text-rose-400">X</span>}
                        {cell === 'O' && <span className="text-sky-400">O</span>}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={onResetXO}
                    className="mt-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-white/10 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Board
                  </button>
                </>
              ) : (
                <>
                  {/* VS AI Bot Banner */}
                  <div className="mb-3 text-xs font-semibold">
                    {botWinner === 'draw' ? (
                      <span className="text-amber-400">🤝 Draw! Good match!</span>
                    ) : botWinner === 'X' ? (
                      <span className="text-emerald-400">🎉 You Beat the Office Bot!</span>
                    ) : botWinner === 'O' ? (
                      <span className="text-rose-400">🤖 AI Bot Wins! Try again!</span>
                    ) : isBotThinking ? (
                      <span className="text-sky-400">🤖 Bot is thinking...</span>
                    ) : (
                      <span className="text-slate-300">Your turn (X) vs Smart Office Bot (O)</span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 bg-slate-950/70 p-3 rounded-2xl border border-white/10">
                    {botBoard.map((cell, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleBotMove(idx)}
                        disabled={Boolean(botWinner) || cell !== null || isBotThinking}
                        className="w-20 h-20 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:hover:bg-slate-800 border border-white/10 flex items-center justify-center text-3xl font-black transition-all cursor-pointer disabled:cursor-default"
                      >
                        {cell === 'X' && <span className="text-rose-400">X</span>}
                        {cell === 'O' && <span className="text-sky-400">O</span>}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={resetBotXO}
                    className="mt-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-white/10 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    New Match
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="text-center mb-4">
                <div className="text-sm font-bold text-amber-400 flex items-center justify-center gap-1.5">
                  <Zap className="w-4 h-4" />
                  <span>Reflex Party Duel (Unlimited Friends!)</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Join the arena with all your friends. Wait for GREEN, then click as fast as you can!
                </p>
              </div>

              {/* Arena Interactive Pad */}
              {(() => {
                const inArena = Boolean(reflexState.players[myId])
                const me = reflexState.players[myId]
                const playerCount = Object.keys(reflexState.players).length

                return (
                  <div className="w-full max-w-md space-y-4">
                    <button
                      onClick={() => {
                        if (!inArena) return
                        if (reflexState.phase === 'waiting' || reflexState.phase === 'go') {
                          onClickReflex()
                        }
                      }}
                      disabled={!inArena || (reflexState.phase !== 'waiting' && reflexState.phase !== 'go')}
                      className={`w-full h-36 rounded-2xl border-2 flex flex-col items-center justify-center transition-all shadow-xl ${
                        reflexState.phase === 'go'
                          ? 'bg-emerald-500 border-emerald-300 text-slate-950 scale-[1.02] cursor-pointer'
                          : reflexState.phase === 'waiting'
                          ? 'bg-rose-600/90 border-rose-400 text-white cursor-pointer'
                          : reflexState.phase === 'finished'
                          ? 'bg-indigo-950/80 border-indigo-400/50 text-white'
                          : 'bg-slate-950/80 border-white/10 text-slate-300'
                      }`}
                    >
                      {reflexState.phase === 'lobby' && (
                        <>
                          <span className="text-base font-bold">Ready in Arena ({playerCount} joined)</span>
                          <span className="text-xs text-slate-400 mt-1">
                            {inArena ? 'Click Start Round when friends are ready!' : 'Click Join Arena below to enter'}
                          </span>
                        </>
                      )}
                      {reflexState.phase === 'waiting' && (
                        <>
                          <span className="text-xl font-black tracking-wide">HOLD ON... WAIT FOR GREEN!</span>
                          {me?.falseStart && (
                            <span className="text-xs font-bold bg-black/40 px-3 py-1 rounded-full mt-2 text-amber-300">
                              ❌ Too Early! Disqualified this round
                            </span>
                          )}
                        </>
                      )}
                      {reflexState.phase === 'go' && (
                        <>
                          <span className="text-3xl font-black tracking-wider animate-bounce">CLICK NOW! ⚡</span>
                          {me?.reactionMs !== null && me?.reactionMs !== undefined && (
                            <span className="text-sm font-mono font-bold bg-black/25 px-3 py-1 rounded-full mt-2">
                              Your time: {me.reactionMs} ms!
                            </span>
                          )}
                        </>
                      )}
                      {reflexState.phase === 'finished' && (
                        <>
                          <span className="text-xs uppercase tracking-wider text-amber-300 font-bold">Round Winner</span>
                          <span className="text-xl font-black text-emerald-400 mt-1">
                            🏆 {reflexState.winnerName}
                          </span>
                        </>
                      )}
                    </button>

                    {/* Action Controls */}
                    <div className="flex items-center justify-center gap-2.5 flex-wrap">
                      {!inArena ? (
                        <button
                          onClick={onJoinReflex}
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                        >
                          Join Arena
                        </button>
                      ) : (
                        <button
                          onClick={onLeaveReflex}
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-white/10 cursor-pointer"
                        >
                          Leave Arena
                        </button>
                      )}

                      {(reflexState.phase === 'lobby' || reflexState.phase === 'finished') && playerCount > 0 && (
                        <button
                          onClick={onStartReflex}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow cursor-pointer"
                        >
                          ⚡ Start Round
                        </button>
                      )}

                      {reflexState.phase !== 'lobby' && (
                        <button
                          onClick={onResetReflex}
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-white/10 cursor-pointer"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    {/* Live Players List */}
                    <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-3 space-y-2">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Players in Arena ({playerCount})
                      </div>
                      {playerCount === 0 ? (
                        <div className="text-xs text-slate-500 py-2 text-center">
                          No players in arena yet. Click &quot;Join Arena&quot;!
                        </div>
                      ) : (
                        Object.values(reflexState.players)
                          .sort((a, b) => b.wins - a.wins)
                          .map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 border border-white/5 text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white">
                                  {p.name} {p.id === myId && <span className="text-indigo-400">(You)</span>}
                                </span>
                                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">
                                  🏆 {p.wins}
                                </span>
                              </div>
                              <div className="font-mono text-[11px]">
                                {p.falseStart ? (
                                  <span className="text-rose-400 font-bold">Too early!</span>
                                ) : p.reactionMs !== null ? (
                                  <span className="text-emerald-400 font-bold">{p.reactionMs} ms</span>
                                ) : (
                                  <span className="text-slate-500">Ready</span>
                                )}
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
