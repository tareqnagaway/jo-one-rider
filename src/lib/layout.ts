import { useWindowDimensions } from 'react-native';

/** عرض المحتوى: يتوسّط على التابلت ويحدّ العرض على الشاشات العريضة */
export function useContentWidth(max = 520) {
  const { width } = useWindowDimensions();
  return Math.min(Math.max(width - 48, 280), max);
}
