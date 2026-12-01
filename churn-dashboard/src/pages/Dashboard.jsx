import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// Values below come from your Excel dashboard. Replace with JSON exported from your analysis when ready.
const KPIS = [
  { label: 'Customers', value: '7,043' },
  { label: 'Churn rate', value: '26.5%' },
  { label: 'Total monthly revenue', value: '$455,661' },
  { label: 'Monthly loss in revenue', value: '$131,130' },
  { label: 'Total monthly alltime', value: '$16,056,168' },
]

const BY_CONTRACT = [
  { name: 'Month-to-month', churn: 23.53 },
  { name: 'One year', churn: 2.3 },
  { name: 'Two year', churn: 0.6 },
]

const BY_TECH_SUPPORT = [
  { group: 'Stayed', No: 2026, 'No internet service': 1407, Yes: 1730 },
  { group: 'Churned', No: 1446, 'No internet service': 113, Yes: 310 },
]

const BY_ONLINE_SECURITY = [
  { group: 'Stayed', No: 2036, 'No internet service': 1407, Yes: 1720 },
  { group: 'Churned', No: 1461, 'No internet service': 113, Yes: 295 },
]

const BY_GENDER_INTERNET = [
  { group: 'Female, stayed', DSL: 965, 'Fiber optic': 889, 'No internet': 690 },
  { group: 'Female, churned', DSL: 219, 'Fiber optic': 664, 'No internet': 56 },
  { group: 'Male, stayed', DSL: 992, 'Fiber optic': 910, 'No internet': 717 },
  { group: 'Male, churned', DSL: 240, 'Fiber optic': 633, 'No internet': 57 },
]

// Tenure in months. Read from your box plot and the usual Telco figures; replace with exact
// values computed from the data (min, Q1, median, Q3, whisker max, mean, outliers).
const TENURE_BOX = [
  { label: 'Churned', color: '#e4572e', min: 1, q1: 2, median: 10, q3: 29, max: 69, mean: 18, outliers: [70, 71, 72] },
  { label: 'Stayed', color: '#2a9d8f', min: 1, q1: 15, median: 38, q3: 61, max: 72, mean: 37.6, outliers: [] },
]

const SERIES_COLORS = ['#3b6fd4', '#f2a541', '#2a9d8f']

function ChartCard({ title, note, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {note && <p className="note">{note}</p>}
      {children}
    </section>
  )
}

function GroupedBar({ data, keys }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 22, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e3e8ef" />
        <XAxis dataKey="group" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} />
        <Tooltip />
        <Legend />
        {keys.map((k, i) => (
          <Bar key={k} dataKey={k} fill={SERIES_COLORS[i]} radius={[3, 3, 0, 0]}>
            <LabelList dataKey={k} position="top" fontSize={11} fill="#5d6b82" />
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

function BoxPlot({ data, maxY = 80, unit = 'months' }) {
  const W = 480, H = 300, L = 44, R = 16, T = 12, B = 34
  const y = (v) => T + (H - T - B) * (1 - v / maxY)
  const slot = (W - L - R) / data.length
  const bw = 80
  const ticks = [0, 20, 40, 60, 80]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Box plot of tenure in ${unit} for churned and stayed customers`}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e3e8ef" strokeDasharray="3 3" />
          <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#5d6b82">{t}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const cx = L + slot * i + slot / 2
        return (
          <g key={d.label}>
            <line x1={cx} x2={cx} y1={y(d.max)} y2={y(d.q3)} stroke={d.color} strokeWidth="1.5" />
            <line x1={cx} x2={cx} y1={y(d.q1)} y2={y(d.min)} stroke={d.color} strokeWidth="1.5" />
            <line x1={cx - 14} x2={cx + 14} y1={y(d.max)} y2={y(d.max)} stroke={d.color} strokeWidth="1.5" />
            <line x1={cx - 14} x2={cx + 14} y1={y(d.min)} y2={y(d.min)} stroke={d.color} strokeWidth="1.5" />
            <rect x={cx - bw / 2} y={y(d.q3)} width={bw} height={y(d.q1) - y(d.q3)} fill={d.color} fillOpacity="0.85" />
            <line x1={cx - bw / 2} x2={cx + bw / 2} y1={y(d.median)} y2={y(d.median)} stroke="#fff" strokeWidth="2" />
            <g stroke="#fff" strokeWidth="1.5">
              <line x1={cx - 4} x2={cx + 4} y1={y(d.mean) - 4} y2={y(d.mean) + 4} />
              <line x1={cx - 4} x2={cx + 4} y1={y(d.mean) + 4} y2={y(d.mean) - 4} />
            </g>
            {d.outliers.map((o) => (
              <circle key={o} cx={cx} cy={y(o)} r="2.5" fill="none" stroke={d.color} />
            ))}
            <text x={cx} y={H - 10} textAnchor="middle" fontSize="12" fill="#1b2433">{d.label}</text>
          </g>
        )
      })}
      <text x={12} y={H / 2} fontSize="11" fill="#5d6b82" transform={`rotate(-90 12 ${H / 2})`} textAnchor="middle">Tenure ({unit})</text>
    </svg>
  )
}

export default function Dashboard() {
  return (
    <>
      <header className="page-head">
        <h1>Who leaves, and why</h1>
        <p>Explore churn across contract type, tenure, services and billing.</p>
      </header>

      <div className="kpis">
        {KPIS.map((k) => (
          <div className="kpi" key={k.label}>
            <span>{k.label}</span>
            <strong>{k.value}</strong>
          </div>
        ))}
      </div>

      <div className="grid">
        <ChartCard title="Churned customers by contract type" note="Each bar is that contract type's share of all customers who churned, as a percentage of the whole customer base.">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={BY_CONTRACT} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e3e8ef" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis unit="%" tickLine={false} axisLine={false} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Bar dataKey="churn" radius={[4, 4, 0, 0]}>
                {BY_CONTRACT.map((d, i) => (
                  <Cell key={d.name} fill={i === 0 ? '#e4572e' : '#9fb3c8'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Tenure vs churn" note="Box covers the middle 50% of customers. White line is the median, × is the mean, circles are outliers.">
          <BoxPlot data={TENURE_BOX} />
        </ChartCard>

        <ChartCard title="Churn by tech support" note="Customer counts, split by whether they have tech support.">
          <GroupedBar data={BY_TECH_SUPPORT} keys={['No', 'No internet service', 'Yes']} />
        </ChartCard>

        <ChartCard title="Churn by online security" note="Customer counts, split by whether they have online security.">
          <GroupedBar data={BY_ONLINE_SECURITY} keys={['No', 'No internet service', 'Yes']} />
        </ChartCard>

        <ChartCard title="Churn by gender and internet service" note="Customer counts for each gender and churn outcome, by internet service type.">
          <GroupedBar data={BY_GENDER_INTERNET} keys={['DSL', 'Fiber optic', 'No internet']} />
        </ChartCard>
      </div>
    </>
  )
}
