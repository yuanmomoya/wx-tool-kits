import { useEffect, useMemo, useRef, useState } from 'react'
import { Image, ScrollView, Text, View } from '@tarojs/components'
import Taro, { useDidHide, useShareAppMessage, useShareTimeline } from '@tarojs/taro'

import NavigationBar from '@/components/NavigationBar'
import morning from './assets/morning.jpg'
import soundOffIcon from './assets/sound-off.png'
import soundOnIcon from './assets/sound-on.png'
import { PHASE_CUES } from './cues'
import {
  SESSION_MS,
  buildWaveWindow,
  createSession,
  cueForTransition,
  formatRemainClock,
  getStateAt,
  layoutWave,
  previewWave,
  readSoundEnabled,
  writeSoundEnabled,
  type Cue,
  type TrainingSnapshot,
  type WaveLayoutSegment,
  type WaveSample,
} from './pelvic-floor.logic'

import './pelvic-floor.scss'

type Screen = 'ready' | 'countdown' | 'training' | 'paused' | 'done'
type CueAudio = {
  src: string
  stop: () => void
  play: () => void
  destroy: () => void
}
const WAVE_DONE = '#1969e5'
const WAVE_AHEAD = '#b7d7fb'
const WAVE_STROKE = 4

function useWaveSize() {
  const [size, setSize] = useState({ width: 300, height: 104 })
  useEffect(() => {
    const measure = () => {
      Taro.createSelectorQuery()
        .select('.wave-plot')
        .boundingClientRect((rect) => {
          if (!Array.isArray(rect) && rect?.width && rect.height) {
            setSize({ width: rect.width, height: rect.height })
          }
        })
        .exec()
    }
    Taro.nextTick(measure)
    Taro.onWindowResize?.(measure)
    return () => Taro.offWindowResize?.(measure)
  }, [])
  return size
}

function segmentStyle(segment: WaveLayoutSegment) {
  const dx = segment.x2 - segment.x1
  const dy = segment.y2 - segment.y1
  const length = Math.hypot(dx, dy)
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return {
    left: `${segment.x1}px`,
    top: `${segment.y1 - WAVE_STROKE / 2}px`,
    width: `${length + 1.5}px`,
    height: `${WAVE_STROKE}px`,
    transform: `rotate(${angle}deg)`,
    transformOrigin: '0 50%',
  }
}

function WaveLines({ segments, color }: { segments: WaveLayoutSegment[]; color: string }) {
  return (
    <>
      {segments.map((segment, index) => (
        <View
          key={index}
          className='wave-seg'
          style={{ ...segmentStyle(segment), backgroundColor: color }}
        />
      ))}
    </>
  )
}

function splitWave(segments: WaveLayoutSegment[], cut: number) {
  const done: WaveLayoutSegment[] = []
  const ahead: WaveLayoutSegment[] = []
  segments.forEach((segment) => {
    if (segment.x2 <= cut) {
      done.push(segment)
      return
    }
    if (segment.x1 >= cut) {
      ahead.push(segment)
      return
    }
    const span = segment.x2 - segment.x1
    const ratio = span === 0 ? 0 : (cut - segment.x1) / span
    const midY = segment.y1 + (segment.y2 - segment.y1) * ratio
    done.push({ x1: segment.x1, y1: segment.y1, x2: cut, y2: midY })
    ahead.push({ x1: cut, y1: midY, x2: segment.x2, y2: segment.y2 })
  })
  return { done, ahead }
}

function Waveform({ samples, progress }: { samples: WaveSample[]; progress: number }) {
  const { width, height } = useWaveSize()
  const drawn = useMemo(() => {
    const layout = layoutWave(samples, progress, width, height)
    return { ...layout, ...splitWave(layout.segments, layout.head.x) }
  }, [samples, progress, width, height])
  return (
    <View className='wave-plot'>
      <View className='wave-guide' style={{ top: `${drawn.peak}px` }} />
      <View className='wave-guide' style={{ top: `${drawn.baseline}px` }} />
      <WaveLines segments={drawn.ahead} color={WAVE_AHEAD} />
      <WaveLines segments={drawn.done} color={WAVE_DONE} />
      <View className='wave-head' style={{ left: `${drawn.head.x}px`, top: `${drawn.head.y}px` }} />
    </View>
  )
}

export default function PelvicFloorPage() {
  const [screen, setScreen] = useState<Screen>('ready')
  const [countdown, setCountdown] = useState(3)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [soundOn, setSoundOn] = useState(readSoundEnabled)
  const [session, setSession] = useState(() => createSession(Date.now()))
  const sessionRef = useRef(session)
  const screenRef = useRef(screen)
  const elapsedRef = useRef(0)
  const originRef = useRef(0)
  const cueRef = useRef<TrainingSnapshot | null>(null)
  const soundOnRef = useRef(soundOn)
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([])
  const audioRef = useRef<CueAudio | null>(null)
  const snapshot = getStateAt(elapsedMs, session)
  const wave = useMemo(
    () =>
      screen === 'ready' || screen === 'countdown'
        ? previewWave(session)
        : buildWaveWindow(elapsedMs, session),
    [screen, elapsedMs, session],
  )

  sessionRef.current = session
  screenRef.current = screen
  soundOnRef.current = soundOn

  const clearTimers = () => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
    timersRef.current = []
  }

  const destroyAudio = () => {
    const audio = audioRef.current
    audioRef.current = null
    if (!audio) return
    try {
      audio.stop()
    } catch {
      // ignore stop error during teardown
    }
    try {
      audio.destroy()
    } catch {
      // ignore destroy error during teardown
    }
  }

  const stopAudio = () => {
    const audio = audioRef.current
    if (!audio) return
    try {
      audio.stop()
    } catch {
      destroyAudio()
    }
  }

  const playSrc = (src: string) => {
    if (!soundOnRef.current || !src) return
    try {
      const player = audioRef.current || (Taro.createInnerAudioContext() as CueAudio)
      audioRef.current = player
      player.stop()
      player.src = src
      player.play()
    } catch {
      destroyAudio()
    }
  }

  const playCue = (cue: Cue) => playSrc(PHASE_CUES[cue])

  const cancelCountdown = () => {
    clearTimers()
    stopAudio()
    cueRef.current = null
    screenRef.current = 'ready'
    setScreen('ready')
  }

  const tick = () => {
    if (screenRef.current !== 'training') return
    const elapsed = Date.now() - originRef.current
    const next = getStateAt(elapsed, sessionRef.current)
    const cue = cueForTransition(cueRef.current, next)
    cueRef.current = next
    elapsedRef.current = next.elapsedMs
    setElapsedMs(next.elapsedMs)
    if (cue) playCue(cue)
    if (next.status === 'done') {
      screenRef.current = 'done'
      setScreen('done')
      return
    }
    timersRef.current = [setTimeout(tick, 50)]
  }

  const startTraining = () => {
    clearTimers()
    originRef.current = Date.now() - elapsedRef.current
    cueRef.current = elapsedRef.current > 0 ? getStateAt(elapsedRef.current, sessionRef.current) : null
    screenRef.current = 'training'
    setScreen('training')
    tick()
  }

  const pauseTraining = () => {
    if (screenRef.current !== 'training') return
    clearTimers()
    stopAudio()
    const elapsed = Math.min(Math.max(0, Date.now() - originRef.current), sessionRef.current.totalMs)
    elapsedRef.current = elapsed
    setElapsedMs(elapsed)
    if (elapsed >= sessionRef.current.totalMs) {
      screenRef.current = 'done'
      setScreen('done')
      return
    }
    screenRef.current = 'paused'
    setScreen('paused')
  }

  const beginCountdown = () => {
    if (screenRef.current !== 'ready' && screenRef.current !== 'done') return
    clearTimers()
    stopAudio()
    elapsedRef.current = 0
    cueRef.current = null
    setElapsedMs(0)
    setCountdown(3)
    screenRef.current = 'countdown'
    setScreen('countdown')
    ;[1, 2].forEach((step) => {
      timersRef.current.push(
        setTimeout(() => {
          if (screenRef.current !== 'countdown') return
          setCountdown(3 - step)
        }, step * 1000),
      )
    })
    timersRef.current.push(
      setTimeout(() => {
        if (screenRef.current !== 'countdown') return
        startTraining()
      }, 3000),
    )
  }

  const toggleSound = () => {
    const next = !soundOnRef.current
    soundOnRef.current = next
    setSoundOn(next)
    writeSoundEnabled(next)
    if (!next) stopAudio()
  }

  const resetReady = () => {
    clearTimers()
    stopAudio()
    const next = createSession(Date.now())
    sessionRef.current = next
    setSession(next)
    elapsedRef.current = 0
    cueRef.current = null
    setElapsedMs(0)
    screenRef.current = 'ready'
    setScreen('ready')
  }

  useDidHide(() => {
    if (screenRef.current === 'training') pauseTraining()
    else if (screenRef.current === 'countdown') cancelCountdown()
  })

  useEffect(
    () => () => {
      clearTimers()
      destroyAudio()
    },
    [],
  )

  useShareAppMessage(() => ({
    title: '盆底肌训练：10分钟渐进组合',
    path: '/packages/tools/pelvic-floor/pelvic-floor',
  }))

  useShareTimeline(() => ({
    title: '盆底肌训练：1秒到6秒，跟着节奏收缩放松',
  }))

  const ready = screen === 'ready'
  const counting = screen === 'countdown'
  const paused = screen === 'paused'
  const done = screen === 'done'
  const live = screen === 'training' || paused
  const seconds = Math.ceil((snapshot.phaseDurationMs - snapshot.phaseElapsedMs) / 1000)
  const phase = snapshot.phase === 'contract' ? '收紧' : '放松'
  const action = {
    ready: { label: '开始今日训练', run: beginCountdown },
    countdown: { label: '取消倒计时', run: cancelCountdown },
    training: { label: '暂停训练', run: pauseTraining },
    paused: { label: '继续训练', run: startTraining },
    done: { label: '返回训练首页', run: resetReady },
  }[screen]

  return (
    <View className='morning'>
      <NavigationBar title='盆底肌训练' color='#163a68' />
      <ScrollView
        className='morning-scroll'
        scrollY
        enhanced
        showScrollbar={false}
        key={live ? 'live' : screen}
      >
        <View className='morning-header'>
          <Image className='morning-scene' src={morning} mode='scaleToFill' />
          {ready || done ? (
            <>
              <View className='morning-sun morning-dawn' />
              <View className='morning-intro'>
                <Text className='morning-title'>{done ? '训练完成' : '晨光律动'}</Text>
                <Text className='morning-subtitle'>
                  {done ? '完成了 10 分钟的练习' : '10 分钟 · 四种节奏随机组合'}
                </Text>
              </View>
            </>
          ) : (
            <View
              className={`morning-sun morning-clock ${paused || (!counting && snapshot.phase === 'relax') ? 'morning-cool' : ''}`}
            >
              <Text className='morning-phase'>{counting ? '准备开始' : paused ? '已暂停' : phase}</Text>
              {paused ? (
                <Text className='morning-paused'>{phase}还剩 {seconds} 秒</Text>
              ) : (
                <View className='morning-number'>
                  <Text>{counting ? countdown : seconds}</Text>
                  {!counting && <Text className='morning-unit'>秒</Text>}
                </View>
              )}
            </View>
          )}
        </View>

        <View className='morning-body'>
          {done ? (
            <View className='morning-panel'>
              <Text className='morning-heading'>本次训练</Text>
              <View className='morning-stats'>
                {[
                  ['10 分钟', '训练时长'],
                  [session.stages.length + ' 组', '节奏组合'],
                  [session.stages.reduce((sum, stage) => sum + stage.reps, 0) + ' 次', '收放次数'],
                ].map(([value, label]) => (
                  <View key={label} className='morning-stat'>
                    <Text className='morning-value'>{value}</Text>
                    <Text className='morning-caption'>{label}</Text>
                  </View>
                ))}
              </View>
              <View className='morning-progress'>
                <Text>最后一组 · 收紧和放松各 {snapshot.intervalSeconds} 秒</Text>
                <Waveform samples={wave.samples} progress={1} />
              </View>
            </View>
          ) : (
            <View className='morning-panel'>
              <View className='morning-row'>
                <Text className='morning-heading'>
                  {live ? '第 ' + (snapshot.stageIndex + 1) + ' 组' : '首组节奏'}
                </Text>
                <Text className='morning-count'>
                  {live
                    ? `第 ${snapshot.repNumber} / ${snapshot.stageReps} 次`
                    : `重复 ${snapshot.stageReps} 次`}
                </Text>
              </View>
              <Waveform samples={wave.samples} progress={wave.progress} />
              <View className='morning-legend'>
                <View className='morning-key'>
                  <View className='morning-up' />
                  收紧 {snapshot.intervalSeconds} 秒
                </View>
                <View className='morning-key'>
                  <View className='morning-down' />
                  放松 {snapshot.intervalSeconds} 秒
                </View>
              </View>
              {live && (
                <View className='morning-progress'>
                  <View className='morning-row'>
                    <Text>剩余 {formatRemainClock(snapshot.remainingMs)}</Text>
                    <Text>共 10 分钟</Text>
                  </View>
                  <View className='morning-track'>
                    <View
                      className='morning-fill'
                      style={{ width: (elapsedMs / SESSION_MS) * 100 + '%' }}
                    />
                  </View>
                </View>
              )}
            </View>
          )}

          {!done && (
            <View
              className='morning-panel morning-row morning-sound'
              ariaRole='button'
              onClick={toggleSound}
              hoverClass='morning-press'
            >
              <Image
                className='morning-speaker'
                src={soundOn ? soundOnIcon : soundOffIcon}
                mode='aspectFit'
              />
              <Text className='morning-audio'>动作提示音</Text>
              <Text className='morning-caption'>{soundOn ? '已开启' : '已关闭'}</Text>
              <View className={`morning-switch ${soundOn ? 'morning-enabled' : ''}`}>
                <View className='morning-knob' />
              </View>
            </View>
          )}
          {ready && (
            <Text className='morning-note'>每组随机切换，收放各 1、2、4 或 6 秒。</Text>
          )}
          {counting && <Text className='morning-note'>调整好姿势，倒计时结束后跟随光点练习。</Text>}
        </View>
      </ScrollView>
      <View className='morning-dock'>
        {done && (
          <View
            className='morning-button'
            ariaRole='button'
            hoverClass='morning-press'
            onClick={beginCountdown}
          >
            再练一次
          </View>
        )}
        <View
          className={`morning-button ${done || counting ? 'morning-secondary' : ''}`}
          ariaRole='button'
          hoverClass='morning-press'
          onClick={action.run}
        >
          {screen === 'training' && <View className='morning-pause' />}
          {(ready || paused) && <View className='morning-play' />}
          {action.label}
        </View>
      </View>
    </View>
  )
}
