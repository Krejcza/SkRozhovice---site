import React, { useEffect, useState } from 'react';
import './MatchesTable.css';
import { jwtDecode } from 'jwt-decode';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrophy, faTimesCircle, faEquals } from "@fortawesome/free-solid-svg-icons";



const MatchesTable = () => {

  const getDefaultSeason = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0 = leden, 6 = červenec

  const startYear = month >= 6 ? year : year - 1;
  const endYear = startYear + 1;

  return `${startYear}/${endYear}`;
};


const seasonOptions = ["2024/2025", "2025/2026", "2026/2027"];
  const [matches, setMatches] = useState([]);
  const [matchesError, setMatchesError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [players, setPlayers] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState(getDefaultSeason());
  const [newMatch, setNewMatch] = useState({
    round: '',
    date: '',
    kickoffTime: '',
    teamDomaci: '',
    teamHoste: '',
    score: '',
    mvpPlayer: '',
    season: selectedSeason,
  });
  const [editMatch, setEditMatch] = useState(null);

  // ověří se jestli je uživatel přihlášený
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000;
        setIsLoggedIn(decodedToken.exp > currentTime);
      } catch (error) {
        console.error('Chyba dekódování tokenu:', error);
      }
    }

    const controller = new AbortController();
    const fetchPlayers = async () => {
      try {
        const response = await fetch('https://skrozhovice-backend.vercel.app/api/players', { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Neplatná odpověď API');
        if (!controller.signal.aborted) setPlayers(data);
      } catch (error) {
        if (!controller.signal.aborted) console.error('Chyba načítání hráčů:', error);
      }
    };
    fetchPlayers();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let retryTimer;
    let requestTimer;
    const fetchMatches = async (attempt = 1) => {
      const request = new AbortController();
      const abortRequest = () => request.abort();
      controller.signal.addEventListener('abort', abortRequest, { once: true });
      requestTimer = setTimeout(abortRequest, 15000);
      try {
        const response = await fetch(`https://skrozhovice-backend.vercel.app/api/matches?season=${encodeURIComponent(selectedSeason)}`, {
          signal: request.signal,
          cache: 'no-store'
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Neplatná odpověď API');
        if (controller.signal.aborted) return;
        setMatches(data.sort((a, b) => a.round - b.round));
        setIsLoading(false);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Chyba načítání zápasů:', error);
        if (attempt < 3) {
          retryTimer = setTimeout(() => fetchMatches(attempt + 1), attempt * 1000);
        } else {
          setMatchesError('Zápasy se nepodařilo načíst.');
          setIsLoading(false);
        }
      } finally {
        clearTimeout(requestTimer);
        controller.signal.removeEventListener('abort', abortRequest);
      }
    };
    setIsLoading(true);
    setMatchesError(null);
    setMatches([]);
    fetchMatches();
    return () => {
      controller.abort();
      clearTimeout(retryTimer);
      clearTimeout(requestTimer);
    };
  }, [selectedSeason, reloadKey]);

  // Funkce na přidání nového zápasu
const handleAddMatch = async () => {
  try {
    const response = await fetch('https://skrozhovice-backend.vercel.app/api/matches', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        ...newMatch,
      })
    });
  
      if (response.ok) {
        const addedMatch = await response.json();
        setMatches((prevMatches) => [...prevMatches, addedMatch]);
        setNewMatch({ round: '', date: '', kickoffTime: '', teamDomaci: '', teamHoste: '', score: '' });
      } else {
        console.error('Chyba při přidání zápasu:', await response.text());
      }
    } catch (error) {
      console.error('Chyba při přidání zápasu:', error);
    }
  };

  // Funkce na editaci zápasů
  const handleEditMatchSubmit = async () => {
    if (editMatch) {
      const updatedData = {
        ...editMatch,
        mvpPlayer: editMatch.mvpPlayer || '',
        season: editMatch.season || selectedSeason
      };
      try {
        const response = await fetch(`https://skrozhovice-backend.vercel.app/api/matches/${editMatch._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(updatedData),
        });

        if (response.ok) {
          const updatedMatch = await response.json();
          setMatches((prevMatches) =>
            prevMatches.map((match) => (match._id === updatedMatch._id ? updatedMatch : match))
          );
          setEditMatch(null);
        } else {
          console.error('Chyba upravování zápasů');
        }
      } catch (error) {
        console.error('Chyba upravování zápasů:', error);
      }
    }
  };


  // Function to delete a match
  const handleDeleteMatch = async (id) => {
    const confirmDelete = window.confirm('Opravdu chcete smazat tento zápas?');
  
    if (confirmDelete) {
      try {
        const response = await fetch(`https://skrozhovice-backend.vercel.app/api/matches/${id}`, {
          method: 'DELETE',
          headers: { 
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
  
        if (response.ok) {
          setMatches((prevMatches) => prevMatches.filter(match => match._id !== id));
        } else {
          console.error('Chyba mazání zápasu');
        }
      } catch (error) {
        console.error('Chyba mazání zápasu:', error);
      }
    } else {
      console.log('Smazání zápasu přerušeno.');
    }
  };

  // funkce na změny co napíše uživatel
  const handleEditInputChange = (e) => {
    setEditMatch({
      ...editMatch,
      [e.target.name]: e.target.value
    });
  };

  const getMatchResult = (match) => {
    if (!match.score || !match.teamDomaci || !match.teamHoste) return '';
  
    const scores = match.score.match(/\d+/g);
    if (!scores || scores.length < 2) return '';
  
    const [domaciScore, hosteScore] = scores.map(Number);
  
    // Zjistíme, zda je SK Rozhovice domácí tým
    const isRozhoviceHome = match.teamDomaci === "SK Rozhovice";
  
    if (isRozhoviceHome) {
      if (domaciScore > hosteScore) return 'WIN';
      if (domaciScore < hosteScore) return 'LOST';
    } else {
      if (hosteScore > domaciScore) return 'WIN';
      if (hosteScore < domaciScore) return 'LOST';
    }
  
    return 'EVEN';
  };
  
  

  return (
    <div className="matches-table">

      <div className="season-selector">
        <label htmlFor="season">Vyber sezónu:</label>
        <select
          id="season"
          value={selectedSeason}
          onChange={(e) => setSelectedSeason(e.target.value)}
        >
<option value="2026/2027">2026/2027</option>
<option value="2025/2026">2025/2026</option>
<option value="2024/2025">2024/2025</option>
        </select>
      </div>

      <h2 className='main-topic-small'>Seznam Zápasů</h2>
      {isLoading ? (
        <div className="spinner-container">
          <div className="spinner-table"></div>
          <p>Načítáme zápasy. Prosíme o strpení.</p>
        </div>
      ) : matchesError ? (
        <div className="spinner-container" role="alert">
          <p>{matchesError}</p>
          <button type="button" className="editation-match-btn" onClick={() => setReloadKey((prev) => prev + 1)}>Načíst znovu</button>
        </div>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Kolo</th>
                <th>Datum</th>
                <th>Čas Výkopu</th>
                <th>Zápas</th>
                <th>Skóre</th>
                <th>Výsledek</th> 
                {isLoggedIn && <th>Akce</th>}
              </tr>
            </thead>
            <tbody>
              {matches.map((match) => (
                <tr key={match._id}>
                  <td>{match.round}</td>
                  <td>{match.date ? new Date(match.date).toLocaleDateString() : ''}</td>
                  <td>{match.kickoffTime}</td>
                  <td>{match.teamDomaci} - {match.teamHoste}</td>
                  <td>{match.score}</td>
                  <td>
                    {getMatchResult(match) === "WIN" && <FontAwesomeIcon className='winner-mode' icon={faTrophy} />}
                    {getMatchResult(match) === "LOST" && <FontAwesomeIcon className='looser-mode' icon={faTimesCircle} />}
                    {getMatchResult(match) === "EVEN" && <FontAwesomeIcon className='even-mode' icon={faEquals} />}
                  </td>

                  {isLoggedIn && (
                    <td>
                      <div className='buttons-for-editation-match'>
                        <button className='editation-match-btn' onClick={() => {
                           setEditMatch({ ...match, season: match.season || selectedSeason });
                        }}>Editovat</button>
                        <button className='deletion-match-btn' onClick={() => handleDeleteMatch(match._id)}>Smazat</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {isLoggedIn && (
            <div className="add-match-form">
              <h3>Přidat nový zápas</h3>
              <label htmlFor="season-new">Sezóna:</label>
              <select
                id="season-new"
                value={newMatch.season}
                onChange={(e) =>
                  setNewMatch((prev) => ({ ...prev, season: e.target.value }))
                }
              >
                {seasonOptions.map((season) => (
                  <option key={season} value={season}>
                    {season}
                  </option>
                ))}
              </select>
              <label htmlFor="round-mtch">Kolo:</label>
              <input
                id='round-mtch'
                type="text"
                placeholder="Kolo"
                value={newMatch.round}
                onChange={(e) => setNewMatch({ ...newMatch, round: e.target.value })}
              />
              <label htmlFor="date-mtch">Datum:</label>
              <input
                id='date-mtch'
                type="date"
                placeholder="Datum"
                value={newMatch.date ? newMatch.date.split('T')[0] : ''}
                onChange={(e) => setNewMatch({ ...newMatch, date: e.target.value })}
              />
              <label htmlFor="time-mtch">Čas:</label>
              <input
                id='time-mtch'
                type="time"
                placeholder="Čas Výkopu"
                value={newMatch.kickoffTime}
                onChange={(e) => setNewMatch({ ...newMatch, kickoffTime: e.target.value })}
              />
              <label htmlFor="hometm-mtch">Tým domácí:</label>
              <input
                id='hometm-mtch'
                type="text"
                placeholder="Domácí tým"
                value={newMatch.teamDomaci}
                onChange={(e) => setNewMatch({ ...newMatch, teamDomaci: e.target.value })}
              />
              <label htmlFor="awaytm-mtch">Tým hosté:</label>
              <input
                id='awaytm-mtch'
                type="text"
                placeholder="Hostující tým"
                value={newMatch.teamHoste}
                onChange={(e) => setNewMatch({ ...newMatch, teamHoste: e.target.value })}
              />
              <label htmlFor="score-mtch">Skóre:</label>
              <input
                id='score-mtch'
                type="text"
                placeholder="Skóre"
                value={newMatch.score}
                onChange={(e) => setNewMatch({ ...newMatch, score: e.target.value })}
              />
              <label htmlFor="bestpl-mtch">Nejlepší hráč:</label>
              <select
                id='bestpl-mtch'
                className='vyber-hrace'
                value={newMatch.mvpPlayer}
                onChange={(e) => setNewMatch({ ...newMatch, mvpPlayer: e.target.value })}
              >
                <option value="">Vyber MVP zápasu</option>
                {players.map((player) => (
                  <option key={player._id} value={player.name}>
                    {player.name}
                  </option>
                ))}
              </select>
              <button onClick={handleAddMatch}>Přidat zápas</button>
            </div>
          )}

          {editMatch && (
            <div className="edit-match-form">
              <h3>Upravit zápas - Kolo {editMatch.round}</h3>

              <label htmlFor="season-mtch">Sezóna:</label>
              <select
                id="season-mtch"
                name="season"
                value={editMatch.season || seasonOptions[seasonOptions.length - 1]}
                onChange={handleEditInputChange}
              >
                {seasonOptions.map((season) => (
                  <option key={season} value={season}>
                    {season}
                  </option>
                ))}
              </select>
              <label htmlFor="date-mtch">Datum:</label>
              <input
                id='date-mtch'
                type="date"
                name="date"
                value={editMatch.date ? editMatch.date.split('T')[0] : ''}
                onChange={handleEditInputChange}
              />
              <label htmlFor="time-mtch">Čas:</label>
              <input
                id='time-mtch'
                type="time"
                name="kickoffTime"
                value={editMatch.kickoffTime}
                onChange={handleEditInputChange}
              />
              <label htmlFor="hometm-mtch">Tým domácí:</label>
              <input
                id='hometm-mtch'
                type="text"
                name="teamDomaci"
                value={editMatch.teamDomaci}
                onChange={handleEditInputChange}
                placeholder="Domácí tým"
              />
              <label htmlFor="awaytm-mtch">Tým hosté:</label>
              <input
                id='awaytm-mtch'
                type="text"
                name="teamHoste"
                value={editMatch.teamHoste}
                onChange={handleEditInputChange}
                placeholder="Hostující tým"
              />
              <label htmlFor="score-mtch">Skóre:</label>
              <input
                id='score-mtch'
                type="text"
                name="score"
                value={editMatch.score}
                onChange={handleEditInputChange}
                placeholder="Skóre"
              />
              <label htmlFor="bestpl-mtch">Nejlepší hráč:</label>
                <select
                  id='bestpl-mtch'
                  name="mvpPlayer"
                  value={editMatch.mvpPlayer || ''} // Toto už máme
                  onChange={handleEditInputChange}
                  className='vyber-hrace'
                >
                  <option value="">Vyber MVP zápasu</option>
                  {players.map((player) => (
                    <option 
                      key={player._id} 
                      value={player.name}
                      defaultValue={editMatch.mvpPlayer === player.name} // Přidáme selected pro aktuální MVP
                    >
                      {player.name}
                    </option>
                  ))}
                </select>
              <button onClick={handleEditMatchSubmit}>Uložit změny</button>
              <button onClick={() => setEditMatch(null)}>Zrušit</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
export default MatchesTable;