import confetti from 'canvas-confetti';

export function triggerConfetti() {
  try {
    // Left side burst
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
      colors: ['#6366f1', '#10b981', '#06b6d4', '#f59e0b']
    });
    // Right side burst
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
      colors: ['#6366f1', '#10b981', '#06b6d4', '#f59e0b']
    });
  } catch (e) {
    console.log('Confetti effect triggered');
  }
}
