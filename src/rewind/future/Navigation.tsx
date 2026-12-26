import { Img, staticFile } from 'remotion';
import { Emblem, icon } from '../../components/ClientIcons';
import { layout, rebuildAt, switchAt } from './layout';
import { ease, ink, phases, tint, type Props } from '../timeline';

import { archive as tape } from './history';

export function Folder({
  size = 18,
  open = false,
}: {
  size?: number;
  open?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinejoin="round"
    >
      <path d="M2.3 18V5.6c0-1 .7-1.7 1.7-1.7h5.6l2.7 2.8h7.6q1.8 0 1.8 1.8V18q0 2-2 2H4.3q-2 0-2-2Z" />
      {open && <path d="M2.3 19 5 10h17l-2.4 10" />}
    </svg>
  );
}

function Archive({ s }: Props) {
  const { side: p, span, f, divide, merge } = s;
  const t = Math.max(0, f - 42);
  const cursor = (4.5 * t + 0.032 * t * t) * span(42, 56);
  const base = p(298.5, 263, 132, 127);
  const top = p(281, 243, 111, 109);
  const edge = p(336, 320, 310, 272);
  const left = p(86, 64, 81, 44);
  const scaleX = p(43, 26, 70, 16);
  const rail = divide - merge;
  const lock = span(44, 66);
  const { item: selected } = switchAt(f);
  const highlight = base + selected.row - cursor;
  const limit = p(924, 920, 966, 960);
  const tail = 1 - span(282, 309);
  const opacityAt = (y: number) =>
    1 -
    ease(y, base + p(535, 484, 382, 343), base + p(601, 525, 438, 405)) *
      (1 - tail);
  return (
    <div
      className="history"
      style={{ top, left: 0, width: edge, height: limit - top }}
    >
      <div
        className="rail-selection"
        style={{
          left: p(72, 51, 70, 10),
          right: p(23, 25, 13, 11),
          height: p(41, 37, 38, 36),
          top: highlight - top,
          opacity: ease(highlight, top, top + 18),
          borderRadius: p(11, 10, 9, 10),
        }}
      >
        <div
          style={{
            position: 'absolute',
            height: 7 + rail * 13,
            width: 7 - rail * 4,
            opacity:
              1 -
              span(135, 158) +
              span(178, 201) -
              span(239, 253) +
              span(279, 295),
            left: rail > 0.5 ? 0 : p(221, 224, 220, 232),
            top: '50%',
            transform: 'translateY(-50%)',
            background: '#96c3f8',
            borderRadius: 5,
          }}
        />
      </div>
      {tape.map(([d, value], i) => {
        const y = base + d - cursor;
        if (y < top - 220 || y > limit + 30) return null;
        const heading = value.startsWith('#');
        const folder = value.startsWith('/');
        const older = d >= 3461;
        const turn = value === '#2037' || value === '#2033';
        const title =
          turn && d - cursor < 12 ? '今天' : value.replace(/^[#/]/, '');
        const active = d === selected.row;
        const today = heading && d - cursor < 24 && d - cursor > -32;
        const approaching = turn
          ? ease(d - cursor, 393, 83) * (1 - ease(d - cursor, 27, 9))
          : 0;
        const len =
          (tape.slice(i + 1).find(([, name]) => name.startsWith('#'))?.[0] ??
            d) - d;
        const end = older && d >= 3690;
        const x =
          folder || end || (older && heading) ? p(86, 64, 81, 20) : left;
        const bright = 1 - ease(Math.abs(y - highlight), 15, 98);
        if (d === 42 && !active) return null;
        return (
          <div
            key={d}
            className="row"
            style={{
              position: 'absolute',
              top: y - top - 18,
              left: x,
              height: 36,
              gap: 10,
              fontSize: heading
                ? p(17.5, 16.5, 13, 13)
                : p(19.5, 18.5, 15.5, 15),
              color: heading
                ? today && !older
                  ? '#bbd5f2'
                  : ink(
                      145 + 74 * approaching,
                      159 + 73 * approaching,
                      180 + 75 * approaching,
                      1,
                    )
                : ink(229, 235, 246, 0.8 + 0.2 * Math.max(bright, divide)),
              opacity: opacityAt(y) * ease(y, top - 12, top + 15),
              fontWeight: active ? 520 : 410,
              letterSpacing: p(0.18, 0.12, 0, 0),
            }}
          >
            {heading && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    left: scaleX - x,
                    top: 17,
                    width: today ? 27 : 19 + 8 * approaching,
                    height: today ? 2 : 1,
                    background: today ? '#c3dcfc' : '#748299',
                    opacity: 1 - divide,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: scaleX - x,
                    top: 22,
                    width: 8,
                    height: Math.max(0, len - 6),
                    background:
                      'repeating-linear-gradient(#aabbd04d 0 1px,transparent 1px 8px)',
                    opacity: 1 - divide,
                  }}
                />
              </>
            )}
            {folder && <Folder size={16} open={title === '个人空间'} />}
            {title}
            {heading && /月|^20/.test(title) && (
              <div
                style={{
                  position: 'absolute',
                  left: edge - x - 38,
                  opacity: 1 - divide,
                }}
              >
                {icon('next', 13)}
              </div>
            )}
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: '100%',
          height: 100,
          background: 'linear-gradient(transparent,#181b20)',
          opacity: rail * tail,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: edge,
          height: 18,
          background: 'linear-gradient(#141720a0,transparent)',
          opacity: lock * (1 - merge),
        }}
      />
    </div>
  );
}

function Top({ s }: Props) {
  const { f } = s;
  const { integrated, edge, projects } = layout(f);
  const { item: selected } = switchAt(f);
  const p: Props['s']['header'] =
    f < rebuildAt ? s.header : (_a, _b, c, d) => c + (d - c) * integrated;
  const titleX =
    f < rebuildAt
      ? p(381, 362, 325, 255)
      : Math.max(146 + 109 * integrated, edge + 15 - projects * (32 / 272));
  const old = p(0, 0, 0, 1);
  const bar = p(0, 0, 1, 1);
  return (
    <>
      <div
        className="strip-top"
        style={{
          opacity: bar * (1 - ease(f, 242, 260)),
          height: 44 * (1 - ease(f, 242, 260)),
          background: tint(p, '151820', '151820', '15171b', '1b1b1e'),
          borderBottomColor: ink(255, 255, 255, 0.065 * (1 - old)),
        }}
      />
      {old > 0 && (
        <div
          className="strip-top"
          style={{
            height: 44 * old,
            background: '#161618',
            borderBottomColor: ink(255, 255, 255, 0.08 * old),
          }}
        />
      )}
      <div
        className="row"
        style={{
          position: 'absolute',
          left: p(37, 24, 18, 14),
          top: p(54, 39, 22, 22),
          transform: 'translateY(-50%)',
          gap: p(11, 10, 8, 8),
          fontSize: p(26, 24, 16, 14),
          letterSpacing: -0.5,
          fontWeight: 600,
          borderRadius: 8,
          height: 30,
          paddingInline: 10 * old,
          background: ink(255, 255, 255, 0.055 * old),
          boxShadow: 'inset 0 0 0 1px ' + ink(255, 255, 255, 0.085 * old),
        }}
      >
        <Emblem size={p(37, 33, 22, 18)} />
        {old < 0.55 ? 'ChatGPT' : 'Codex'}
        <div style={{ opacity: old }}>{icon('down', 13)}</div>
      </div>
      <div
        className="row"
        style={{
          position: 'absolute',
          left: p(235, 235, 159, 151),
          top: p(54, 39, 22, 22),
          transform: 'translateY(-50%)',
          color: '#a3adbc',
          gap: 19,
          opacity: 1 - bar + ease(old, 0.53, 1),
          clipPath:
            old > 0
              ? 'inset(0 ' + Math.max(0, 245 - titleX) + 'px 0 0)'
              : undefined,
        }}
      >
        {old > 0.1 ? (
          <>
            {icon('sidebar', 16)}
            <div style={{ transform: 'rotate(180deg)' }}>
              {icon('next', 15)}
            </div>
            {icon('next', 15)}
          </>
        ) : (
          <>
            {icon('search', p(24, 21, 18, 16))}
            {icon('sidebar', p(24, 21, 18, 16))}
          </>
        )}
      </div>
      <header
        style={{
          height: p(108, 88, 44, 44),
          left: titleX,
          padding: 0,
        }}
      >
        <div
          className="conversation"
          style={{
            gap: p(14, 10, 8, 8),
            fontSize: p(20, 19.5, 15.5, 15),
          }}
        >
          {selected.title}
          {bar < 1 && (
            <div style={{ opacity: 1 - bar }}>{icon('down', 16)}</div>
          )}
          <span
            style={{
              fontSize: 14,
              opacity: old,
              color: '#a0a0ad',
              fontWeight: 400,
            }}
          >
            · 个人空间
          </span>
        </div>
        <div
          className="right-tools"
          style={{ opacity: 1 - bar, fontSize: p(17.5, 16, 14, 14) }}
        >
          {icon('memory', p(24, 19, 16, 16), 1.56)}记忆
          <span>{icon('more', 23)}</span>
        </div>
        <div
          className="row"
          style={{
            position: 'absolute',
            right: 136,
            gap: 18,
            opacity: bar,
            color: '#abb2c0',
          }}
        >
          <div
            className="row"
            style={{
              opacity: old,
              gap: 8,
              fontSize: 13,
              borderRadius: 6,
              padding: '5px 11px',
              background: '#ffffff0f',
            }}
          >
            {icon('sidebar', 14)}本地目录
          </div>
          {icon('sidebar', 18)}
          <div style={{ opacity: old }}>{icon('more', 18)}</div>
        </div>
        <div
          className="windows"
          style={{
            gap: p(36, 30, 23, 24),
            paddingLeft: p(35, 27, 15, 14),
            paddingRight: p(31, 24, 18, 14),
          }}
        >
          {(['min', 'max', 'close'] as const).map((g) => (
            <div key={g}>{icon(g, p(18, 16, 14, 14))}</div>
          ))}
        </div>
      </header>
    </>
  );
}

function Side({ s }: Props) {
  const { side: p, span, dock, divide, merge } = s;
  const rail = divide - merge;
  const w = p(336, 320, 310, 272);
  const top = p(12, 0, 44, 44);
  const gap = 12 * (1 - dock);
  const bottom = p(1008, 1020, 1022, 1024);
  const shift = span(130, 156);
  const button = p(0, 0, 1, 1);
  const track = p(0, 0, 58, 0);
  const tone = tint(p, '151920', '12151c', '181b20', '161618');
  return (
    <>
      <aside
        style={{
          top,
          left: gap,
          width: w - gap,
          height: bottom - top,
          borderRadius: 26 * (1 - dock),
          background:
            'linear-gradient(175deg,' +
            tint(p, '181c23', '151922', '181b20', '161618') +
            ',' +
            tint(p, '0e1116', '0f1218', '181b20', '161618') +
            ')',
          borderRight: '1px solid #dae5fc12',
          boxShadow: '0 6px 47px -20px ' + ink(0, 0, 0, 0.3 * (1 - dock)),
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: track,
            background: tint(p, '101218', '11141a', '14161a', '161618'),
            position: 'absolute',
            top: 0,
            bottom: 0,
            borderRight: '1px solid #ffffff10',
            opacity: rail,
          }}
        />
      </aside>
      <div
        className="row"
        style={{
          position: 'absolute',
          left: p(55, 36, 29, 31),
          top: p(124, 102, 77, 74),
          transform: 'translate(-50%,-50%)',
          width: 38,
          height: 38,
          justifyContent: 'center',
          background: ink(156, 184, 222, 0.1 * rail),
          borderRadius: 11,
          color: '#dfe7f1',
        }}
      >
        {rail > 0.55 ? (
          <svg width="19" height="19" viewBox="0 0 20 20">
            <path
              d="M2 17V5q0-3 3-3h10q3 0 3 3v7q0 2-3 2H6Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        ) : (
          icon('new', p(25, 23, 18, 17))
        )}
      </div>
      <div
        className="row"
        style={{
          position: 'absolute',
          left: p(86, 64, 81, 48),
          top: p(124, 102, 76, 74),
          transform: 'translateY(-50%)',
          fontSize: p(20, 18, 15, 15),
          opacity: 1 - shift + span(259, 284),
        }}
      >
        新{merge > 0.1 ? '会话' : '对话'}
      </div>
      <div
        className="row"
        style={{
          position: 'absolute',
          left: p(43, 25, 20, 20),
          top: p(178, 150, 174, 160),
          transform: 'translateY(-50%)',
          fontSize: p(20, 18, 15, 15),
          gap: p(19, 16, 12, 12),
          color: '#c9d4e0',
          opacity: 1 - span(239, 269),
        }}
      >
        {divide > 0.65 ? <Folder /> : icon('layers', p(25, 23, 18, 18))}
        <span style={{ opacity: 1 - shift }}>资料库</span>
      </div>
      <div
        className="row"
        style={{
          position: 'absolute',
          left: p(43, 26, 80, 20),
          top: p(254, 214, 126, 124),
          transform: 'translateY(-50%)',
          color: '#929daa',
          fontSize: p(17, 16.5, 13, 13),
          opacity: 1 - shift,
        }}
      >
        对话记录
      </div>
      <div
        style={{
          position: 'absolute',
          left: 296 - 11 * dock - 256 * span(133, 179) - 3 * merge,
          top: 254 - 40 * dock - 89 * span(141, 172) - 2 * merge,
          transform: 'translate(-50%,-50%)',
          color: '#93a1b3',
          opacity: 1 - span(236, 263),
        }}
      >
        {icon('calendar', p(21, 19, 19, 18))}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 204,
          left: track / 2 - 10,
          color: '#93a1b3',
          opacity: rail * (1 - merge),
          transform: 'scaleX(' + rail + ')',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20">
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={3 + (i % 2) * 8}
              y={3 + Math.floor(i / 2) * 8}
              width="6"
              height="6"
              rx="1.4"
              stroke="currentColor"
              fill="none"
            />
          ))}
        </svg>
        <div
          style={{ margin: '22px 0', borderBottom: '1px solid #ffffff18' }}
        />
        {icon('plus', 20)}
      </div>
      <div
        className="row"
        style={{
          position: 'absolute',
          top: p(97, 82, 58, 56),
          left: p(62, 62, 70, 10),
          width: p(224, 225, 227, 207),
          height: 36,
          fontSize: 13,
          background: ink(10, 11, 16, 0.4 * (1 - merge)),
          border: '1px solid #ffffff12',
          borderRadius: 9,
          color: '#8c9aaf',
          gap: 8,
          paddingLeft: 11,
          opacity: button,
          transform: 'scaleX(' + button + ')',
          transformOrigin: 'right',
        }}
      >
        <div
          style={{ transform: 'translateX(' + 214 * span(242, 296) + 'px)' }}
        >
          {icon('search', 15)}
        </div>
        <span style={{ opacity: 1 - span(238, 249) }}>搜索对话</span>
      </div>
      <Archive s={s} />
      <div
        style={{
          position: 'absolute',
          left: p(12, 0, 70, 10),
          right: 1920 - w + p(0, 0, 13, 11),
          top: p(928, 944, 976, 970),
          height: 1,
          background: '#ffffff12',
          opacity: dock,
        }}
      />
      <div
        className="row"
        style={{
          position: 'absolute',
          top: p(965, 983, 990, 995),
          left: p(36, 24, 14, 18),
          transform: 'translateY(-50%)',
          gap: p(15, 13, 36, 11),
          fontSize: p(18.5, 17, 13, 14),
          color: '#d3dbe6',
        }}
      >
        <Img
          src={staticFile('images/avatar.png')}
          width={p(40, 36, 30, 30)}
          height={p(40, 36, 30, 30)}
          style={{ borderRadius: '50%' }}
        />
        {merge > 0.7 ? 'Jerry_FaGe' : '个人空间'}
        <span style={{ opacity: 1 - merge }}>{icon('down', 14)}</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: p(297, 285, 29, 29),
          top: 965 + 16 * dock - 31 * span(134, 150),
          transform: 'translate(-50%,-50%)',
          color: '#9aa7b9',
          opacity: 1 - merge,
        }}
      >
        {icon('settings', p(23, 22, 19, 18))}
      </div>
      <span
        style={{
          position: 'absolute',
          left: 229,
          top: 986,
          fontSize: 12,
          color: '#9096a4',
          opacity: merge,
        }}
      >
        本地
      </span>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 44,
          height: 3,
          width: w,
          background: tone,
          opacity: divide,
        }}
      />
    </>
  );
}

// The list slides *under* the stationary tool rail. Each viewport paints
// its own controls and scroll position, with no old geometry under Projects.
function Panes({ s }: Props) {
  const { f } = s;
  if (f < rebuildAt) return <Side s={s} />;
  const { list, rail, projects } = layout(f);
  const split = { ...phases(rebuildAt), f };
  const project = { ...phases(308), f };
  const viewport = (
    left: number,
    width: number,
    shift: number,
    state: Props['s'],
  ) => (
    <div
      style={{
        position: 'absolute',
        top: 44,
        bottom: 56,
        left,
        width,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -44,
          left: shift,
          width: 1920,
          height: 1080,
        }}
      >
        <Side s={state} />
      </div>
    </div>
  );
  return (
    <>
      {list > 0 && viewport(58, list, list - 310, split)}
      {rail > 0 && viewport(0, rail, rail - 58, split)}
      {projects > 0 && viewport(0, projects, projects - 272, project)}
    </>
  );
}

export function Navigation({ s }: Props) {
  return (
    <>
      <Panes s={s} />
      <Top s={s} />
    </>
  );
}
