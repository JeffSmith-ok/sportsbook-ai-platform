import { useState, useEffect, useCallback } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

// Mock data for fallback
const MOCK_DATA = [
  {
    id: "match1",
    home_team: "Team A",
    away_team: "Team B",
    bookmakers: [
      {
        title: "Bookmaker 1",
        markets: [
          { outcomes: [
            { name: "Team A", price: 1.5 },
            { name: "Draw", price: 3 },
            { name: "Team B", price: 2.5 }
          ] }
        ]
      }
    ]
  },
  {
    id: "match2",
    home_team: "Team C",
    away_team: "Team D",
    bookmakers: [
      {
        title: "Bookmaker 1",
        markets: [
          { outcomes: [
            { name: "Team C", price: 2 },
            { name: "Draw", price: 2.8 },
            { name: "Team D", price: 3.5 }
          ] }
        ]
      }
    ]
  }
]

function App() {
  const [matches, setMatches] = useState([])
  const [_previousOdds, setPreviousOdds] = useState({})
  const [loading, setLoading] = useState(true)

  const fetchOdds = useCallback(async () => {
    try {
      const response = await fetch(
        `https://api.the-odds-api.com/v4/sports/soccer_epl/odds/?regions=us&markets=h2h&apiKey=${import.meta.env.VITE_ODDS_API_KEY}`
      )

      let data
      if (!response.ok) {
        console.warn("API failed, using mock data")
        data = MOCK_DATA
      } else {
        data = await response.json()
        if (!Array.isArray(data) || data.length === 0) {
          console.warn("API returned empty data, using mock data")
          data = MOCK_DATA
        }
      }

      data = data.slice(0, 5)

      setPreviousOdds(prev => {
        const newPreviousOdds = {}

        const mapped = data.map(match => {
          const homeKey = match.home_team.toLowerCase().replace(" ", "_")
          const awayKey = match.away_team.toLowerCase().replace(" ", "_")

          const bookmakers = match.bookmakers.length
            ? match.bookmakers.map(book => {
                const market = book.markets?.[0]
                const odds = market?.outcomes?.reduce((acc, outcome) => {
                  const key = outcome.name.toLowerCase().replace(" ", "_")
                  const randomBump = (Math.random() - 0.5) * 0.1
                  acc[key] = outcome.price + randomBump
                  return acc
                }, {}) || {}

                const oddsWithHighlight = {}
                for (const key of [homeKey, "draw", awayKey]) {
                  const curr = odds[key] ?? 1
                  const prevValue = prev[`${match.id}-${book.title || book.key}-${key}`]
                  let cls = ""
                  if (prevValue !== undefined) {
                    if (curr > prevValue) cls = "odds-up"
                    else if (curr < prevValue) cls = "odds-down"
                  }
                  oddsWithHighlight[key] = { value: curr.toFixed(2), className: cls }
                  newPreviousOdds[`${match.id}-${book.title || book.key}-${key}`] = curr
                }

                return { name: book.title || book.key, odds: oddsWithHighlight }
              })
            : [
                {
                  name: "No Bookmaker",
                  odds: {
                    [homeKey]: { value: 1, className: "" },
                    draw: { value: 1, className: "" },
                    [awayKey]: { value: 1, className: "" }
                  }
                }
              ]

          return {
            id: match.id,
            teams: `${match.home_team} vs ${match.away_team}`,
            homeKey,
            awayKey,
            bookmakers
          }
        })

        setMatches(mapped)
        setLoading(false)
        return newPreviousOdds
      })
    } catch (err) {
      console.error("Fetch failed, using mock data:", err)
      setMatches(MOCK_DATA.map(match => ({
        id: match.id,
        teams: `${match.home_team} vs ${match.away_team}`,
        homeKey: match.home_team.toLowerCase().replace(" ", "_"),
        awayKey: match.away_team.toLowerCase().replace(" ", "_"),
        bookmakers: match.bookmakers.map(book => {
          const market = book.markets?.[0]
          const odds = market?.outcomes?.reduce((acc, outcome) => {
            acc[outcome.name.toLowerCase().replace(" ", "_")] = outcome.price
            return acc
          }, {}) || {}
          return {
            name: book.title || book.key,
            odds: {
              [match.home_team.toLowerCase().replace(" ", "_")]: { value: odds[match.home_team.toLowerCase().replace(" ", "_")], className: "" },
              draw: { value: odds["draw"], className: "" },
              [match.away_team.toLowerCase().replace(" ", "_")]: { value: odds[match.away_team.toLowerCase().replace(" ", "_")], className: "" }
            }
          }
        })
      })))
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOdds()
    const interval = setInterval(fetchOdds, 10000)
    return () => clearInterval(interval)
  }, [fetchOdds])

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>

      <h1>Live Soccer Odds (API or Mock)</h1>

      {loading ? (
        <p>Loading odds...</p>
      ) : (
        <table border="1" style={{ marginTop: "20px", width: "100%", textAlign: "center" }}>
          <thead>
            <tr>
              <th>Match</th>
              <th>Bookmaker</th>
              <th>Home Win</th>
              <th>Draw</th>
              <th>Away Win</th>
            </tr>
          </thead>
          <tbody>
            {matches.length > 0 ? (
              matches.map(match =>
                (match.bookmakers.length > 0
                  ? match.bookmakers
                  : [
                      {
                        name: "No Bookmaker",
                        odds: {
                          [match.homeKey]: { value: 1, className: "" },
                          draw: { value: 1, className: "" },
                          [match.awayKey]: { value: 1, className: "" }
                        }
                      }
                    ]
                ).map(book => (
                  <tr key={`${match.id}-${book.name}`}>
                    <td>{match.teams}</td>
                    <td>{book.name}</td>
                    <td className={book.odds[match.homeKey]?.className || ""}>
                      {book.odds[match.homeKey]?.value ?? "-"}
                    </td>
                    <td className={book.odds["draw"]?.className || ""}>
                      {book.odds["draw"]?.value ?? "-"}
                    </td>
                    <td className={book.odds[match.awayKey]?.className || ""}>
                      {book.odds[match.awayKey]?.value ?? "-"}
                    </td>
                  </tr>
                ))
              )
            ) : (
              <tr>
                <td colSpan="5">No matches loaded yet</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </>
  )
}

export default App