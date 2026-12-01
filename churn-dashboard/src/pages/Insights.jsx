// Figures come from the analysis notebook (correlations, counts) and the Excel dashboard.
// Churn rates by group are worked out from the notebook's churn counts.

const HEADLINES = [
  { label: 'Customers who churned', value: '26.6%', sub: '1,869 of 7,032 customers' },
  { label: 'Monthly revenue lost', value: '$139K', sub: 'about 30% of monthly revenue' },
  { label: 'Churners on month-to-month', value: '89%', sub: 'of all churned customers' },
  { label: 'Churners on fiber optic', value: '69%', sub: 'of all churned customers' },
]

const FINDINGS = [
  {
    stat: '−0.40',
    title: 'Contract type is the strongest signal',
    text: 'Contract has the strongest link to churn of any feature in the notebook. Month-to-month customers account for roughly 89% of everyone who left, while two-year customers barely leave.',
  },
  {
    stat: '10 vs 38',
    title: 'New customers leave first',
    text: 'The median churned customer had been with the company about 10 months, against about 38 for those who stayed. Tenure is the second strongest signal (−0.35).',
  },
  {
    stat: '41.9%',
    title: 'Fiber optic customers churn at twice the DSL rate',
    text: 'Fiber optic churn is 41.9%, against 19.0% for DSL and 7.4% for customers with no internet. Fiber is 44% of the base but 69% of churners, which points to a price or service-quality problem.',
  },
  {
    stat: '42% vs 15%',
    title: 'Support and security services go with staying',
    text: 'Customers without tech support churn at 41.6%, against 15.2% for those with it. Online security shows the same gap (41.8% vs 14.6%).',
  },
  {
    stat: '+0.19',
    title: 'Higher bills and paperless billing go with churn',
    text: 'Monthly charges and paperless billing both correlate positively with churn, and most churned customers paid by electronic check. Churned customers also pay more per month than those who stay.',
  },
  {
    stat: '27.0% vs 26.2%',
    title: 'Gender makes no difference',
    text: 'Female and male churn rates are almost identical. Single customers (no partner or dependents) and senior citizens do churn more, with correlations of about −0.15, −0.16 and +0.15.',
  },
]

const RECOMMENDATIONS = [
  { title: 'Move month-to-month customers onto longer contracts', text: 'Offer a discount or perk for switching to a one-year plan, aimed first at customers in their first year.' },
  { title: 'Build an onboarding program for the first 10 months', text: 'Check in early, since this is when most churn happens. Proactive support and usage tips could keep new customers longer.' },
  { title: 'Look into fiber optic pricing and service quality', text: 'Find out why fiber customers leave at twice the DSL rate. Compare price, outages and support tickets for fiber against DSL.' },
  { title: 'Bundle tech support and online security', text: 'Test free trials or discounted bundles for fiber and month-to-month customers who have neither service.' },
  { title: 'Nudge electronic-check payers toward automatic payment', text: 'Try a small credit for switching to bank or card autopay, and check whether it reduces churn in that group.' },
  { title: 'Test household and senior plans', text: 'Single customers and seniors churn more, so a family or loyalty plan is worth a small pilot.' },
]

export default function Insights() {
  return (
    <>
      <header className="page-head">
        <h1>Insights</h1>
        <p>What the data says, and what the business should do about it.</p>
      </header>

      <div className="kpis">
        {HEADLINES.map((h) => (
          <div className="kpi" key={h.label}>
            <span>{h.label}</span>
            <strong>{h.value}</strong>
            <span>{h.sub}</span>
          </div>
        ))}
      </div>

      <h2 className="section-title">Key findings</h2>
      <div className="grid">
        {FINDINGS.map((f) => (
          <section className="panel finding" key={f.title}>
            <span className="stat">{f.stat}</span>
            <h2>{f.title}</h2>
            <p>{f.text}</p>
          </section>
        ))}
      </div>

      <h2 className="section-title">Retention recommendations</h2>
      <section className="panel">
        <ol className="recs">
          {RECOMMENDATIONS.map((r) => (
            <li key={r.title}>
              <strong>{r.title}</strong>
              <span>{r.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <p className="note caveat">
        These are patterns in one month of data, not proven causes. Correlations come from label-encoded columns, so treat them as rough rankings. The notebook removes 11 customers with zero tenure and no total charges. It stops before the modelling step, so there is no predictive model yet.
      </p>
    </>
  )
}
