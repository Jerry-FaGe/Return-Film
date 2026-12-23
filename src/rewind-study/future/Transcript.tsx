import { Emblem, icon } from '../../components/ClientIcons';
import { ease, tint, type Props } from '../timeline';
import { turns, type TurnData } from './pages';
import { Trace } from './Traces';

import { layout, switchAt } from './layout';

// At the calendar-to-code cut the event receipt and the Python block
// have the same inset, width and header height. Both keep travelling.
function Receipt({ record, cut }: { record: string; cut: number }) {
  if (record === '已更新日历') {
    return (
      <div className="snippet" style={{ marginTop: 13, borderRadius: 11 }}>
        <div
          className="row"
          style={{
            height: 42,
            padding: '0 18px',
            gap: 9,
            background: '#ffffff09',
            color: '#b3becc',
            fontSize: 15,
          }}
        >
          {icon('calendar', 17)}
          {record}
          <span style={{ marginLeft: 'auto' }}>2 月 10 日　周四</span>
        </div>
        <div
          className="row"
          style={{ height: 47, padding: '0 18px', fontSize: 16, gap: 17 }}
        >
          <span style={{ color: '#9fb2cc' }}>14:00</span>
          <span
            style={{
              height: 20,
              width: 3,
              borderRadius: 2,
              background: '#92b8eb',
            }}
          />
          取眼镜
          <span style={{ marginLeft: 'auto', fontSize: 14, color: '#8f9eaf' }}>
            提前 30 分钟提醒
          </span>
        </div>
      </div>
    );
  }
  if (record === '已统计文件大小')
    return (
      <div style={{ width: 618, marginTop: 12 }}>
        <div
          className="row"
          style={{ height: 10, borderRadius: 4, overflow: 'hidden', gap: 3 }}
        >
          {['#7698be', '#8382b1', '#6e9692', '#515866'].map((color, i) => (
            <div
              key={color}
              style={{
                height: 10,
                background: color,
                flex: [89, 31, 18, 8][i],
              }}
            />
          ))}
        </div>
        <div
          className="row"
          style={{ color: '#a3adbb', gap: 30, fontSize: 14, marginTop: 8 }}
        >
          <span>视频　8.9 GB</span>
          <span>压缩包　3.1 GB</span>
          <span>照片　1.8 GB</span>
          <span>其他　0.8 GB</span>
        </div>
      </div>
    );
  if (record === '录音机')
    return (
      <div
        className="row"
        style={{
          borderRadius: 9,
          marginTop: 12,
          width: 626,
          padding: '0 16px',
          height: 51,
          background: '#ffffff07',
          border: '1px solid #ffffff13',
          gap: 17,
          fontSize: 14,
          color: '#b9c4d3',
        }}
      >
        {icon('voice', 17)} 周五排练.m4a
        <div className="row" style={{ gap: 2, flex: 1 }}>
          {Array.from({ length: 93 }, (_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                background: '#9baec6',
                borderRadius: 2,
                height:
                  3 +
                  23 *
                    Math.abs(
                      Math.sin(i * 0.234) *
                        Math.cos(i * 2.31) *
                        Math.cos(i * 0.043),
                    ),
              }}
            />
          ))}
        </div>
        47:00
      </div>
    );
  return (
    <div
      className="row"
      style={{
        marginTop: 9,
        color: '#a2aec1',
        gap: 10,
        fontSize: 15,
        height: 27 * (1 - ease(cut, 0, 0.35)),
        overflow: 'hidden',
      }}
    >
      {icon(record.includes('目录') ? 'layers' : 'search', 16)}
      {record}
    </div>
  );
}

function Turn({ s, turn }: Props & { turn: TurnData }) {
  const { f, chat: p } = s;
  const { item, y, u, cut, bubble, record } = turn;
  const { answer, kind, question } = item;
  if (y > 785 || y < -500 || bubble >= 1) return null;
  const mint = kind === 'mint',
    disk = kind === 'disk',
    week = kind === 'week';
  const plain = kind === 'chat' || kind === 'prose' || mint;
  const { extra } = layout(f);
  const x = p(632, 626, 588, 634) - extra;
  const avatar = p(1, 1, 0, 0);
  const font = p(24, 22.5, 20, 19);
  const height = p(68, 66, 58, 57);
  const responseTop = p(101, 98, 85, 83);
  const body = p(27, 25.5, 21.5, 19.5) - (kind === 'prose' ? 1.3 : 0);
  const lineHeight = p(45, 44, 34, 31);
  const text = answer.slice(0, Math.ceil(answer.length * (1 - cut)));
  const controls = disk
    ? 1
    : week
      ? 1 - ease(f, 227, 232)
      : mint
        ? 1 - ease(f, 123, 130)
        : plain
          ? 1 - ease(cut, 0, 0.18)
          : 1 - ease(u, 0, 0.17);
  const shrink = 1 - ease(bubble, 0.57, 1);
  const retreat = 1 - ease(cut, 0.72, 1);
  const filtered = f > 165 && !disk && !week;
  return (
    <div
      style={{
        position: 'absolute',
        width: 1920,
        height: 530,
        top: y,
        filter: filtered ? 'url(#moving-text)' : 'none',
      }}
    >
      <div
        className="question"
        style={{
          right: 1920 - p(1658, 1664, 1672, 1652) - extra * 0.34,
          height,
          fontSize: font,
          borderRadius: p(25, 24, 18, 17),
          paddingInline: p(25, 24, 22, 20) * shrink,
          width:
            (question.length * (font + 0.06) + p(52, 51, 47, 42)) *
            (1 - bubble),
          background: tint(p, '272d3b', '242a36', '22262e', '2b2b30'),
          transform: 'scaleY(' + shrink + ')',
          opacity: shrink,
          transformOrigin: 'right bottom',
        }}
      >
        {question.slice(0, Math.ceil(question.length * (1 - bubble)))}
      </div>
      {cut < 1 && (
        <div
          style={{
            position: 'absolute',
            left: x,
            top: responseTop + cut * 9,
            width: 955 + extra,
          }}
        >
          {avatar > 0 && (
            <div
              style={{
                position: 'absolute',
                top: 4,
                left: -62,
                opacity: avatar * retreat,
                transform: 'scale(' + (0.7 + 0.3 * avatar) + ')',
              }}
            >
              <Emblem size={p(34, 31, 24, 24)} />
            </div>
          )}
          <div
            style={{
              fontSize: body,
              color: tint(p, 'e7ebf5', 'edf1f8', 'e6ebf4', 'e4e4e9'),
              lineHeight:
                (kind === 'prose' ? lineHeight * 0.89 : lineHeight) + 'px',
              whiteSpace: 'pre-wrap',
              width: (kind === 'prose' ? 812 : 940) + extra,
              letterSpacing: p(0.18, 0.2, 0, 0),
              fontWeight: 425,
            }}
          >
            {text.split('\n\n').map((line, i) => (
              <div key={i} style={{ marginTop: i ? 12 : 0 }}>
                {line}
              </div>
            ))}
          </div>
          {record && cut < 0.35 && <Receipt record={record} cut={cut} />}
          {!plain && u < 1 && (
            <div style={{ opacity: week ? 1 : 1 - ease(u, 0.86, 1) }}>
              <Trace item={item} u={u} />
            </div>
          )}
          {controls > 0 &&
            !(
              record &&
              (record === '录音机' || record === '已统计文件大小')
            ) && (
              <div
                className="row"
                style={{
                  height: 20,
                  gap: p(26, 23, 18, 18),
                  marginTop: p(20, 20, 16, 14),
                  opacity: controls,
                  color: '#8995a5',
                }}
              >
                {icon('copy', p(20, 19, 17, 16))}
                {avatar > 0.1 && (
                  <div style={{ opacity: avatar }}>{icon('voice', 18)}</div>
                )}
                {icon('reset', p(20, 19, 17, 16))}
                {week ? icon('calendar', 17) : !disk && icon('more', 18)}
              </div>
            )}
        </div>
      )}
    </div>
  );
}

export function Transcript({ s }: Props) {
  const p = s.chat;
  const { index, item } = switchAt(s.f);
  if (!index) return null;
  const top = p(91, 85, 44, 44);
  const bottom = p(694, 744, 768, 785);
  return (
    <div
      className="history-window"
      style={{
        top,
        height: bottom - top,
      }}
    >
      <svg width={0} height={0}>
        <defs>
          <filter
            id="moving-text"
            filterUnits="userSpaceOnUse"
            x="0"
            y="-80"
            width="1920"
            height="700"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation={'0 ' + 1.45 * s.span(165, 304)} />
          </filter>
        </defs>
      </svg>
      <div
        key={item.row}
        className="session"
        style={{
          position: 'absolute',
          top: -top,
          left: 0,
          width: 1920,
          height: 1080,
        }}
      >
        {turns(item, s.f, s.distance).map((turn) => (
          <Turn key={turn.item.question} turn={turn} s={s} />
        ))}
      </div>
    </div>
  );
}
