import { useEffect, useMemo, useState } from 'react'
import Papa from 'papaparse'

const PAGE_SIZE = 25

export default function Dataset() {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)

  useEffect(() => {
    // Put your CSV at public/data/telco_churn.csv
    Papa.parse(`${import.meta.env.BASE_URL}data/telco_churn.csv`, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (res) => setRows(res.data),
      error: () => setError('Could not load data/telco_churn.csv. Add the file to public/data/.'),
    })
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(q)))
  }, [rows, query])

  const columns = rows[0] ? Object.keys(rows[0]) : []
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  return (
    <>
      <header className="page-head">
        <h1>Dataset</h1>
        <p>{rows.length ? `${filtered.length.toLocaleString()} of ${rows.length.toLocaleString()} customers` : 'Browse the raw records.'}</p>
      </header>

      {error && <p className="empty">{error}</p>}

      {rows.length > 0 && (
        <section className="panel">
          <div className="toolbar">
            <input
              type="search"
              placeholder="Search any column"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(0) }}
            />
            <a className="btn" href={`${import.meta.env.BASE_URL}data/telco_churn.csv`} download>Download CSV</a>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {visible.map((r, i) => (
                  <tr key={i}>{columns.map((c) => <td key={c}>{r[c]}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pager">
            <button className="btn" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page + 1} of {pages}</span>
            <button className="btn" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </section>
      )}
    </>
  )
}
