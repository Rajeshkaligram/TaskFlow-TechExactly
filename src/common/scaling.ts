import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (iPhone 11 Pro, iPhone X, etc.)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

export const horizontalScale = (size: number): number => {
  return (SCREEN_WIDTH / BASE_WIDTH) * size;
};

export const verticalScale = (size: number): number => {
  return (SCREEN_HEIGHT / BASE_HEIGHT) * size;
};

export const moderateScale = (size: number, factor: number = 0.5): number => {
  return size + (horizontalScale(size) - size) * factor;
};

export const moderateVerticalScale = (size: number, factor: number = 0.5): number => {
  return size + (verticalScale(size) - size) * factor;
};

export const scaleFontSize = (size: number): number => {
  const newSize = horizontalScale(size);
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

export const getScreenDimensions = () => {
  return {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  };
};

export const isSmallDevice = (): boolean => {
  return SCREEN_WIDTH < 375;
};

export const isLargeDevice = (): boolean => {
  return SCREEN_WIDTH >= 414;
};

export const getResponsiveValue = <T,>(small: T, medium: T, large: T): T => {
  if (isSmallDevice()) return small;
  if (isLargeDevice()) return large;
  return medium;
};
