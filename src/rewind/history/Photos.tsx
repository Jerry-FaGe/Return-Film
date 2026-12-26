import { Transcript } from '../future/Transcript';

import { icon, Emblem, Taskbar } from '../../components/ClientIcons';
import { distance, phases, files, astra, type Frame } from '../timeline';
import type { CSSProperties } from 'react';

const turns = [
  ['能先看一下有哪些月份吗？', '可以。最早一张在十一月，最后一张在十二月。'],
  ['先比一下同名的照片。', '这两张拍摄时间不同，两张都留。'],
  ['那应该怎么改名？', '把时间放在原文件名前面，就不会混了。'],
  ['只给我预览，不要改原件。', '好。原文件还在原来的位置。'],
];
function PhotoTurn({ index, y, s }: { index: number; y: number; s: Frame }) {
  const [question, answer] = turns[index];
  const { span } = s;
  const cut = index === 3 ? span(319, 326) : 0;
  const copy = (title: string, hint: string) => (
    <div
      className="row"
      key={title}
      style={{ height: 35, gap: 12, color: '#b9c6da' }}
    >
      {icon('layers', 16)}
      <span style={{ fontFamily: 'Consolas' }}>{title}</span>
      <span style={{ marginLeft: 'auto', color: '#a0a3aa' }}>{hint}</span>
    </div>
  );
  return (
    <div
      style={{
        position: 'absolute',
        left: 634 + span(314, 335) * 3,
        right: 268 + 23 * span(313, 334),
        top: y,
      }}
    >
      <div
        className="question"
        style={{
          right: 0,
          top: 0,
          height: 57,
          fontSize: 19,
          borderRadius: 17,
          paddingInline: 20,
          background: '#2b2b30',
        }}
      >
        {question}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 83,
          fontSize: 19.5,
          lineHeight: '31px',
          color: '#e4e4e9',
        }}
      >
        {answer.slice(0, Math.ceil(answer.length * (1 - cut)))}
        {index === 1 && (
          <div style={{ fontSize: 16, marginTop: 8 }}>
            先用日期区分，编号还是原来的。
          </div>
        )}
        {index < 3 && (
          <div
            style={{
              width: index === 2 ? 545 : 469,
              marginTop: 13,
              padding: '9px 16px',
              fontSize: 15,
              borderRadius: 13,
              background: '#212125',
              border: '1px solid #ffffff17',
            }}
          >
            {index === 0 && copy('DCIM', '已查看 124 个文件')}
            {index === 1 && copy('IMG_0316.jpg', '2 个同名文件')}
            {index === 2 && (
              <>
                {copy('IMG_0316.jpg', '2019-11-08_IMG_0316.jpg')}
                {copy('IMG_0316.jpg', '2021-12-21_IMG_0316.jpg')}
              </>
            )}
          </div>
        )}
        {!cut && (
          <div
            className="row"
            style={{ marginTop: 14, gap: 18, color: '#8995a5' }}
          >
            {icon('copy', 16)}
            {icon('reset', 16)}
          </div>
        )}
      </div>
    </div>
  );
}

function OldBar({ s }: { s: Frame }) {
  const { span } = s;
  const r = span(308, 321);
  const vars = {
    '--bar': '56px',
    '--os': 1,
    '--win': 1,
    '--old': 1,
    '--dock-gap': 26 - 16 * r + 'px',
    '--tray-gap': '12px',
    '--bar-fill': '#17191f',
    '--clock': '"21:47"',
    '--clock-size': '14.5px',
  } as CSSProperties;
  return (
    <div style={vars}>
      <Taskbar date={s.date} />
      <svg
        style={{ position: 'absolute', right: 18, bottom: 17 }}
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

export function Photos({ s }: { s: Frame }) {
  const { f, span, down } = s;
  if (f >= astra) return null;
  const time = { ...phases(f), distance: distance(308) + down / 0.43 };
  const top = 44 + 64 * span(308, 327);
  const brand = span(308, 321);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top,
          left: 350,
          right: 0,
          bottom: 286 - 12 * span(308, 330),
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -top,
            left: -350,
            width: 1920,
            height: 1080,
          }}
        >
          {f < files ? (
            <>
              <Transcript s={time} />
              <PhotoTurn index={0} y={-229 + down} s={s} />
            </>
          ) : (
            [1, 2, 3].map((index) => (
              <PhotoTurn
                key={index}
                index={index}
                y={down + 105 + (index - 3) * 318}
                s={s}
              />
            ))
          )}
        </div>
      </div>
      {f < 324 && (
        <div
          className="row"
          style={{
            position: 'absolute',
            left: 14 + 58 * brand,
            top: 7 + 53 * brand,
            background: 'rgba(255,255,255,' + 0.055 * (1 - brand) + ')',
            borderRadius: 8,
            height: 30,
            fontSize: 14 + 8 * brand,
            fontWeight: 600,
            letterSpacing: -0.5,
            boxShadow:
              'inset 0 0 0 1px rgba(255,255,255,' + 0.085 * (1 - brand) + ')',
            paddingInline: 10 * (1 - brand),
            gap: 8,
          }}
        >
          <div
            style={{
              width: 18 * (1 - brand),
              opacity: 1 - span(309, 316),
              overflow: 'hidden',
            }}
          >
            <Emblem size={18} />
          </div>
          Codex{icon('down', 13)}
        </div>
      )}
      {f < 320 && (
        <div
          className="row"
          style={{
            position: 'absolute',
            left: 18,
            top: 979,
            gap: 11,
            fontSize: 14,
            color: '#d3dbe6',
            opacity: 1 - span(309, 320),
          }}
        >
          <span style={{ marginLeft: 41 }}>Jerry_FaGe</span>
          <span style={{ marginLeft: 86, color: '#9096a4', fontSize: 12 }}>
            本地
          </span>
        </div>
      )}
      {f < 321 && <OldBar s={s} />}
    </>
  );
}
