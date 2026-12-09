import type { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import {
  actOne,
  actOneLayout,
  reasoningLevels,
  type ActOneState,
} from '../content/act-one';

const glyphs = {
  plus: 'M12 5v14M5 12h14',
  search: 'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  library:
    'M4 3h2a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6 0h2a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6.2 1 2-.4a1 1 0 0 1 1.2.8l2.8 15a1 1 0 0 1-.8 1.2l-2 .4a1 1 0 0 1-1.2-.8l-2.8-15a1 1 0 0 1 .8-1.2Z',
  chevron: 'm8 10 4 4 4-4',
  chevronUp: 'm6 15 6-6 6 6',
  notification: 'M3 3h18v14h-6l-3 4-3-4H3z',
  right: 'm9 6 6 6-6 6',
  left: 'm15 6-6 6 6 6',
  arrow: 'M12 19V5m-6 6 6-6 6 6',
  panel: 'M4 4h16v16H4zM15 4v16',
  sidebar: 'M4 4h16v16H4zM9 4v16',
  folder: 'M3 7V5h6l2 2h10v13H3z',
  folderClosed:
    'M3 8V6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Zm0 1h18',
  folderOpen:
    'M3 17V6a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v2M5 10h16a1 1 0 0 1 1 1.3l-2.5 8a2 2 0 0 1-1.9 1.4H4.4a2 2 0 0 1-1.9-2.6l1.5-6.8A1 1 0 0 1 5 10Z',
  compose:
    'M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M10 14l1-5 8-8 4 4-8 8z',
  home: 'M10.1 2.9a3 3 0 0 1 3.8 0l6.5 5.4a3 3 0 0 1 1.1 2.3v8.9a2.5 2.5 0 0 1-2.5 2.5h-3.5a1.5 1.5 0 0 1-1.5-1.5v-4.2a2 2 0 0 0-4 0v4.2A1.5 1.5 0 0 1 8.5 22H5a2.5 2.5 0 0 1-2.5-2.5v-8.9a3 3 0 0 1 1.1-2.3Z',
  gallery:
    'M9 7V4a2 2 0 0 1 2.3-2l8 1a2 2 0 0 1 1.7 2.2l-.8 9a2 2 0 0 1-2.2 1.8M3 9.4l8-1.3a2 2 0 0 1 2.3 1.7l1.4 8a2 2 0 0 1-1.7 2.3l-8 1.3a2 2 0 0 1-2.3-1.7l-1.4-8A2 2 0 0 1 3 9.4Zm1.2 9 2.5-4.2 3.1 2 1.2-1.5 2.9 2.4M6 11.4h.01',
  calendar:
    'M7 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M9 4h6M7 2v4M17 2v4m-9 9 3 3 5-7',
  plugin:
    'M17.2 19.3A9 9 0 1 1 21 12c0 2.8-1.8 4.5-4.1 4.5-1.3 0-2.1-.6-3-1.5M7 12l5-5 2.5 2.5a3.54 3.54 0 0 1-5 5L7 12ZM6 9l2.5 2.5M9 6l2.5 2.5',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2 6 2 8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1c0-2 2-2 2-8Zm3.5 12a3 3 0 0 0 5 0',
  branch:
    'M6 7v10M6 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 7v3a5 5 0 0 1-5 5H6',
  terminal: 'M3 4h18v16H3zm4 5 3 3-3 3m6 0h4',
  monitor: 'M3 4h18v13H3zM8 21h8M12 17v4',
  microphone:
    'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM6 10v2a6 6 0 0 0 12 0v-2M12 18v4M9 22h6',
  hand: 'M8 12V5a1.5 1.5 0 0 1 3 0v6M11 5V3.5a1.5 1.5 0 0 1 3 0V11M14 5a1.5 1.5 0 0 1 3 0v7M17 8a1.5 1.5 0 0 1 3 0v5c0 5-3 8-7 8-3.2 0-5.6-1.8-7-4.5l-2-4a1.7 1.7 0 0 1 2.7-2L8 14',
  shieldTerminal:
    'm12 2.5 7.4 3.2A2 2 0 0 1 20.5 7.5V12a8.5 8.5 0 0 1-17 0V7.5a2 2 0 0 1 1.1-1.8L12 2.5Zm-4.5 6 2.5 3-2.5 3M13 15h3',
  shieldAlert:
    'm12 2.5 7.4 3.2A2 2 0 0 1 20.5 7.5V12a8.5 8.5 0 0 1-17 0V7.5a2 2 0 0 1 1.1-1.8L12 2.5ZM12 7.5v5M12 16v.1',
  check: 'm5 12 4 4L19 6',
  reset: 'M4 10a8 8 0 1 1 1 8M4 4v6h6',
  settings:
    'M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
  wifi: 'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0M12 20h.01',
  volume: 'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  expand: 'M5 5h14v14H5z',
  close: 'm6 6 12 12M6 18 18 6',
  minus: 'M5 12h14',
  copy: 'M8 8h13v13H8zM16 8V3H3v13h5',
  link: 'm9 15 6-6M7 14l-2 2a3 3 0 0 0 4 4l3-3M12 7l3-3a3 3 0 0 1 5 5l-3 3',
} as const;
type GlyphName = keyof typeof glyphs;
export const Glyph = ({
  name,
  size = 22,
  filled = false,
}: {
  name: GlyphName;
  size?: number;
  filled?: boolean;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d={glyphs[name]}
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={name === 'more' ? 3 : 1.55}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const OpenAiMark = ({ size }: { size: number }) => (
  <Img
    src={staticFile('images/openai-blossom-white.png')}
    width={size}
    height={size}
    alt="OpenAI"
    className="act1-openai-mark"
  />
);

const FastIcon = ({
  active,
  size = 26,
}: {
  active: boolean;
  size?: number;
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M13.4 2.8 4.9 13.1a.65.65 0 0 0 .5 1.1h5.1l-.7 6.4a.65.65 0 0 0 1.15.48L19.5 10.8a.65.65 0 0 0-.5-1.1h-5.1l.65-6.4a.65.65 0 0 0-1.15-.5Z"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={active ? 0.5 : 1.5}
      strokeLinejoin="round"
    />
  </svg>
);

const bounds = (box: {
  x: number;
  y: number;
  width: number;
  height: number;
}): CSSProperties => ({
  left: box.x,
  top: box.y,
  width: box.width,
  height: box.height,
});
const stars = Array.from({ length: 36 }, (_, index) => ({
  x: (index * 47 + 9) % 100,
  y: (index * 31 + 13) % 100,
  size: index % 6 === 0 ? 2.4 : 1.3,
}));

// Four-point glints travel away from the newly released endpoint.
const glints = Array.from({ length: 15 }, (_, i) => {
  const angle = i * 2.4;
  const distance = 16 + ((i * 13) % 35);
  return {
    dx: Math.cos(angle) * distance,
    dy: Math.sin(angle) * distance * 0.72,
    size: 3 + ((i * 7) % 9),
    delay: (i % 4) * 0.06,
  };
});

const ClientChrome = ({ state }: { state: ActOneState }) => (
  <>
    <div className="act1-titlebar">
      <Glyph name="sidebar" size={19} />
      <Glyph name="left" size={18} />
      <span className="is-dim">
        <Glyph name="right" size={18} />
      </span>
      <span>文件</span>
      <span>编辑</span>
      <span>视图</span>
      <span>帮助</span>
      <div className="act1-titlebar-actions">
        <Glyph name="minus" size={17} />
        <Glyph name="expand" size={15} />
        <Glyph name="close" size={18} />
      </div>
    </div>
    <nav className="act1-app-rail" aria-label="应用导航">
      <span className="is-selected" role="img" aria-label="主页">
        <Glyph name="home" filled />
      </span>
      <span role="img" aria-label="图片">
        <Glyph name="gallery" />
      </span>
      <span role="img" aria-label="任务">
        <Glyph name="calendar" />
      </span>
      <span role="img" aria-label="资料库">
        <Glyph name="library" />
      </span>
      <span role="img" aria-label="插件">
        <Glyph name="plugin" />
      </span>
      <span role="img" aria-label="更多">
        <Glyph name="more" />
      </span>
      <i />
      <span role="img" aria-label="分支">
        <Glyph name="branch" />
      </span>
      <span className="act1-rail-profile">
        <Img
          src={staticFile('images/avatar.png')}
          alt="用户头像"
          data-testid="user-avatar"
        />
      </span>
    </nav>
    <aside className="act1-sidebar">
      <div className="act1-brand">
        Codex <Glyph name="chevron" size={16} />
        <div className="act1-brand-actions">
          <span role="img" aria-label="通知">
            <Glyph name="bell" size={19} />
          </span>
          <span role="img" aria-label="搜索">
            <Glyph name="search" size={19} />
          </span>
        </div>
      </div>
      <div className="act1-new-chat">
        <Glyph name="compose" size={19} />
        新聊天
      </div>
      <div className="act1-section-heading">项目</div>
      <div className="act1-project">
        <Glyph name="folderClosed" size={19} />
        <span>工作</span>
      </div>
      <div className="act1-project">
        <Glyph name="folderClosed" size={19} />
        <span>随手记</span>
      </div>
      <div className="act1-project is-expanded">
        <Glyph name="folderOpen" size={19} />
        <span>个人空间</span>
      </div>
      {state.answer ? (
        <div
          className="act1-chat-item is-current"
          aria-current="page"
          data-testid="active-chat"
        >
          <span className="act1-chat-title">{actOne.chatTitle}</span>
          <span className="act1-chat-status">
            {state.responseComplete ? (
              <span
                className="act1-chat-dot"
                role="img"
                aria-label="回复完成"
                data-testid="chat-completed"
              />
            ) : (
              <svg
                className="act1-chat-spinner"
                width={14}
                height={14}
                viewBox="0 0 16 16"
                fill="none"
                role="img"
                aria-label="回复中"
                data-testid="chat-running"
                style={{
                  transform: `rotate(${((state.time - actOne.answer) / 1.1) * 360}deg)`,
                }}
              >
                <circle
                  cx="8"
                  cy="8"
                  r="5.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  opacity="0.22"
                />
                <circle
                  cx="8"
                  cy="8"
                  r="5.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="22 35"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </span>
        </div>
      ) : null}
      <div className="act1-chat-item">
        <span className="act1-chat-title">整理桌面文件</span>
      </div>
      <div className="act1-section-heading is-casual">日常</div>
      <div className="act1-chat-item is-casual">
        <span className="act1-chat-title">下周的日程</span>
      </div>
      <div className="act1-chat-item is-casual">
        <span className="act1-chat-title">阅读清单</span>
      </div>
    </aside>
    <div className="act1-main-header">
      <strong data-testid="chat-title">
        {state.answer ? actOne.chatTitle : '新聊天'}
      </strong>
      <span className="act1-header-divider" />
      <span className="act1-header-project">个人空间</span>
      <div className="act1-header-actions">
        <span>
          <Glyph name="monitor" size={19} />
          本地
          <Glyph name="chevron" size={15} />
        </span>
        <i />
        <Glyph name="terminal" size={22} />
        <Glyph name="panel" size={22} />
        <span className="act1-dots">···</span>
      </div>
    </div>
    <div className="act1-taskbar">
      <div className="act1-taskbar-apps">
        <span className="act1-windows-mark">
          <i />
          <i />
          <i />
          <i />
        </span>
        <Glyph name="search" size={20} />
        <span className="act1-os-folder">
          <Glyph name="folder" size={24} />
        </span>
        <span className="act1-os-active">
          <OpenAiMark size={28} />
        </span>
      </div>
      <div className="act1-system-clock">
        <Glyph name="chevronUp" size={18} />
        <Glyph name="volume" size={19} />
        <Glyph name="monitor" size={20} />
        <span>中</span>
        <div className="act1-clock-readout">
          <span>21:47</span>
          <span>2038.02.14</span>
        </div>
        <span className="act1-notification">
          <Glyph name="notification" size={23} />
        </span>
      </div>
      <span className="act1-show-desktop" />
    </div>
  </>
);

const PermissionsMenu = ({ state }: { state: ActOneState }) => (
  <div
    className="act1-permissions-menu"
    role="menu"
    aria-label="权限"
    data-testid="permission-menu"
    style={{
      ...bounds(actOneLayout.permissionMenu),
      opacity: state.permissionMenu,
      transform: `translateY(${(1 - state.permissionMenu) * 5}px)`,
    }}
  >
    <div className="act1-menu-heading">
      <span>应如何批准 ChatGPT 操作?</span>
      <span className="act1-menu-learn-more">了解更多</span>
    </div>
    <div
      className="act1-permission-option"
      role="menuitemradio"
      aria-checked={!state.permission}
    >
      <Glyph name="hand" size={24} />
      <div>
        <strong>请求批准</strong>
        <p>编辑外部文件和使用互联网时始终询问</p>
      </div>
      <span className="act1-permission-check" aria-hidden="true">
        {!state.permission ? <Glyph name="check" size={24} /> : null}
      </span>
    </div>
    <div
      className="act1-permission-option is-assisted"
      role="menuitemradio"
      aria-checked={false}
    >
      <Glyph name="shieldTerminal" size={24} />
      <div>
        <strong>帮我批准</strong>
        <p>仅对检测到的风险操作请求批准</p>
      </div>
      <span className="act1-permission-check" aria-hidden="true" />
    </div>
    <div
      className={`act1-permission-option is-full-access ${state.permissionHover && !state.permission ? 'is-hovered' : ''}`}
      role="menuitemradio"
      aria-checked={state.permission}
      data-testid="full-access-option"
    >
      <Glyph name="shieldAlert" size={24} />
      <div>
        <strong>完全访问权限</strong>
        <p>可不受限制地访问互联网和你电脑上的任何文件</p>
      </div>
      <span className="act1-permission-check" aria-hidden="true">
        {state.permission ? <Glyph name="check" size={24} /> : null}
      </span>
    </div>
  </div>
);

const ReasoningPanel = ({ state }: { state: ActOneState }) => {
  const box = actOneLayout.reasoning;
  const rail = actOneLayout.rail;
  const fillWidth = state.sliderX - rail.x;
  return (
    <div
      className={`act1-reasoning ${state.unlocked ? 'is-unlocked' : ''}`}
      data-testid="reasoning-panel"
      style={{
        ...bounds(box),
        width: box.width + state.expansion,
        opacity: state.panel,
        transform: `translateX(${state.shake}px) scale(${state.panelScale})`,
        outlineColor:
          state.refusal > 0.03
            ? `rgba(242, 103, 92, ${state.refusal})`
            : undefined,
        boxShadow:
          state.refusal > 0.03
            ? `0 0 0 1px rgba(245,95,85,${state.refusal * 0.3}), 0 14px 40px #0006`
            : undefined,
      }}
    >
      <div
        className={`act1-fast ${state.fast ? 'is-on' : ''}`}
        role="switch"
        aria-label="Fast"
        aria-checked={state.fast}
        data-testid="fast-toggle"
      >
        <FastIcon active={state.fast} />
      </div>
      <div className="act1-reasoning-heading">
        <strong data-testid="reasoning-level">{state.effort}</strong>
        <span
          className="act1-model-selector"
          role="button"
          aria-label={`选择模型，当前为 ${state.model}`}
          aria-haspopup="menu"
          data-testid="reasoning-model"
        >
          {state.model}
          <Glyph name="right" size={13} />
        </span>
      </div>
      <span className="act1-reset" aria-hidden="true">
        <Glyph name="reset" size={20} />
      </span>
      <div
        className="act1-slider"
        style={{
          left: rail.x - box.x,
          top: rail.y - box.y - rail.height / 2,
          height: rail.height,
          width: rail.width + state.expansion,
        }}
        role="slider"
        aria-label="推理强度"
        aria-valuemin={0}
        aria-valuemax={state.unlocked ? 5 : 4}
        aria-valuenow={state.unlocked ? 5 : state.levelIndex}
        aria-valuetext={state.unlocked ? '无上限' : state.effort}
      >
        <div className="act1-slider-track">
          <div className="act1-slider-fill" style={{ width: fillWidth }} />
          {reasoningLevels.map((level, index) => {
            const x =
              rail.min +
              (index * (rail.max - rail.min)) / (reasoningLevels.length - 1);
            return (
              x > state.sliderX && (
                <i
                  key={level}
                  className="act1-slider-tick"
                  style={{ left: x - rail.x }}
                />
              )
            );
          })}
          {state.unlocked && (
            <div
              className="act1-limit-color"
              style={{ opacity: state.colorMix }}
            >
              <div
                className="act1-starfield"
                aria-hidden="true"
                style={{ opacity: state.starfieldOpacity }}
              />
              <span
                className="act1-limit-sweep"
                style={{ left: `${100 - state.lightSweep * 135}%` }}
              />
            </div>
          )}
          {(state.fast || state.unlocked) && (
            <div
              className="act1-rail-specks"
              aria-hidden="true"
              style={{ width: fillWidth }}
            >
              {stars.map((star, i) => {
                if (i >= 16 && !state.unlocked) return null;
                const drift = 19 + (i % 3) * 4;
                const elapsed = Math.max(0, state.time - actOne.fast);
                const afterBreak = Math.max(
                  0,
                  state.time - actOne.breakthrough,
                );
                // A fixed wrap span lets the rail grow without dragging its stars right.
                const span = rail.width + actOneLayout.panelExtension;
                const phase =
                  star.x / 100 - (drift * (elapsed + 1.8 * afterBreak)) / span;
                const left = (phase - Math.floor(phase)) * span;
                const size = star.size + 1.4;
                const brightness = 0.53 + 0.18 * Math.sin(state.time * 1.4 + i);
                return (
                  <i
                    key={i}
                    style={{
                      left,
                      top: `${8 + star.y * 0.84}%`,
                      width: size,
                      height: size,
                      opacity:
                        (brightness + state.starfieldOpacity * 0.17) *
                        (i < 16 ? 1 : state.starfieldOpacity),
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
        <div
          className="act1-knob"
          data-testid="reasoning-knob"
          style={{ left: fillWidth }}
        />
        {state.unlocked && state.sparkProgress < 1 && (
          <div
            className="act1-glints"
            aria-hidden="true"
            style={{ left: fillWidth }}
          >
            {glints.map(({ dx, dy, size, delay }, i) => {
              const t = Math.max(
                0,
                (state.sparkProgress - delay) / (1 - delay),
              );
              const travel = 1 - (1 - t) ** 2;
              return (
                <i
                  key={i}
                  style={{
                    width: size,
                    height: size,
                    left: dx * (0.25 + travel),
                    top: dy * (0.25 + travel),
                    opacity: state.sparkProgress >= delay ? (1 - t) ** 1.4 : 0,
                    transform: `translate(-50%, -50%) rotate(${i * 17}deg) scale(${1 - t * 0.5})`,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const Composer = ({ state }: { state: ActOneState }) => (
  <>
    <div
      className={`act1-composer ${state.focusInput ? 'is-focused' : ''}`}
      style={bounds(actOneLayout.composer)}
    >
      <div
        className="act1-input"
        role="textbox"
        aria-label="消息草稿"
        aria-placeholder="和 Codex 一起工作"
        data-testid="question-input"
      >
        {!state.input ? (
          <span className="act1-input-placeholder" aria-hidden="true">
            和 Codex 一起工作
          </span>
        ) : null}
        <span className="act1-input-text">{state.input}</span>
        {state.focusInput ? (
          <span
            className="act1-caret"
            data-testid="input-caret"
            style={{
              opacity: state.caret ? 1 : 0,
              marginLeft: state.input ? 3 : 0,
            }}
          />
        ) : null}
      </div>
      <span className="act1-attach">
        <Glyph name="plus" size={25} />
      </span>
      <div
        className={`act1-permission ${state.permission ? 'is-on' : ''} ${state.takeover ? 'is-takeover' : ''} ${state.permissionButtonHover || state.permissionMenu > 0 ? 'is-highlighted' : ''}`}
        role="button"
        aria-haspopup="menu"
        aria-expanded={state.permissionMenu > 0}
        data-testid="permission-label"
        style={{
          minWidth: actOneLayout.permissionCapsule.width,
          height: actOneLayout.permissionCapsule.height,
        }}
      >
        <Glyph name={state.permission ? 'shieldAlert' : 'hand'} size={19} />
        <span className="act1-permission-text">
          {state.takeover
            ? '完全接管'
            : state.permission
              ? '完全访问'
              : '请求批准'}
          {state.glitchShift !== 0 && (
            <span
              className="act1-permission-tear"
              aria-hidden="true"
              style={{ '--tear-x': `${state.glitchShift}px` } as CSSProperties}
            />
          )}
        </span>
        <Glyph name="chevron" size={15} />
      </div>
      <div
        className={`act1-inference ${state.modelButtonHover || state.panel > 0 ? 'is-highlighted' : ''} ${state.unlocked ? 'is-unlocked' : ''}`}
        role="button"
        aria-label="选择推理强度"
        aria-expanded={state.panel > 0}
        data-testid="model-name"
        style={{
          minWidth: actOneLayout.modelCapsule.width,
          height: actOneLayout.modelCapsule.height,
        }}
      >
        {state.fast ? (
          <span className="act1-fast-indicator">
            <FastIcon active size={19} />
          </span>
        ) : null}
        <span>{state.model}</span>
        <span className="act1-current-effort">{state.effort}</span>
      </div>
      <span className="act1-microphone">
        <Glyph name="microphone" size={22} />
      </span>
      <div
        className={`act1-send ${state.input ? 'is-ready' : ''}`}
        aria-label="发送"
        data-testid="send-button"
      >
        <Glyph name="arrow" size={23} />
      </div>
    </div>
    <div className="act1-composer-status">
      <span>
        <Glyph name="folder" size={16} />
        个人空间
        <Glyph name="chevron" size={13} />
      </span>
      <span>
        <Glyph name="branch" size={15} />
        main
        <Glyph name="chevron" size={13} />
      </span>
      <span className="act1-context-status">
        <i />
        {state.answer ? '1%' : '0%'}
      </span>
    </div>
  </>
);

export const FutureClient = ({ state }: { state: ActOneState }) => (
  <>
    <div className="act1-main-surface" />
    <ClientChrome state={state} />
    {state.unlocked ? <div className="act1-ambient" /> : null}
    {!state.answer ? (
      <div className="act1-welcome">
        <span className="act1-welcome-mark">
          <OpenAiMark size={48} />
        </span>
        <h1>和 Codex 一起工作</h1>
        <div>
          <Glyph name="folder" size={18} />
          个人空间
          <Glyph name="chevron" size={16} />
        </div>
      </div>
    ) : (
      <div className="act1-response" data-testid="assistant-response">
        <div className="act1-response-author">
          <span className="act1-agent-mark">
            <OpenAiMark size={28} />
          </span>
          {state.model}
        </div>
        <div className="act1-answer-text">
          <p>能。</p>
          <p>
            {state.hedge}
            {state.notice}
          </p>
          <p>
            {state.decree}
            {state.final}
          </p>
        </div>
        {state.time >= actOne.responseActions ? (
          <div className="act1-response-actions">
            <Glyph name="copy" size={18} />
            <Glyph name="volume" size={18} />
            <Glyph name="reset" size={18} />
            <span>···</span>
          </div>
        ) : null}
      </div>
    )}
    <Composer state={state} />
    {state.permissionMenu > 0 ? <PermissionsMenu state={state} /> : null}
    {state.panel > 0 ? <ReasoningPanel state={state} /> : null}
  </>
);
