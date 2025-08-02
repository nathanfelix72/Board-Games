import React, { useRef } from 'react';
import '../css/board.css';
import '../css/dice.css';

interface DiceProps {
    diceValues: number[];
    setDiceValues: React.Dispatch<React.SetStateAction<number[]>>;
    rolling: boolean;
    setRolling: React.Dispatch<React.SetStateAction<boolean>>;
}

const Dice: React.FC<DiceProps> = ({
    diceValues,
    setDiceValues,
    rolling,
    setRolling,
}) => {
    const diceColors = [
        { name: 'white1', color: '#fff', border: '#ccc' },
        { name: 'white2', color: '#fff', border: '#ccc' },
        { name: 'red', color: '#e74c3c', border: '#c0392b' },
        { name: 'yellow', color: '#f9e79f', border: '#f7ca18' },
        { name: 'green', color: '#27ae60', border: '#145a32' },
        { name: 'blue', color: '#3498db', border: '#154360' },
    ];

    function getRandomValue() {
        return Math.floor(Math.random() * 6) + 1;
    }

    const intervalRef = useRef<number | null>(null);

    const rollDice = () => {
        if (rolling) return;
        setRolling(true);
        let cycles = 0;
        intervalRef.current = window.setInterval(() => {
            setDiceValues((diceValues) =>
                diceValues.map(() => getRandomValue())
            );
            cycles++;
            if (cycles > 20) {
                if (intervalRef.current)
                    window.clearInterval(intervalRef.current);
                setDiceValues((diceValues) =>
                    diceValues.map(() => getRandomValue())
                );
                setRolling(false);
            }
        }, 100);
    };

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                margin: '2rem 0',
            }}
        >
            <div className="dice-mat">
                {diceColors.map((dice, idx) => {
                    const colorClass = dice.name.startsWith('white')
                        ? 'white'
                        : dice.name;
                    return (
                        <div
                            key={dice.name}
                            className={`dice ${
                                colorClass + (rolling ? ' rolling' : '')
                            }`}
                        >
                            {diceValues[idx]}
                        </div>
                    );
                })}
            </div>
            <button
                onClick={rollDice}
                disabled={rolling}
                className="dice-roll-btn"
            >
                {rolling ? 'Rolling...' : 'Roll Dice'}
            </button>
        </div>
    );
};

export default Dice;
