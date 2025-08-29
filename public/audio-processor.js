/**
 * audio-processor.js - Web Audio API Audio Worklet Processor
 * 
 * This is a utility component that provides real-time audio processing functionality
 * using the Web Audio API's AudioWorkletProcessor. It handles microphone input
 * processing, converts audio data from Float32Array format to Int16Array format,
 * and communicates processed audio data back to the main thread. This processor
 * is designed for real-time audio applications like voice recording and audio streaming.
 * 
 * Role: Utility component for real-time audio processing and format conversion
 * Architecture: AudioWorkletProcessor with audio data conversion and messaging
 * Dependencies: Web Audio API AudioWorkletProcessor for audio processing capabilities
 */

/**
 * AudioProcessor class for real-time audio processing
 * Extends AudioWorkletProcessor to handle microphone input and audio format conversion
 * Processes audio data in real-time and sends converted data to the main thread
 */
class AudioProcessor extends AudioWorkletProcessor {
    /**
     * Processes incoming audio data from microphone input
     * Converts Float32Array audio data to Int16Array format and sends to main thread
     * 
     * @param {Array} inputs - Array of input audio data arrays from audio sources
     * @param {Array} outputs - Array of output audio data arrays (not used in this processor)
     * @param {Object} parameters - Audio parameters for processing (not used in this processor)
     * @returns {boolean} Returns true to keep the processor alive for continuous processing
     * Side effects: Sends converted audio data to main thread via postMessage
     */
    process(inputs, outputs, parameters) {
        const input = inputs[0];  // Input from the microphone
        if (input) {
            const audioData = input[0];  // Get the audio data from the first channel (mono)
            const audioBuffer = new Int16Array(audioData.length);

            // Convert Float32Array ([-1, 1]) to Int16Array ([-32767, 32767])
            for (let i = 0; i < audioData.length; i++) {
                audioBuffer[i] = Math.max(-1, Math.min(1, audioData[i])) * 32767;
            }

            // Post the audioBuffer to the main thread
            this.port.postMessage(audioBuffer);
        }

        return true;  // Keep the processor alive
    }
}

/**
 * Registers the AudioProcessor with the Web Audio API
 * Makes the processor available for use in AudioWorklet contexts
 * @param {string} 'audio-processor' - Name identifier for the processor
 * @param {Class} AudioProcessor - The processor class to register
 */
registerProcessor('audio-processor', AudioProcessor);