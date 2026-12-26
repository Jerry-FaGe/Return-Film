import { icon } from '../../components/ClientIcons';
import { Week, Directory } from './Cards';
import type { Conversation } from './history';
import { ease, mix } from '../timeline';

type Undo = { u: number; late: boolean };
function Checks({ u, late }: Undo) {
  const items = late
    ? [
        '拔掉充电器',
        '收回阳台上的衣服',
        '倒掉垃圾',
        '把备用钥匙放进包里',
        '关紧厨房的窗户',
        '锁好大门',
      ]
    : [
        '相机和备用电池',
        '野餐垫',
        '洗好的小番茄',
        '装一壶热水',
        '给面包留个位置',
        '垃圾袋',
      ];
  return (
    <div style={{ display: 'grid', marginTop: 13, marginLeft: 3 }}>
      {items.map((item, i) => {
        const t = (5 - i) / 9;
        const remove = ease(u, t + 0.18, t + 0.44);
        const checked = 1 - ease(u, t, t + 0.19);
        return (
          <div
            className="row"
            key={item}
            style={{
              gap: 14,
              fontSize: late ? 18 : 20,
              overflow: 'hidden',
              height: (late ? 34 : 38) * (1 - remove),
              opacity: 1 - remove,
            }}
          >
            <div
              style={{
                width: 19,
                height: 19,
                border: '1px solid #a0b5c9',
                background: 'rgba(143,185,233,' + checked + ')',
                borderRadius: 5,
                color: '#0f1c29',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <div
                style={{
                  clipPath: 'inset(0 ' + (1 - checked) * 100 + '% 0 0)',
                }}
              >
                {icon('check', 16, 2.8)}
              </div>
            </div>
            <span style={{ color: checked > 0.5 ? '#becce0' : '#eef1f7' }}>
              {item}
            </span>
          </div>
        );
      })}
    </div>
  );
}

const source = [
  [['from', 'kw'], [' pathlib '], ['import', 'kw'], [' Path', 'fn']],
  [['from', 'kw'], [' datetime '], ['import', 'kw'], [' datetime', 'fn']],
  [],
  [
    ['for', 'kw'],
    [' photo '],
    ['in', 'kw'],
    [' Path', 'fn'],
    ['('],
    ['"相册"', 'str'],
    [').'],
    ['glob', 'fn'],
    ['('],
    ['"*.jpg"', 'str'],
    ['):'],
  ],
  [['    stamp = '], ['taken_at', 'fn'], ['(photo)']],
  [['    '], ['if', 'kw'], [' stamp '], ['is None', 'kw'], [':']],
  [['        '], ['continue', 'kw']],
  [
    ['    name = stamp.'],
    ['strftime', 'fn'],
    ['('],
    ['"%Y-%m-%d_"', 'str'],
    [') + photo.name'],
  ],
  [['    '], ['print', 'fn'], ['(photo.name, '], ['"→"', 'str'], [', name)']],
];
function Code({ u }: { u: number }) {
  const fold = ease(u, 0.64, 1);
  const lines = source.length * (1 - ease(u, 0, 0.85));
  return (
    <div
      className="snippet"
      style={{
        height: Math.max(0, (67 + lines * 26) * (1 - fold)),
        marginTop: 13,
        opacity: 1 - fold,
      }}
    >
      <div
        className="row"
        style={{
          height: 42,
          padding: '0 18px',
          gap: 8,
          background: '#ffffff09',
          color: '#b3becc',
          fontSize: 14,
        }}
      >
        Python<span style={{ marginLeft: 'auto' }}>{icon('copy', 16)}</span>
        复制代码
      </div>
      <div
        style={{
          padding: '11px 22px',
          font: '18px/26px Consolas,monospace',
          whiteSpace: 'pre',
        }}
      >
        {source.map((line, i) => {
          const visible = Math.max(0, Math.min(1, lines - i));
          let left = Math.ceil(
            visible * line.reduce((a, [str]) => a + str.length, 0),
          );
          return (
            <div key={i} style={{ height: 26 }}>
              {line.map(([token, kind], j) => {
                const count = Math.max(0, left);
                left -= token.length;
                return (
                  <span key={j} className={kind}>
                    {token.slice(0, count)}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Four different tiny vector landscapes, used only as gallery thumbnails.
function Print({ i, late }: { i: number; late: boolean }) {
  const palette = late
    ? ['#ce9276', '#897798', '#d2aa86', '#65667e']
    : ['#587e9b', '#90adb5', '#bf9681', '#61778b'];
  const id = 'sky-' + i + '-' + late;
  return (
    <svg
      width="178"
      height="122"
      viewBox="0 0 178 122"
      style={{ borderRadius: 9 }}
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={palette[i]} />
          <stop offset=".66" stopColor={late ? '#f3bc84' : '#e4d6be'} />
          <stop offset="1" stopColor="#6b8a98" />
        </linearGradient>
      </defs>
      <rect width="178" height="122" fill={'url(#' + id + ')'} />
      <circle
        cx={[43, 95, 129, 78][i]}
        cy={late ? 57 : 37}
        r={i === 1 ? 10 : 7}
        fill="#fff1c9"
        opacity=".83"
      />
      <path
        d={
          [
            'M0 50 43 68 82 46 97 53 140 31 178 54V90H0Z',
            'M0 30 36 55 47 51 122 72 178 61V90H0Z',
            'M0 65Q70 77 124 59T180 47V90H0Z',
            'M0 49 50 32 92 65 122 59 180 63V90H0Z',
          ][i]
        }
        fill={late ? '#83686d' : '#65818a'}
      />
      <path
        d="M0 61Q39 50 76 73L180 57V86H0Z"
        fill={late ? '#524353' : '#3d555e'}
        opacity=".92"
      />
      <rect
        y="78"
        width="178"
        height="45"
        fill={late ? '#886869' : '#66899e'}
      />
      {Array.from({ length: 21 }, (_, n) => (
        <path
          key={n}
          d={
            'M' +
            ((i * 53 + n * 23) % 168) +
            ' ' +
            (79 + ((n * 11) % 41)) +
            'h' +
            (6 + (n % 19))
          }
          stroke="#fff4cf"
          opacity=".35"
        />
      ))}
      {i === 2 ? (
        <path d="M0 113 90 98 115 88 178 68V122H0Z" fill="#26323d" />
      ) : (
        <path
          d={'M0 122V' + (75 + i * 10) + 'L50 106 75 110 132 117 178 97V122Z'}
          fill="#223341"
        />
      )}
      {i % 2 === 0 ? (
        <path d="M118 84h19l-5 4h-10zM126 82V61l9 21Z" fill="#fcf1db" />
      ) : (
        <g stroke="#273444" strokeWidth="2">
          <path d="M21 115V31m-9 4H32m118 75V44m-8 4h16" />
          <path
            d="M0 33Q74 46 178 50M0 36Q61 50 178 56"
            fill="none"
            strokeWidth="1"
          />
        </g>
      )}
    </svg>
  );
}
function Prints({ u, late }: Undo) {
  return (
    <div className="row" style={{ marginTop: 17, gap: 9 }}>
      {[0, 1, 2, 3].map((i) => {
        const roll = ease(u, (3 - i) * 0.135, 0.56 + (3 - i) * 0.135);
        return (
          <div
            key={i}
            style={{
              transformOrigin: '0 0',
              opacity: 1 - ease(roll, 0.7, 1),
              transform:
                'translate(' +
                -i * 187 * roll +
                'px,' +
                -20 * roll +
                'px) scale(' +
                (1 - roll * 0.94) +
                ')',
            }}
          >
            <Print i={i} late={late} />
          </div>
        );
      })}
    </div>
  );
}

function Chart({ u, late }: Undo) {
  const data = late
    ? [18, 40, 26, 44, 55, 94, 22, 36, 27, 45, 28, 11]
    : [42, 30, 27, 18, 24, 41, 73, 96, 62, 40, 19, 30];
  return (
    <div
      style={{
        width: 642,
        height: 158 * (1 - ease(u, 0.6, 1)),
        overflow: 'hidden',
        borderRadius: 9,
        marginTop: 14,
      }}
    >
      <div
        className="row"
        style={{
          height: 152,
          gap: 11,
          padding: '12px 20px',
          background:
            'repeating-linear-gradient(transparent 0 35px,#ffffff0d 35px 36px),#ffffff06',
        }}
      >
        {data.map((v, i) => (
          <div
            key={i}
            style={{
              display: 'grid',
              gap: 6,
              flex: 1,
              textAlign: 'center',
              fontSize: 12,
              color: '#a8b5c7',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'end', height: 100 }}>
              <div
                style={{
                  width: '100%',
                  height:
                    v * (1 - ease(u, (11 - i) * 0.04, (11 - i) * 0.04 + 0.49)),
                  background: v > 90 ? '#92b5df' : '#647893',
                  borderRadius: '4px 4px 1px 1px',
                }}
              />
            </div>
            {i + 1} 月
          </div>
        ))}
      </div>
    </div>
  );
}
function Drawer({ u, late }: Undo) {
  const steps = late
    ? ['扫描本地目录', '对比文件名和大小', '保留原始路径', '整理迁移清单']
    : ['搜索展馆出口', '查看末班车时间', '对比两条步行路线', '核对换乘时间'];
  const collapse = ease(u, 0.14, 0.81);
  return (
    <div style={{ marginTop: 10, color: '#b0bccf', fontSize: 17 }}>
      <div className="row" style={{ gap: 10, height: 32 }}>
        <div style={{ transform: 'rotate(' + -90 * collapse + 'deg)' }}>
          {icon('down', 16)}
        </div>
        {collapse > 0.91 ? '已思考 6 秒' : '正在思考…'}
      </div>
      <div
        style={{
          marginLeft: 8,
          overflow: 'hidden',
          height: 149 * (1 - collapse),
          borderLeft: '1px solid #7f96b15e',
          paddingLeft: 23,
        }}
      >
        {steps.map((step, i) => (
          <div
            className="row"
            key={step}
            style={{
              height: 36,
              gap: 11,
              opacity:
                1 - ease(u, 0.06 + (3 - i) * 0.11, 0.47 + (3 - i) * 0.11),
            }}
          >
            {icon((['search', 'memory', 'layers', 'check'] as const)[i], 18)}
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Trace({ item, u }: { item: Conversation; u: number }) {
  const late = item.at > 240;
  switch (item.kind) {
    case 'code':
      return <Code u={u} />;
    case 'prints':
      return <Prints u={u} late={late} />;
    case 'list':
      return <Checks u={u} late={late} />;
    case 'bars':
      return <Chart u={u} late={item.at > 250} />;
    case 'drawer':
      return <Drawer u={u} late={item.at > 250} />;
    case 'disk':
      return (
        <div style={{ marginTop: 12 }}>
          <Directory />
        </div>
      );
    case 'week':
      return (
        <div style={{ marginTop: 13 }}>
          <Week f={mix(270, 329, u)} />
        </div>
      );
    default:
      return null;
  }
}
