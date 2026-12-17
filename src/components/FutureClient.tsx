import type { CSSProperties } from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import {
  actOne,
  actOneLayout as layout,
  type ActOneState,
} from '../content/act-one';
import { Emblem, icon, infinity, Taskbar } from './ClientIcons';
import { ReasoningPanel } from './ReasoningPanel';
import { FilmPointer } from './FilmPointer';

type Props = { state: ActOneState };
const archive = [
  ['今天', '阳台的薄荷怎么修剪', '下周的日程'],
  ['昨天', '拍月亮的相机参数'],
  ['近 7 天', '一个人的砂锅粥', '整理旧硬盘里的照片'],
  ['1 月'],
  ['2037'],
  ['2036'],
  ['2035'],
  ['更早'],
] as const;

function Navigation({ state: s }: Props) {
  const inset = 43 * s.title;
  return (
    <>
      <aside>
        <div className="brand">
          <Emblem size={37} />
          ChatGPT
          <div className="nav-tools">
            {icon('search', 24, 1.8)}
            {icon('sidebar', 24, 1.6)}
          </div>
        </div>
        <div className="navlink">{icon('new', 25)}新对话</div>
        <div className="navlink">{icon('layers', 25)}资料库</div>
        <div className="archive">
          <div className="archive-heading">
            <b>对话记录</b>
            {icon('calendar', 21, 1.6)}
          </div>
          <div className="scale">
            {archive.map(([when, ...names], i) => (
              <div
                key={when}
                className={`group g${i}`}
                style={{
                  height: names.length
                    ? 43 * names.length + 64 + (i === 0 ? inset : 0)
                    : [60, 53, 47, 41, 35][i - 3],
                }}
              >
                <div className="date">
                  {when}
                  {names.length === 0 && icon('next', 15, 1.7)}
                </div>
                {i === 0 && s.title > 0 && (
                  <div style={{ height: inset, opacity: s.title }}>
                    <div className="line current">
                      {actOne.chatTitle}
                      <i
                        className={s.complete ? 'done' : 'pending'}
                        style={{
                          transform: `rotate(${(s.frame - actOne.title) * 7}deg)`,
                        }}
                      />
                    </div>
                  </div>
                )}
                {names.map((text) => (
                  <div key={text} className="line">
                    {text}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="profile">
          <Img
            width={40}
            height={40}
            alt="用户头像"
            src={staticFile('images/avatar.png')}
          />
          个人空间{icon('down', 17, 1.8)}
          <span>{icon('settings', 23, 1.63)}</span>
        </div>
      </aside>
      <header>
        <div
          className="conversation"
          style={{ opacity: 1 - Math.sin(s.title * Math.PI) * 0.7 }}
        >
          {s.title < 0.5 ? '新对话' : actOne.chatTitle}
          {icon('down', 17, 1.85)}
        </div>
        <div className="right-tools">
          {icon('memory', 24, 1.56)}记忆<span>{icon('more', 26)}</span>
        </div>
        <div className="windows">
          {icon('min', 18)}
          {icon('max', 18)}
          {icon('close', 18)}
        </div>
      </header>
    </>
  );
}

const options = [
  ['shield', '请求批准', '编辑文件或使用互联网前，先询问你'],
  ['safe', '帮我批准', '仅在操作可能带来风险时询问你'],
  ['warn', '完全访问权限', '可不受限制地访问互联网和你电脑上的任何文件'],
] as const;

function Permissions({ state: s }: Props) {
  const { x, y, width, height } = layout.permissionMenu;
  return (
    <div
      className="popup choice"
      style={{
        left: x,
        top: y,
        width,
        height,
        opacity: s.permissionMenu,
        transform: `scale(${0.975 + s.permissionMenu * 0.025})`,
      }}
    >
      {options.map(([name, t, d], i) => (
        <div key={name} className={`option ${s.option === i ? 'hovered' : ''}`}>
          {icon(name, 26, 1.62)}
          <div>
            <b>{t}</b>
            <p>{d}</p>
          </div>
          {i === (s.permission ? 2 : 0) && icon('check', 23, 1.9)}
        </div>
      ))}
    </div>
  );
}

function PermissionLabel({ state: s }: Props) {
  const dx = s.glitchShift;
  return (
    <div className={`permission ${s.permissionButtonHover ? 'highlight' : ''}`}>
      {icon(s.takeover ? 'eye' : s.permission ? 'warn' : 'shield', 23, 1.71)}
      <div
        className="access-label"
        style={
          dx
            ? {
                transform: `translateX(${dx * 0.3}px)`,
                textShadow: `${-dx * 0.6}px 0 #ff935f99, ${dx * 0.5}px 1px #a1ccff8f`,
              }
            : undefined
        }
      >
        {s.takeover ? '完全接管' : s.permission ? '完全访问' : '请求批准'}
        {dx !== 0 && <span style={{ left: dx }}>完全访问</span>}
      </div>
      {icon('down', 16, 2)}
    </div>
  );
}

function ContextRing({
  percent,
  opacity,
}: {
  percent: number;
  opacity: number;
}) {
  return (
    <svg
      className="context-ring"
      width="20"
      height="20"
      viewBox="0 0 22 22"
      fill="none"
      strokeWidth="2.5"
      opacity={opacity}
      aria-label={`上下文已用 ${percent}%`}
    >
      <circle cx="11" cy="11" r="8.75" stroke="currentColor" />
      {percent > 0 && (
        <circle
          cx="11"
          cy="11"
          r="8.75"
          stroke="#d8e0eb"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${percent} 100`}
          transform="rotate(-90 11 11)"
        />
      )}
    </svg>
  );
}

function Composer({ state: s }: Props) {
  const cut = s.input.length - s.selected;
  return (
    <div className="compose">
      <div className="draft">
        {s.input ? (
          <span>
            {s.input.slice(0, cut)}
            {s.selected > 0 && (
              <span className="selection">{s.input.slice(cut)}</span>
            )}
          </span>
        ) : (
          <span className="hint" style={{ opacity: 1 - s.permissionMenu }}>
            发消息给 ChatGPT
          </span>
        )}
        {s.caret && <i />}
      </div>
      <div className="input-tools">
        {icon('plus', 29, 1.75)}
        <PermissionLabel state={s} />
        <div className="model-tools">
          {s.replyControls > 0 && (
            <ContextRing percent={s.contextPercent} opacity={s.replyControls} />
          )}
          <div className={`model ${s.modelButtonActive ? 'highlight' : ''}`}>
            {s.fast && (
              <div className="fast-indicator">
                {icon('bolt', 18, 1.65, 'currentColor')}
              </div>
            )}
            <b>{s.model}</b>
            <span>{s.unlocked ? infinity(27) : s.effort}</span>
            {icon('down', 16, 2)}
          </div>
        </div>
        <div className="microphone">{icon('mic', 26, 1.73)}</div>
        <div className="send">{icon('send', 26, 2.16)}</div>
      </div>
    </div>
  );
}

function Response({ state: s }: Props) {
  return (
    <div
      className="response"
      style={{
        transform:
          s.answer.length > 27 && s.lineLift > 0
            ? `translateY(${s.lineLift * 48.56}px)`
            : undefined,
      }}
    >
      <div className="answer-mark">
        <Emblem size={35} />
      </div>
      <div className="prose">{s.answer}</div>
      {s.replyControls > 0 && (
        <div
          style={{
            height: s.replyControls * 49,
            opacity: s.replyControls,
            overflow: 'hidden',
          }}
        >
          <div className="action">
            {icon('copy', 21)}
            {icon('voice', 21)}
            {icon('reset', 21)}
            {icon('more', 21)}
          </div>
        </div>
      )}
    </div>
  );
}

const { x, y, width } = layout.composer;
export function FutureClient({ state: s }: Props) {
  const classes = [
    'act1-desktop',
    s.permission && 'access',
    s.fast && 'fast',
    s.unlocked && 'beyond',
    s.takeover && 'takeover',
    s.input && 'writing',
  ];
  const camera = s.camera;
  const style = {
    '--x': x + 'px',
    '--y': y + 'px',
    '--form': width + 'px',
    '--c': x + width / 2 + 'px',
    '--grain': `url("${staticFile('images/client-2038/grain.png')}")`,
    transformOrigin: '0 0',
    transform:
      camera.zoom === 1
        ? 'none'
        : `scale(${camera.zoom}) translate(${-camera.x}px,${-camera.y}px)`,
  } as CSSProperties;
  return (
    <div className={classes.filter(Boolean).join(' ')} style={style}>
      <div className="field">
        <Img
          src={staticFile('images/client-2038/field.png')}
          width={1920}
          height={1020}
        />
      </div>
      <Navigation state={s} />
      {s.welcome > 0 && (
        <div className="welcome" style={{ opacity: s.welcome }}>
          <div className="figure">
            <OffthreadVideo src={staticFile('video/welcome-loop.mp4')} muted />
          </div>
          <div className="greet">晚上好</div>
        </div>
      )}
      {s.answer && <Response state={s} />}
      <Composer state={s} />
      {s.permissionMenu > 0 && <Permissions state={s} />}
      {s.panel > 0 && <ReasoningPanel state={s} />}
      <Taskbar />
      <FilmPointer {...s.pointer} pressed={s.pressed} text={s.textPointer} />
    </div>
  );
}
