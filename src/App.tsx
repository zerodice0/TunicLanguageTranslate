import { Button, Flex, Heading, Text } from "@chakra-ui/react";
import { useCallback, useMemo } from "react";
import { useAtom, useAtomValue } from "jotai";

import {
  CurrentTunicCharacter,
  CurrentTunicWord,
} from "./atom/TunicLanguageAtom/TunicLanguageAtom";
import { TunicCharacter } from "./atom/TunicLanguageAtom/TunicLanguageAtom.model";
import { CurrentTunicCharacterDisplay } from "./components/CurrentTunicCharacterDisplay/CurrentTunicCharacterDisplay";
import { TunicCharacterRenderer } from "./components/TunicCharacterRenderer/TunicCharacterRenderer";
import { TunicCharacterVirtualKeyboard } from "./components/TunicCharacterVirtualKeyboard/TunicCharacterVirtualKeyboard";
import {
  parsingConsonantsToIPA,
  parsingVowelsToIPA,
} from "./modules/LanguageParer/LanguageParser";

export default function App() {
  const word = useAtomValue(CurrentTunicWord);

  const [currentTunicWord, setCurrentTunicWord] = useAtom(CurrentTunicWord);
  const [currentTunicCharacter, setCurrentTunicCharacter] = useAtom(
    CurrentTunicCharacter
  );

  const enterCharacter = () => {
    setCurrentTunicWord([...currentTunicWord, currentTunicCharacter]);
    setCurrentTunicCharacter({
      consonants: [],
      vowels: [],
      isReverse: false,
    });
  };

  const enterSpace = () => {
    setCurrentTunicWord([...currentTunicWord, { consonants: [], vowels: [] }]);
  };

  const enterBackspace = () => {
    setCurrentTunicWord(currentTunicWord.slice(0, -1));
  };

  const parsingCharacter = useCallback((character: TunicCharacter) => {
    let result = "";

    if (character.consonants.length === 0 && character.vowels.length === 0) {
      result = " ";
    } else if (character.isReverse) {
      result =
        parsingVowelsToIPA(character.vowels) +
        parsingConsonantsToIPA(character.consonants);
    } else {
      result =
        parsingConsonantsToIPA(character.consonants) +
        parsingVowelsToIPA(character.vowels);
    }

    return result;
  }, []);

  const parsedWord = useMemo(
    () => word.map((character, index) => ({
      id: `${index}-${character.consonants.join()}-${character.vowels.join()}-${character.isReverse ?? false}`,
      character,
      parsed: parsingCharacter(character)
    })),
    [word, parsingCharacter]
  );

  const displayText = useMemo(
    () => parsedWord.map(({ parsed }) => parsed).join(""),
    [parsedWord]
  );

  const linkToIpaReader = useCallback(() => {
    window.open(`http://ipa-reader.xyz/?text=${displayText}`);
  }, [displayText]);

  return (
    <Flex direction="column" textAlign="center">
      <Heading>Tunic Language Translator</Heading>
      <Flex align="center" justify="center">
        <Flex direction="column" width="100%">
          <CurrentTunicCharacterDisplay />
          <TunicCharacterVirtualKeyboard />
        </Flex>
        <Flex direction="column" width="100%">
          <Text>Result</Text>
          <Flex direction="row" width="100%" justifyContent="center">
            {parsedWord.map(({ id, character }) => (
              <TunicCharacterRenderer
                key={id}
                width={40}
                height={70}
                isReversePoint={character.isReverse}
                consonants={character.consonants}
                vowels={character.vowels}
                lineColor="#D5D5D5"
                isDrawingFrame={false}
              />
            ))}
          </Flex>
          <Text>{displayText}</Text>
        </Flex>
      </Flex>
      <Flex
        direction="row"
        width="100%"
        justifyContent="center"
        align="center"
        gap={5}
        marginTop="5"
      >
        <Button onClick={enterCharacter}>Enter</Button>
        <Button onClick={enterSpace}>Space</Button>
        <Button onClick={enterBackspace}>Backspace</Button>
        <Button onClick={linkToIpaReader}>Link to ipa-reader.xyz</Button>
      </Flex>
    </Flex>
  );
}
