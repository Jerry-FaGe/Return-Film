import { Img, staticFile, useCurrentFrame } from 'remotion';
import { actTwo, getActTwoState } from '../../content/act-two';
import { actThree } from '../../content/act-three';
import { actOne, pointerAt } from '../../content/act-one';
import { FilmPointer } from '../../components/FilmPointer';
import { Thread } from '../../components/ThoughtIcons';
import { Emblem, icon, infinity, Taskbar } from '../../components/ClientIcons';

import { ink, phases, tint, type Props } from '../timeline';
import { Navigation } from './Navigation';
import { Transcript } from './Transcript';

const carried = actTwo.durationInFrames + actThree.durationInFrames;
const pointer = pointerAt(1799);
const last = getActTwoState(carried - 1);
const prior = getActTwoState(actTwo.search - 1);

function FirstReply({ s: { f, span } }: Props) {
  // Undo the original line break separately. The first line remains on its
  // baseline until the last character of the second line is gone.
  const beats = [
    [0, actOne.response.length],
    [4, 53],
    [7, 51],
    [10, 49],
    [12, 47],
    [14, 44],
    [16, 41],
    [18, 38],
    [20, 34],
    [22, 31],
    [24, 27],
    [26, 24],
    [28, 21],
    [30, 18],
    [32, 15],
    [34, 12],
    [36, 9],
    [38, 6],
    [40, 4],
    [42, 2],
    [52, 1],
    [54, 0],
  ];
  const n = beats.filter(([at]) => at <= f).at(-1)![1];
  const controls = 1 - span(0, 12);
  const top =
    751 -
    prior.priorLift -
    prior.top +
    740.5 -
    2 * 48.5625 -
    49 +
    span(0, 15) * 23 +
    span(23, 35) * 48.5625 +
    span(44, 59) * 18;
  if (f >= 54) return null;
  return (
    <div
      className="response"
      style={{
        top,
        bottom: 'auto',
        width: 990,
        left: 632,
        opacity: prior.priorOpacity,
      }}
    >
      <div className="answer-mark">
        <Emblem size={35} />
      </div>
      <div className="prose">{actOne.response.slice(0, n)}</div>
      <div
        className="action"
        style={{
          opacity: controls,
          transform: 'translateY(' + -10 * (1 - controls) + 'px)',
        }}
      >
        {icon('copy', 21)}
        {icon('voice', 21)}
        {icon('reset', 21)}
        {icon('more', 21)}
      </div>
    </div>
  );
}

function Counter({ s: { f, strip: p, time, span } }: Props) {
  const offset = p(46, 26, 26, 26);
  return (
    <div
      className="thinking folded"
      style={{
        top: p(740.5, 780, 802, 820),
        left: p(586, 624, 620, 614) + offset,
      }}
    >
      <div className="caption" style={{ fontSize: p(24, 20, 20, 20) }}>
        <div
          className="pivot"
          style={{
            left: -offset - 21,
            opacity: p(0.78, 1, 1, 1),
            transform: 'scale(' + p(1, 0.81, 0.81, 0.81) + ')',
          }}
        >
          <Thread
            frame={
              actTwo.durationInFrames +
              actThree.close -
              Math.round(1.6 * f * span(0, 32))
            }
          />
        </div>
        <div
          className="thinking-time"
          style={{ color: tint(p, 'c5cede', 'bbc7d9', 'b9c6dc', 'bbc6dc') }}
        >
          已思考{' '}
          <b style={{ color: tint(p, 'c5cede', 'e5eeff', 'e5eeff', 'e5eeff') }}>
            {time.count}
          </b>{' '}
          {time.unit}
        </div>
        {icon('down', p(20, 16, 16, 16), 1.85)}
      </div>
    </div>
  );
}

function Composer({ s: { f, compose: p, span } }: Props) {
  const caret = getActTwoState(carried + f).caret;
  const rules = [
    { at: 68, label: '请求批准' },
    { at: 156, label: '自动询问' },
    { at: 255, label: '默认权限' },
  ];
  const models = [
    { at: 81, name: 'GPT-10 Galaxy', tier: 'Medium' },
    { at: 185, name: 'GPT-9', tier: 'Standard' },
    { at: 279, name: 'GPT-7', tier: 'High' },
  ];
  const rule = rules.filter((r) => r.at <= f).at(-1);
  const model = models.filter((r) => r.at <= f).at(-1);
  // Slide the labels through their own slots. Neighbouring controls stay put.
  const slide = (steps: { at: number }[]) => {
    const delta =
      steps.map(({ at }) => f - at).find((d) => d >= -6 && d < 6) ?? 6;
    const amount =
      delta < 0
        ? span(f - delta - 6, f - delta)
        : 1 - span(f - delta, f - delta + 6);
    return {
      opacity: 1 - amount,
      transform: 'translateY(' + (delta < 0 ? -10 : 10) * amount + 'px)',
    };
  };
  const chip = span(151, 184) - span(244, 271);
  const ring = p(20, 18, 16, 16);
  const send = p(49, 40, 38, 38);
  const normal = span(53, 85);
  return (
    <>
      <div
        className="compose"
        style={{
          left: p(598, 592, 588, 582),
          top: p(795, 814, 834, 850),
          width: p(1060, 1072, 1084, 1098),
          height: p(169, 158, 148, 140),
          borderRadius: p(36, 32, 26, 22),
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            background:
              'linear-gradient(148deg,' +
              tint(p, '282c34', '2d3139', '1e2127', '25262a') +
              ',' +
              tint(p, '21242b', '1f2229', '1e2127', '25262a') +
              ')',
            opacity: p(0, 1, 1, 1),
            boxShadow: 'inset 0 0 0 1px #ffffff20',
          }}
        />
        <div
          className="draft"
          style={{
            left: p(34, 32, 28, 26),
            top: p(26, 23.5, 20.5, 16.5),
            fontSize: p(27, 26, 25, 24.5),
            letterSpacing: p(0.22, 0.2, 0, 0),
          }}
        >
          <span
            style={{ width: p(217.75, 209.6, 200, 196), whiteSpace: 'nowrap' }}
          >
            {actTwo.draft}
          </span>
          {caret && (
            <i
              style={{
                height: p(32, 29, 28, 27),
                marginLeft: p(2, 1.5, 1.5, 1.5),
                marginTop: p(3, 0, 0, 0),
              }}
            />
          )}
        </div>
        <div
          className="input-tools"
          style={{
            left: p(28, 26, 22, 20),
            bottom: p(21, 17.5, 12.5, 9.5),
            right: p(23, 23, 21, 19),
            gap: p(13, 12, 10, 10),
          }}
        >
          {icon('plus', p(29, 24, 20, 18), 1.75)}
          <div
            className="permission"
            style={{
              color: tint(p, 'c2afff', 'b7c0ce', 'cbd7e9', 'c6c6d0'),
              height: p(46, 40, 34, 34),
              paddingInline: p(14, 10, 10, 10),
              borderRadius: 9,
              background: ink(255, 255, 255, 0.04 * chip),
              boxShadow: 'inset 0 0 0 1px ' + ink(255, 255, 255, 0.075 * chip),
              fontSize: p(19, 18, 15, 16),
              gap: p(10, 8, 7, 7),
            }}
          >
            {icon(rule ? 'shield' : 'eye', p(23, 20, 16, 17), 1.71)}
            <div className="access-label" style={slide(rules)}>
              {rule?.label ?? '完全接管'}
            </div>
            {icon('down', p(16, 13, 12, 13), 2)}
          </div>
          <div
            className="row"
            style={{
              gap: 7,
              fontSize: 14.5,
              height: 34,
              borderRadius: 9,
              paddingInline: 10,
              opacity: chip,
              background: '#ffffff09',
              border: '1px solid #ffffff14',
              transform: 'scaleX(' + chip + ')',
              transformOrigin: 'left',
            }}
          >
            {icon('calendar', 16)}日历
          </div>
          <div
            className="model-tools"
            style={{ position: 'absolute', right: p(128, 100, 94, 92) }}
          >
            <svg
              className="context-ring"
              style={{
                position: 'absolute',
                right:
                  250 -
                  8 * span(65, 94) -
                  73 * span(180, 195) -
                  32 * span(274, 287),
                opacity: 1 - 0.35 * normal,
              }}
              width={ring}
              height={ring}
              viewBox="0 0 22 22"
              fill="none"
              strokeWidth="2.5"
            >
              <circle cx="11" cy="11" r="8.75" stroke="currentColor" />
              <circle
                cx="11"
                cy="11"
                r="8.75"
                stroke="#d8e0eb"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={p(1, 17, 16, 14) + ' 100'}
                transform="rotate(-90 11 11)"
              />
            </svg>
            <div
              className="model"
              style={{ paddingInline: 0, fontSize: p(20, 19, 17.5, 17) }}
            >
              {!model && (
                <div style={{ color: '#bbabf6', opacity: 1 - span(65, 81) }}>
                  {icon('bolt', 18, 1.65, 'currentColor')}
                </div>
              )}
              <b style={slide(models)}>{model?.name ?? 'GPT-42 Eschaton'}</b>
              <span
                style={{
                  fontSize: p(19.5, 19, 17.5, 17),
                  color: model ? '#aab4c4' : '#bbabf6',
                  ...slide(models),
                }}
              >
                {model?.tier ?? infinity(27)}
              </span>
              {icon('down', p(16, 13, 12, 13), 2)}
            </div>
          </div>
          <div
            className="microphone"
            style={{ marginLeft: 'auto', marginRight: p(13, 3, 2, 4) }}
          >
            {icon('mic', p(26, 20, 18, 17), 1.73)}
          </div>
          <div
            className="send"
            style={{
              width: send,
              height: send,
              borderRadius: p(25, 20, 11, 19),
            }}
          >
            {icon('send', p(26, 21, 18, 18), 2.16)}
          </div>
        </div>
      </div>
      {f < 50 && (
        <div style={{ opacity: 1 - span(18, 50) }}>
          <FilmPointer {...pointer} text pressed={false} />
        </div>
      )}
    </>
  );
}

export function FutureDesktop() {
  const s = phases(useCurrentFrame());
  const { lens, desk: p, os, span, time } = s;
  const camera = last.camera;
  const zoom = 1 + (camera.zoom - 1) * lens;
  const vars = {
    '--bar': os(60, 60, 58, 56) + 'px',
    '--os': os(0, 1, 1, 1),
    '--win': os(0, 0, 1, 1),
    '--old': os(0, 0, 0, 1),
    '--dock-gap': os(27, 40, 32, 26) + 'px',
    '--tray-gap': os(19, 16, 12, 12) + 'px',
    '--bar-fill': tint(os, '101217', '14171e', '14161a', '17191f'),
    '--clock': '"' + time.clock + '"',
    '--clock-size': os(19, 17.5, 15.5, 14.5) + 'px',
  };
  return (
    <div
      className="act1-desktop writing study"
      style={{
        ...vars,
        transformOrigin: '0 0',
        transform:
          'translate(' +
          -camera.x * camera.zoom * lens +
          'px,' +
          -camera.y * camera.zoom * lens +
          'px) scale(' +
          zoom +
          ')',
        background: tint(p, '0e1014', '10131a', '111317', '1b1b1e'),
      }}
    >
      <div className="blue-field" style={{ opacity: p(0, 1, 0, 0) }} />
      <div className="field" style={{ opacity: 1 - span(42, 124) }}>
        <Img
          src={staticFile('images/client-2038/field.png')}
          width={1920}
          height={1020}
        />
      </div>
      <FirstReply s={s} />
      <Transcript s={s} />
      <Navigation s={s} />
      <Counter s={s} />
      <Composer s={s} />
      <Taskbar date={time.date} />
      <svg
        style={{
          position: 'absolute',
          right: 18,
          bottom: 17,
          opacity: os(0, 0, 1, 1),
          transform: 'translateY(' + os(16, 16, 0, 0) + 'px)',
        }}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ccd3dd"
        strokeWidth="1.7"
      >
        <path d="M4 5h16v12h-9l-5 3v-3H4z" />
      </svg>
    </div>
  );
}
