import { icon } from '../../components/ClientIcons';
import { Folder } from './Navigation';
import { ease, ink, mix } from '../timeline';

export function Directory() {
  return (
    <div className="directories">
      <div className="row" style={{ height: 31, gap: 7, fontSize: 13 }}>
        <i
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#91c1ff',
          }}
        />
        目录预览
        <span style={{ marginLeft: 'auto', color: '#90909c' }}>尚未移动</span>
      </div>
      <div className="row" style={{ gap: 10, marginTop: 12 }}>
        {['2027-11', '2027-12', '日期不详'].map((name, i) => (
          <div className="row directory" key={name}>
            <span style={{ color: i === 2 ? '#9698a8' : '#98bdea' }}>
              <Folder size={23} />
            </span>
            <div>
              {name}
              <div style={{ fontSize: 12, color: '#888995' }}>
                {[64, 41, 19][i]} 个文件
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const mornings = [
  [2, 72],
  [18, 58],
  [4, 80],
  [0, 0],
  [10, 66],
  [24, 52],
  [12, 60],
];
const afternoons = [
  [14, 56],
  [32, 48],
  [0, 0],
  [0, 100],
  [8, 50],
  [0, 0],
  [0, 0],
];

export function Week({ f }: { f: number }) {
  // The grey bars roll back inside their cells, then the seven individual
  // columns close right to left. The remaining date line is the tool call.
  const fold = ease(f, 285, 314);
  const rows = 1 - ease(f, 294, 312);
  const width = Array.from(
    { length: 7 },
    (_, i) => (830 / 7) * (1 - ease(f, 283 + (6 - i) * 2, 301 + (6 - i) * 2)),
  );
  const border = ink(255, 255, 255, 0.085 * (1 - fold));
  const undo = ease(f, 314, 326);
  return (
    <div
      className="week"
      style={{
        width: Math.max(204, 50 + width.reduce((a, b) => a + b, 0)),
        height: 41 + 120 * rows,
        border: '1px solid ' + border,
        background: ink(22, 25, 31, 1 - fold),
        transform: 'translateY(' + -fold * 5 + 'px)',
        opacity: 1 - ease(f, 322, 328),
      }}
    >
      <div
        className="row"
        style={{
          height: 39,
          borderBottom: '1px solid ' + border,
          gap: 7,
          paddingLeft: 16 * (1 - fold),
          color: '#b0cbea',
          fontSize: mix(13, 16, fold),
          fontWeight: 500,
        }}
      >
        {icon('calendar', 15 + 4 * fold)}
        <span style={{ color: '#d2dce9' }}>
          {fold > 0.83
            ? '已查看日历'.slice(0, Math.ceil((1 - undo) * 5))
            : '2 月 7 日 – 2 月 13 日'}
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          overflow: 'hidden',
          height: 120,
          transform: 'scaleY(' + rows + ')',
          transformOrigin: 'top',
          opacity: 1 - ease(f, 301, 310),
        }}
      >
        <div
          style={{
            flex: 'none',
            width: 48,
            color: '#7c879a',
            fontSize: 12,
            borderRight: '1px solid #ffffff0d',
          }}
        >
          <div style={{ height: 32 }} />
          <div className="cell">上午</div>
          <div className="cell">下午</div>
        </div>
        {width.map((w, i) => (
          <div key={i} style={{ flex: 'none', width: w, overflow: 'hidden' }}>
            <div
              style={{
                width: 830 / 7,
                transform: 'scaleX(' + (w * 7) / 830 + ')',
                transformOrigin: 'left',
                background: i === 3 ? '#85adf214' : 'transparent',
                boxShadow: i === 3 ? 'inset 0 2px #9ac7ff88' : 'none',
                borderRight: '1px solid #ffffff0d',
              }}
            >
              <div
                className="row"
                style={{
                  paddingInline: 11,
                  height: 32,
                  fontSize: 12.5,
                  color: i === 3 ? '#e6f2ff' : '#99a5b6',
                  justifyContent: 'space-between',
                }}
              >
                周{'一二三四五六日'[i]}
                <b>{i + 7}</b>
              </div>
              {[mornings, afternoons].map((row, j) => {
                const [start, length] = row[i];
                const at = 275 + (6 - i) * 2 - j * 3;
                const k = 1 - ease(f, at, at + 12);
                return (
                  <div className="cell" key={j}>
                    {!!length && (
                      <div
                        className={i === 3 ? 'event focus' : 'event'}
                        style={{
                          marginLeft: start + '%',
                          width: length + '%',
                          transform: 'scaleX(' + k + ')',
                          transformOrigin: 'left',
                        }}
                      >
                        {i === 3 ? '14:00 取眼镜' : ''}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
