import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView } from 'react-native';
import Card from './components/Card';

const NUM_COLS = 4;

const generateDeck = () => {
  const nums = [];
  for (let i = 1; i <= (NUM_COLS * NUM_COLS) / 2; i++) nums.push(i);
  const pairNums = [...nums, ...nums];
  // shuffle
  for (let i = pairNums.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairNums[i], pairNums[j]] = [pairNums[j], pairNums[i]];
  }
  return pairNums.map((n, idx) => ({ id: idx, value: n, matched: false, openedCount: 0 }));
};

export default function App() {
  const [deck, setDeck] = useState(generateDeck());
  const [selected, setSelected] = useState([]);
  const [disabled, setDisabled] = useState(false);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (selected.length === 2) {
      setDisabled(true);
      setMoves(m => m + 1);
      const [a, b] = selected;
      if (deck[a].value === deck[b].value) {
        setTimeout(() => {
          setDeck(prev => prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)));
          setScore(s => s + 20);
          setSelected([]);
          setDisabled(false);
        }, 500);
      } else {
        // increment openedCount penalty if card was revealed before
        setTimeout(() => {
          setDeck(prev => {
            const next = prev.map((c, i) => {
              if (i === a || i === b) {
                const alreadyOpened = c.openedCount > 0;
                return { ...c, openedCount: c.openedCount + 1 };
              }
              return c;
            });
            return next;
          });
          // deduct points for cards that were revealed before (per card -1)
          setScore(s => {
            const deduct = [a, b].reduce((acc, idx) => acc + (deck[idx].openedCount > 0 ? 1 : 0), 0);
            return s - deduct;
          });
          setSelected([]);
          setDisabled(false);
        }, 800);
      }
    }
  }, [selected]);

  useEffect(() => {
    // check win
    if (deck.length > 0 && deck.every(c => c.matched)) {
      setWon(true);
      setDisabled(true);
    }
  }, [deck]);

  const onPressCard = idx => {
    if (disabled) return;
    if (won) return;
    const card = deck[idx];
    if (card.matched) return;
    if (selected.includes(idx)) return;
    setDeck(prev => prev.map((c, i) => (i === idx ? { ...c } : c)));
    setSelected(s => [...s, idx]);
    // if card was opened before (but not matched), penalty will be applied when mismatch occurs
  };

  const resetGame = () => {
    setDeck(generateDeck());
    setSelected([]);
    setDisabled(false);
    setScore(0);
    setMoves(0);
    setWon(false);
  };

  const renderRow = rowIdx => {
    const row = [];
    for (let col = 0; col < NUM_COLS; col++) {
      const idx = rowIdx * NUM_COLS + col;
      const card = deck[idx];
      const revealed = card.matched || selected.includes(idx);
      row.push(
        <Card key={card.id} value={card.value} revealed={revealed} onPress={() => onPressCard(idx)} />
      );
    }
    return <View style={styles.row}>{row}</View>;
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Memory Card Game</Text>
      <View style={styles.infoRow}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Score</Text>
          <Text style={styles.infoValue}>{score}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Moves</Text>
          <Text style={styles.infoValue}>{moves}</Text>
        </View>
      </View>

      <View style={styles.board}>
        {[0, 1, 2, 3].map(r => renderRow(r))}
      </View>

      {won && (
        <View style={styles.winBanner}>
          <Text style={styles.winTitle}>Congratulations!</Text>
          <Text style={styles.winSubtitle}>You matched all the cards!</Text>
        </View>
      )}

      <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
        <Text style={styles.resetText}>Restart Game</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingTop: 30, backgroundColor: '#f8f9fb' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 16 },
  infoRow: { flexDirection: 'row', width: '90%', justifyContent: 'space-between', marginBottom: 16 },
  infoBox: { backgroundColor: '#fff', padding: 12, borderRadius: 10, alignItems: 'center', width: '48%' },
  infoLabel: { fontSize: 12, color: '#666' },
  infoValue: { fontSize: 20, fontWeight: '700', color: '#1e88e5' },
  board: { width: '92%', alignItems: 'center' },
  row: { flexDirection: 'row' },
  resetButton: { marginTop: 20, backgroundColor: '#1565c0', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 10 },
  resetText: { color: '#fff', fontWeight: '700' }
});
