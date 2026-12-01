export default function Notebook() {
  // Export with: jupyter nbconvert --to html analysis.ipynb --output-dir public/notebook --output analysis
  const src = `${import.meta.env.BASE_URL}notebook/analysis.html`
  return (
    <>
      <header className="page-head">
        <h1>Notebook</h1>
        <p>The full analysis, from cleaning to modelling.</p>
      </header>
      <section className="panel frame-panel">
        <iframe title="Analysis notebook" src={src} />
      </section>
    </>
  )
}
