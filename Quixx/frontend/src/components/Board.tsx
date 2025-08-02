import React from 'react';
import '../css/Board.css';

interface Selections {
    red: number[];
    yellow: number[];
    green: number[];
    blue: number[];
}

interface BoardProps {
    player: number;
    diceValues: number[];
    rolling: boolean;
    selections: Selections;
    turnSelections: Selections;
    locked: boolean;
    onSelect: (row: 'red' | 'yellow' | 'green' | 'blue', idx: number) => void;
}

const Board: React.FC<BoardProps> = ({
    player,
    diceValues,
    rolling,
    selections,
    turnSelections,
    locked,
    onSelect,
}) => {
    const redRow = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 'XX'];
    const yellowRow = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 'XX'];
    const greenRow = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 'XX'];
    const blueRow = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 'XX'];

    // Helper to determine if a square is playable based on dice
    const isPlayable = (
        row: 'red' | 'yellow' | 'green' | 'blue',
        idx: number
    ) => {
        if (rolling || locked) return false;
        const rowArr =
            row === 'red'
                ? redRow
                : row === 'yellow'
                  ? yellowRow
                  : row === 'green'
                    ? greenRow
                    : blueRow;
        const value = rowArr[idx];
        if (value === 'XX') return false;
        // White dice indices: 0 and 1
        const whiteTotal = diceValues[0] + diceValues[1];
        if (value === whiteTotal) return true;
        // Colored dice indices: 2-red, 3-yellow, 4-green, 5-blue
        const colorIdx =
            row === 'red' ? 2 : row === 'yellow' ? 3 : row === 'green' ? 4 : 5;
        // Try both white dice with colored die
        if (
            value === diceValues[0] + diceValues[colorIdx] ||
            value === diceValues[1] + diceValues[colorIdx]
        ) {
            return true;
        }
        return false;
    };

    // Helper to determine if a square is disabled
    const isDisabled = (
        row: 'red' | 'yellow' | 'green' | 'blue',
        idx: number
    ) => {
        // Locked disables all squares
        if (locked) return true;
        // Already selected permanently disables
        if (selections[row].includes(idx)) return true;
        // Special rule for second-to-last column (12 or 2)
        const lastIdx = 10;
        const xxIdx = 11;
        if (idx === lastIdx) {
            // Must have at least 5 previous greens marked
            const prevChecked = selections[row].filter(
                (i) => i < lastIdx
            ).length;
            if (prevChecked < 5 || selections[row].includes(lastIdx))
                return true;
        }
        // XX square is always disabled
        if (idx === xxIdx) return true;
        // Only furthest green-border can be unchecked (permanently)
        if (selections[row].includes(idx)) {
            const furthestGreen =
                selections[row].length > 0 ? Math.max(...selections[row]) : -1;
            if (idx !== furthestGreen) return true;
        }
        // Greyed out squares are disabled
        const furthestGreen =
            selections[row].length > 0 ? Math.max(...selections[row]) : -1;
        if (
            furthestGreen >= 0 &&
            idx < furthestGreen &&
            !selections[row].includes(idx)
        )
            return true;
        // Only allow if playable OR if selected this turn (for unselecting)
        if (!isPlayable(row, idx) && !turnSelections[row].includes(idx))
            return true;
        return false;
    };

    // Helper to get class for each number
    const getClass = (
        row: 'red' | 'yellow' | 'green' | 'blue',
        idx: number
    ) => {
        const lastIdx = 11;
        const xxIdx = 12;
        // XX square: only green if lastIdx is marked
        if (idx === xxIdx && selections[row].includes(lastIdx)) {
            return `board-row-number ${row} green-border`;
        }
        // XX square: not green if lastIdx is not marked
        if (idx === xxIdx && !selections[row].includes(lastIdx)) {
            return `board-row-number ${row}`;
        }
        // Highlight if selected permanently
        if (selections[row].includes(idx))
            return `board-row-number ${row} green-border`;
        // Highlight if selected this turn
        if (turnSelections[row].includes(idx))
            return `board-row-number ${row} green-border`;
        // Find the furthest green-border index in this row
        const furthestGreen =
            selections[row].length > 0 ? Math.max(...selections[row]) : -1;
        if (
            furthestGreen >= 0 &&
            idx < furthestGreen &&
            !selections[row].includes(idx)
        )
            return `board-row-number ${row} greyed`;
        return `board-row-number ${row}`;
    };

    return (
        <section>
            <div className="board">
                <p>Player {player}</p>
                {/* Red row */}
                <div className="board-row">
                    {redRow.map((num, idx) => (
                        <>
                            <div
                                key={idx}
                                className={getClass('red', idx)}
                                onClick={() =>
                                    !isDisabled('red', idx) &&
                                    onSelect('red', idx)
                                }
                                style={{
                                    cursor: isDisabled('red', idx)
                                        ? 'not-allowed'
                                        : 'pointer',
                                }}
                            >
                                {num}
                            </div>
                            {idx === 9 && <div className="board-row-divider" />}
                        </>
                    ))}
                    <div className="board-row-count">
                        {(selections.red.length * (selections.red.length + 1)) /
                            2}
                    </div>
                </div>
                {/* Yellow row */}
                <div className="board-row">
                    {yellowRow.map((num, idx) => (
                        <>
                            <div
                                key={idx}
                                className={getClass('yellow', idx)}
                                onClick={() =>
                                    !isDisabled('yellow', idx) &&
                                    onSelect('yellow', idx)
                                }
                                style={{
                                    cursor: isDisabled('yellow', idx)
                                        ? 'not-allowed'
                                        : 'pointer',
                                }}
                            >
                                {num}
                            </div>
                            {idx === 9 && <div className="board-row-divider" />}
                        </>
                    ))}
                    <div className="board-row-count">
                        {(selections.yellow.length *
                            (selections.yellow.length + 1)) /
                            2}
                    </div>
                </div>
                {/* Green row */}
                <div className="board-row">
                    {greenRow.map((num, idx) => (
                        <>
                            <div
                                key={idx}
                                className={getClass('green', idx)}
                                onClick={() =>
                                    !isDisabled('green', idx) &&
                                    onSelect('green', idx)
                                }
                                style={{
                                    cursor: isDisabled('green', idx)
                                        ? 'not-allowed'
                                        : 'pointer',
                                }}
                            >
                                {num}
                            </div>
                            {idx === 9 && <div className="board-row-divider" />}
                        </>
                    ))}
                    <div className="board-row-count">
                        {(selections.green.length *
                            (selections.green.length + 1)) /
                            2}
                    </div>
                </div>
                {/* Blue row */}
                <div className="board-row">
                    {blueRow.map((num, idx) => (
                        <>
                            <div
                                key={idx}
                                className={getClass('blue', idx)}
                                onClick={() =>
                                    !isDisabled('blue', idx) &&
                                    onSelect('blue', idx)
                                }
                                style={{
                                    cursor: isDisabled('blue', idx)
                                        ? 'not-allowed'
                                        : 'pointer',
                                }}
                            >
                                {num}
                            </div>
                            {idx === 9 && <div className="board-row-divider" />}
                        </>
                    ))}
                    <div className="board-row-count">
                        {(selections.blue.length *
                            (selections.blue.length + 1)) /
                            2}
                    </div>
                </div>
                {/* Grand total row aligned under points column */}
                <div className="board-row board-row-total">
                    {/* Empty cells for alignment */}
                    {[...Array(redRow.length)].map((_, idx) => (
                        <div key={idx} style={{ flex: 1 }} />
                    ))}
                    <div className="board-row-total-value">
                        {(['red', 'yellow', 'green', 'blue'] as const).reduce(
                            (sum, color) =>
                                sum +
                                (selections[color].length *
                                    (selections[color].length + 1)) /
                                    2,
                            0
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Board;
