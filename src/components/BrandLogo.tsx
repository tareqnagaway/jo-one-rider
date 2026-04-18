import { Image, type ImageStyle, type StyleProp } from 'react-native';

const SRC = require('../../assets/brand-logo.png');

type Props = {
  /** ارتفاع الشعار (عرض تلقائي مع الحفاظ على النسبة) */
  height?: number;
  style?: StyleProp<ImageStyle>;
};

/** الشعار الرسمي (خلفية شفافة) — من assets/brand-logo.png */
export function BrandLogo({ height = 52, style }: Props) {
  return (
    <Image
      source={SRC}
      accessibilityLabel="JO ONE"
      resizeMode="contain"
      style={[{ height, width: height * 3.2, maxWidth: '92%' }, style]}
    />
  );
}
