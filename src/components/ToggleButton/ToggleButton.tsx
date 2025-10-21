import { memo, useCallback, useMemo, useState } from "react";

import { TunicCharacterRenderer } from "../TunicCharacterRenderer/TunicCharacterRenderer";
import {
  ToggleButtonProps,
  ToggleButtonPropsState,
} from "./ToggleButton.model";
import { ToggleButtonStyled } from "./ToggleButton.view";
import {
  calculateBackgroundShadowProps,
  calculateShadowColors,
  isValidRgbCode,
} from "./ToggleButton.viewModel";

export const ToggleButton = memo(({
  normal,
  hovered = { ...normal },
  toggled = { ...normal },
  disabled = { ...normal },
  consonants = [],
  vowels = [],
  onClick,
  isReversePoint = false,
  isDisabled = false,
  isToggled = false,
}: ToggleButtonProps) => {
  const color = normal.color ?? "#dddddd";
  const intensity = normal.intensity ?? 5;
  const distance = normal.distance ?? 5;
  const blur = normal.blur ?? 10;
  const padding = normal.padding ?? 0;
  const radius = normal.radius ?? 5;
  const [isHovered, setHovered] = useState(false);

  const pickCurrentState = useCallback((): ToggleButtonPropsState => {
    if (isDisabled) return disabled;
    if (isToggled) return toggled;
    if (isHovered) return hovered;
    return normal;
  }, [isDisabled, isToggled, isHovered, normal, disabled, toggled, hovered]);

  const defaultShadowColor = useMemo(() => ({
    shadow: "#a6a6a6",
    base: color,
    highlight: "#ffffff",
  }), [color]);

  const { shadow, highlight } = useMemo(
    () => calculateShadowColors(color, intensity) ?? defaultShadowColor,
    [color, intensity, defaultShadowColor]
  );

  const lineColor = useMemo(() => {
    const _current = pickCurrentState();
    return _current.lineColor ?? color;
  }, [pickCurrentState, color]);

  const background = useMemo(() => {
    const _current = pickCurrentState();
    return _current.color ?? color;
  }, [pickCurrentState, color]);

  const shadowStyle = useMemo(() => {
    const _current = pickCurrentState();

    const _colors = calculateShadowColors(
      _current.color ?? color,
      _current.intensity ?? intensity
    );

    return calculateBackgroundShadowProps(
      _current.distance ?? distance,
      _current.blur ?? blur,
      _colors?.shadow ?? shadow,
      _colors?.highlight ?? highlight,
      _current.isReverseShadow ?? false
    ).join(", ");
  }, [pickCurrentState, color, intensity, distance, blur, shadow, highlight]);

  const handleClick = useCallback(() => {
    if (!isDisabled && onClick) {
      onClick(isToggled, vowels[0]);
    }
  }, [isDisabled, onClick, isToggled, vowels]);

  if (normal.color && !isValidRgbCode(normal.color)) {
    console.warn("Color is not valid, default color(#dddddd) is used.");
  }

  return (
    <ToggleButtonStyled
      distance={distance}
      blur={blur}
      padding={padding}
      radius={radius}
      color={background}
      shadow={shadowStyle}
      onMouseOver={() => setHovered(true)}
      onMouseOut={() => setHovered(false)}
      onClick={handleClick}
    >
      <TunicCharacterRenderer
        width={50}
        height={75}
        consonants={consonants}
        vowels={vowels}
        lineColor={lineColor}
        lineWidth={1}
        isReversePoint={isReversePoint}
        isDrawingFrame={true}
      />
    </ToggleButtonStyled>
  );
});
