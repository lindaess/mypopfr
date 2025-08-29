/**
 * Speech AI Module Export File
 * 
 * This file serves as the main entry point for the Speech AI module within the
 * project advisor section. It exports components and hooks that provide speech-to-text
 * functionality, audio recording, and real-time audio processing capabilities.
 * 
 * Architecture Role: Module export file that provides a clean interface for importing
 * speech AI-related components and hooks from other parts of the application.
 * 
 * Component Exports:
 * - SpeachToText: Basic speech recording component for file-based audio upload
 * - SpeechToTextStreaming: Advanced real-time streaming speech processing component
 * - useAudioStream: Custom hook for comprehensive audio management functionality
 * 
 * Note: The SpeachToText component has a typo in its name but is kept as-is
 * for compatibility with existing code.
 */
import SpeachToText from "./SpeachToText";
import SpeechToTextStreaming from "./SpeechToTextStreaming";
import useAudioStream from "./useAudioStream";

export {
  SpeachToText,
  SpeechToTextStreaming,
  
}