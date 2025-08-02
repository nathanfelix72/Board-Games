import './App.css';
import Board from './components/Board';
import Dice from './components/Dice';
import React, { useState } from 'react';

// Type for selections
interface Selections {
    red: number[];
    yellow: number[];
    green: number[];
    blue: number[];
}

function App() {
    const [diceValues, setDiceValues] = useState([1, 1, 1, 1, 1, 1]);
    const [rolling, setRolling] = useState(false);
    const [turn, setTurn] = useState<1 | 2>(1);
    // Each player's permanent selections
    const [playerSelections, setPlayerSelections] = useState<Selections[]>([
        { red: [], yellow: [], green: [], blue: [] },
        { red: [], yellow: [], green: [], blue: [] },
    ]);
    // Each player's selections for the current turn
    const [turnSelections, setTurnSelections] = useState<Selections[]>([
        { red: [], yellow: [], green: [], blue: [] },
        { red: [], yellow: [], green: [], blue: [] },
    ]);

    // Helper to handle marking a square for a player
    const handleSelect = (
        playerIdx: number,
        row: 'red' | 'yellow' | 'green' | 'blue',
        idx: number
    ) => {
        // Only allow if it's this player's turn and less than 2 selections
        const totalSelections = Object.values(turnSelections[playerIdx]).reduce(
            (sum, arr) => sum + arr.length,
            0
        );
        if (turn !== playerIdx + 1 || totalSelections >= 2) return;
        // Only allow if not already selected permanently
        if (playerSelections[playerIdx][row].includes(idx)) return;
        // Only allow if not already selected this turn
        if (turnSelections[playerIdx][row].includes(idx)) return;
        // Add to turnSelections
        setTurnSelections((selections) => {
            const newSelections = [...selections];
            newSelections[playerIdx] = {
                ...newSelections[playerIdx],
                [row]: [...newSelections[playerIdx][row], idx].sort(
                    (a, b) => a - b
                ),
            };
            return newSelections;
        });
    };

    // End turn: lock in selections and switch turn
    const endTurn = () => {
        const currentIdx = turn - 1;
        setPlayerSelections((selections) => {
            const newSelections = [...selections];
            (['red', 'yellow', 'green', 'blue'] as const).forEach((row) => {
                newSelections[currentIdx][row] = Array.from(
                    new Set([
                        ...newSelections[currentIdx][row],
                        ...turnSelections[currentIdx][row],
                    ])
                ).sort((a, b) => a - b);
            });
            return newSelections;
        });
        // Clear turnSelections for current player
        setTurnSelections((selections) => {
            const newSelections = [...selections];
            newSelections[currentIdx] = {
                red: [],
                yellow: [],
                green: [],
                blue: [],
            };
            return newSelections;
        });
        // Switch turn
        setTurn(turn === 1 ? 2 : 1);
    };

    // Check if current player has selected 2 squares
    const currentSelections = Object.values(turnSelections[turn - 1]).reduce(
        (sum, arr) => sum + arr.length,
        0
    );
    const canEndTurn = currentSelections > 0;

    return (
        <>
            <Board
                player={1}
                diceValues={diceValues}
                rolling={rolling}
                selections={playerSelections[0]}
                turnSelections={turnSelections[0]}
                locked={turn !== 1}
                onSelect={(
                    row: 'red' | 'yellow' | 'green' | 'blue',
                    idx: number
                ) => handleSelect(0, row, idx)}
            />
            <Dice
                diceValues={diceValues}
                setDiceValues={setDiceValues}
                rolling={rolling}
                setRolling={setRolling}
            />
            <Board
                player={2}
                diceValues={diceValues}
                rolling={rolling}
                selections={playerSelections[1]}
                turnSelections={turnSelections[1]}
                locked={turn !== 2}
                onSelect={(
                    row: 'red' | 'yellow' | 'green' | 'blue',
                    idx: number
                ) => handleSelect(1, row, idx)}
            />
            <div style={{ textAlign: 'center', margin: '1rem 0' }}>
                <p>Current Turn: Player {turn}</p>
                <button
                    onClick={endTurn}
                    disabled={!canEndTurn}
                    style={{
                        padding: '0.7rem 2.2rem',
                        fontSize: '1.2rem',
                        borderRadius: '0.7rem',
                        border: 'none',
                        background: canEndTurn ? '#27ae60' : '#bbb',
                        color: '#fff',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 8px #aaa',
                        cursor: canEndTurn ? 'pointer' : 'not-allowed',
                        transition: 'background 0.2s',
                    }}
                >
                    End Turn
                </button>
            </div>
        </>
    );
}

export default App;
