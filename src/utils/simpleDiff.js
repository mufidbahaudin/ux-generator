
export const diffLines = (text1, text2) => {
  const lines1 = text1 ? text1.split('\n') : [];
  const lines2 = text2 ? text2.split('\n') : [];
  
  const diff = [];
  let i = 0;
  let j = 0;
  
  while (i < lines1.length || j < lines2.length) {
      if (i < lines1.length && j < lines2.length && lines1[i] === lines2[j]) {
          diff.push({ value: lines1[i] });
          i++;
          j++;
      } else {
        // Look ahead to find a match
        let foundMatch = false;
        
        // Simple heuristic: 
        if (j < lines2.length && !lines1.includes(lines2[j], i)) {
             diff.push({ value: lines2[j] + '\n', added: true });
             j++;
        } else if (i < lines1.length) {
             diff.push({ value: lines1[i] + '\n', removed: true });
             i++;
        } else {
             j++; // Fallback
        }
      }
  }
  
  return diff;
};
