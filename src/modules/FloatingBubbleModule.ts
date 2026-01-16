import { NativeModules, NativeEventEmitter } from 'react-native';

const { FloatingBubbleModule } = NativeModules;

export interface FloatingBubble {
  checkOverlayPermission(): Promise<boolean>;
  requestOverlayPermission(): Promise<boolean>;
  startFloatingBubble(): Promise<boolean>;
  stopFloatingBubble(): Promise<boolean>;
  isServiceRunning(): Promise<boolean>;
}

export default FloatingBubbleModule as FloatingBubble;
