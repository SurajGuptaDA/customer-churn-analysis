import { useEffect, useState } from 'react'
import * as XLSX from 'xlsx'

const BASE = import.meta.env.BASE_URL
const FILE_PATH = `${BASE}data/churn_analysis.xlsx` // your workbook in public/data/
const DASH_IMG = `${BASE}excel/dashboard.png`       // optional screenshot fallback
const MAX_ROWS = 500

// Option B: paste the src URL from Excel for the web -> File -> Share -> Embed.
// Leave empty to use Microsoft's Office viewer on the file hosted on GitHub Pages.
const ONEDRIVE_EMBED_URL = 'https://1drv.ms/x/c/0f240d8d3f6b369c/IQRKIsjOS_ABQ4fh-eigCDNJAbd-PFmfN4SS634lZo04LXE?em=2&wdAllowInteractivity=False&AllowTyping=True&wdHideGridlines=True&wdHideHeaders=True&wdDownloadButton=True&wdInConfigurator=True&wdInConfigurator=True'
const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname)
const fileUrl = `${window.location.origin}${FILE_PATH}`
const OFFICE_VIEWER = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`
const EMBED_SRC = ONEDRIVE_EMBED_URL || OFFICE_VIEWER

export default function ExcelView() {
  const [sheets, setSheets] = useState([])
  const [active, setActive] = useState('__live')
  const [error, setError] = useState('')
  const [imgFailed, setImgFailed] = useState(false)

  // useEffect(() => {
  //   fetch(FILE_PATH)
  //     .then((r) => {
  //       if (!r.ok) throw new Error('missing')
  //       return r.arrayBuffer()
  //     })
  //     .then((buf) => {
  //       const wb = XLSX.read(buf)
  //       setSheets(
  //         wb.SheetNames
  //           // the workbook's own dashboard sheet is shown through the embed, not as a raw table
  //           .filter((name) => name.trim().toLowerCase() !== 'dashboard')
  //           .map((name) => ({
  //             name,
  //             rows: XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '' }),
  //           }))
  //       )
  //     })
  //     .catch(() => setError('Could not load data/churn_analysis.xlsx. Add your workbook to public/data/.'))
  // }, [])

  const sheet = sheets.find((s) => s.name === active)
  const tab = (id, label) => (
    <button role="tab" aria-selected={active === id} className={active === id ? 'subtab on' : 'subtab'} onClick={() => setActive(id)}>
      {label}
    </button>
  )

  return (
    <>
      <header className="page-head">
        <h1>Excel workbook</h1>
        <p>The dashboard and supporting sheets from my Excel analysis.</p>
      </header>

      <div className="subtabs" role="tablist" aria-label="Workbook views">
        {tab('__live', 'Interactive dashboard')}
        {tab('__img', 'Screenshot')}
        {sheets.map((s) => tab(s.name, s.name))}
        <a className="btn push" href={FILE_PATH} download>Download .xlsx</a>
      </div>

      {active === '__live' && (
        <section className="panel frame-panel">
          {isLocal && !ONEDRIVE_EMBED_URL ? (
            <p className="empty">
              The Office viewer needs a public file URL, so it will not load on localhost. It will work once the site is deployed to GitHub Pages.
            </p>
          ) : (
            <iframe title="Excel dashboard" src={EMBED_SRC} />
          )}
        </section>
      )}

      {active === '__img' && (
        <section className="panel">
          {imgFailed ? (
            <p className="empty">Add an image of your dashboard at public/excel/dashboard.png.</p>
          ) : (
            <img className="dash-img" src={DASH_IMG} alt="Excel churn dashboard" onError={() => setImgFailed(true)} />
          )}
        </section>
      )}

      {!['__live', '__img'].includes(active) && error && <p className="empty">{error}</p>}

      {sheet && (
        <section className="panel">
          {sheet.rows.length === 0 ? (
            <p className="note">This sheet has no cell data.</p>
          ) : (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>{sheet.rows[0].map((c, i) => <th key={i}>{String(c)}</th>)}</tr>
                  </thead>
                  <tbody>
                    {sheet.rows.slice(1, MAX_ROWS + 1).map((r, i) => (
                      <tr key={i}>{r.map((c, j) => <td key={j}>{String(c)}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {sheet.rows.length > MAX_ROWS + 1 && (
                <p className="note">Showing the first {MAX_ROWS} rows. Download the workbook for the rest.</p>
              )}
            </>
          )}
        </section>
      )}
    </>
  )
}
