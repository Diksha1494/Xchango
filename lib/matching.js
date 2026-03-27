const intersectCount = (a = [], b = []) => {
  const setA = new Set(a.map((item) => String(item || '').toLowerCase().trim()).filter(Boolean));
  const setB = new Set(b.map((item) => String(item || '').toLowerCase().trim()).filter(Boolean));
  let count = 0;
  for (const value of setA) {
    if (setB.has(value)) {
      count += 1;
    }
  }
  return count;
};

export function calculateMatchScore(userA, userB) {
  const aWantedToBOffered = intersectCount(userA?.skillsWanted, userB?.skillsOffered);
  const bWantedToAOffered = intersectCount(userB?.skillsWanted, userA?.skillsOffered);

  const score = aWantedToBOffered * 50 + bWantedToAOffered * 50;
  const isPerfectMatch = aWantedToBOffered > 0 && bWantedToAOffered > 0;

  return {
    score,
    isPerfectMatch,
    aWantedToBOffered,
    bWantedToAOffered,
  };
}

