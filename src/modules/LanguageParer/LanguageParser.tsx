import { predefinedConsonants, predefinedVowels } from "./LanguageParser.model";

// Create Maps for O(1) lookup performance
const consonantMap = new Map(
  predefinedConsonants.map(c => [
    c.list.slice().sort((a, b) => a - b).join(','),
    c.ipa
  ])
);

const vowelMap = new Map(
  predefinedVowels.map(v => [
    v.list.slice().sort((a, b) => a - b).join(','),
    v.ipa
  ])
);

export const parsingConsonantsToIPA = (consonants: number[]) => {
  const key = [...consonants].sort((a, b) => a - b).join(',');
  return consonantMap.get(key) ?? "";
};

export const parsingVowelsToIPA = (vowels: number[]) => {
  const key = [...vowels].sort((a, b) => a - b).join(',');
  return vowelMap.get(key) ?? "";
};

export const isExistConsonants = (consonants: number[]) =>
  predefinedConsonants.some(data =>
    consonants.every(consonant => data.list.includes(consonant))
  );

export const isExistVowels = (vowels: number[]) =>
  predefinedVowels.some(data =>
    vowels.every(vowel => data.list.includes(vowel))
  );
