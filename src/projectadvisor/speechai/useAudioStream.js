import React, {useRef} from 'react';

/**
 * Custom hook for managing audio recording, processing, and playback.
 * 
 * Provides functions to start/stop recording from microphone, process the audio data
 * using AudioWorklet, play received audio responses, and manage the audio context.
 * 
 * This is a custom React hook that encapsulates all audio-related functionality
 * for the speech AI module. It manages the complete audio lifecycle including
 * recording, processing, and playback with proper cleanup and state management.
 * 
 * Architecture Role: Custom hook that provides reusable audio management
 * functionality across speech AI components.
 * 
 * Hook Dependencies:
 * - React.useRef for persistent audio object references
 * - React.useState for tracking audio playback state
 * - Browser Web Audio API and AudioWorklet for audio processing
 * 
 * @returns {Object} An object containing functions and state for audio management:
 *   - startRecording: Function to initialize and start audio recording
 *   - stopRecording: Function to stop recording and process collected audio data
 *   - playReceivedAudio: Function to play audio received as base64 string
 *   - stopPlayingAudio: Function to stop any currently playing audio
 *   - isSourceActive: Boolean state indicating if audio is currently playing
 */
export function useAudioStream() {
    
    const audioContextRef = useRef(null);
    const sourceRef = useRef(null);
    const streamRef = useRef(null);               // Persist the media stream
    const mediaStreamSourceRef = useRef(null);    // Persist the media stream source
    const audioProcessorNodeRef = useRef(null);   // Persist the audio processor node
    const audioChunksRef = useRef([]);            // Persist audio chunks
    const [isSourceActive, setIsSourceActive] = React.useState(false); // Track sourceRef state

    /**
     * Starts recording audio from the user's microphone.
     * 
     * Initializes audio context, configures stream with noise cancellation,
     * sets up AudioWorklet processing, and connects the audio nodes.
     * Collects audio data chunks through the processor node.
     * 
     * @returns {Promise<void>} Resolves when recording starts or error occurs
     * @sideEffects Stops any playing audio, initializes audio context, sets up audio processing pipeline, and starts audio capture
     */
    const startRecording = async () => {
        stopPlayingAudio();

        try {
            streamRef.current = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true,
                },
            });

            const audioContext = new AudioContext();
            audioContextRef.current = audioContext;

            console.log(audioContext.sampleRate);

            // Set up the audio worklet
            if (audioContext.audioWorklet) {
                await audioContext.audioWorklet.addModule('/audio-processor.js');
                mediaStreamSourceRef.current = audioContext.createMediaStreamSource(streamRef.current);
                audioProcessorNodeRef.current = new AudioWorkletNode(audioContext, 'audio-processor');

                mediaStreamSourceRef.current.connect(audioProcessorNodeRef.current);
                audioProcessorNodeRef.current.connect(audioContext.destination);

                audioProcessorNodeRef.current.port.onmessage = (event) => {
                    const audioBuffer = event.data; // Get the Int16Array buffer
                    audioChunksRef.current.push(audioBuffer); // Accumulate the audio buffer in an array
                    
                    console.log('Received audio chunk:', audioBuffer.length);
                };


            } else {
                console.error("AudioWorklet is not supported in this browser.");
            }
        } catch (err) {
            console.error("Error accessing the microphone or initializing audio stream:", err);
        }
    };

    /**
     * Stops recording audio and processes the collected data.
     * 
     * Stops all active audio tracks, cleans up audio nodes and connections,
     * processes and flattens the collected audio chunks into a single buffer,
     * and formats the data for sending to a speech-to-text service.
     * 
     * @returns {Promise<Object>} Object containing sample rate and audio data for processing
     * @sideEffects Stops audio capture, cleans up audio resources, processes audio chunks, and resets audio state
     */
    const stopRecording = async () => {
        // Add logging to see what we've collected
        console.log('Total chunks collected:', audioChunksRef.current.length);
        console.log('Total audio length:', audioChunksRef.current.reduce((acc, chunk) => acc + chunk.length, 0));

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (audioProcessorNodeRef.current) {
            audioProcessorNodeRef.current.disconnect();
            audioProcessorNodeRef.current.port.onmessage = null;
            audioProcessorNodeRef.current = null;
        }

        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            if (mediaStreamSourceRef.current) {
                mediaStreamSourceRef.current.disconnect();
                mediaStreamSourceRef.current = null;
            }
            audioContextRef.current.close().then(() => {
                console.log('AudioContext closed');
                audioContextRef.current = null;
            });
        }

        const flattenedBuffer = new Int16Array(audioChunksRef.current.reduce((acc, chunk) => acc + chunk.length, 0));
        let offset = 0;
        audioChunksRef.current.forEach(chunk => {
            flattenedBuffer.set(chunk, offset);
            offset += chunk.length;
        });

        // console.log(audioChunksRef.current);
        // console.log(Array.from(flattenedBuffer));
        

        const audioRequest = {
            sampleRate: audioContextRef.current.sampleRate,
            audioData: Array.from(flattenedBuffer),
        };

        // Add these logs
        console.log('Sample rate:', audioRequest.sampleRate);
        console.log('Audio data length:', audioRequest.audioData.length);
        console.log('Duration (seconds):', audioRequest.audioData.length / audioRequest.sampleRate);
        
        // Log some sample values to check for truncation
        console.log('First 10 samples:', audioRequest.audioData.slice(0, 10));
        console.log('Last 10 samples:', audioRequest.audioData.slice(-10));

        audioChunksRef.current = [];

        return audioRequest;
    };

    /**
     * Plays an audio response received as a base64 encoded string.
     * 
     * Decodes the base64 audio data, creates an audio buffer from it,
     * and plays it through the audio context.
     * 
     * @param {string} base64Audio - Base64 encoded audio data to play
     * @returns {Promise<void>} Resolves when audio playback starts
     * @sideEffects Converts base64 audio to blob, creates audio buffer, and plays audio through audio context
     */
    const playReceivedAudio = async (base64Audio) => {
        const audioBlob = new Blob([Uint8Array.from(atob(base64Audio), c => c.charCodeAt(0))], { type: 'audio/mpeg' });
        const audioUrl = URL.createObjectURL(audioBlob);

        await enableAudioContext();

        const audioData = await audioBlob.arrayBuffer();
        const audioBuffer = await audioContextRef.current.decodeAudioData(audioData);

        if (sourceRef.current) {
            sourceRef.current.stop();
        }

        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start(0);

        sourceRef.current = source;
        setIsSourceActive(true); // Explicitly set state to true
    };

    /**
     * Ensures the audio context is initialized and active.
     * 
     * Creates a new audio context if none exists, or resumes
     * an existing one if it's in a suspended state.
     * 
     * @returns {Promise<void>} Resolves when audio context is ready
     * @sideEffects Creates or resumes audio context for audio playback
     */
    const enableAudioContext = async () => {
        if (!audioContextRef.current) {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            audioContextRef.current = audioContext;
        }

        if (audioContextRef.current.state === 'suspended') {
            await audioContextRef.current.resume();
        }
    };

    /**
     * Stops any currently playing audio.
     * 
     * Stops the current audio source if active and updates the state.
     * 
     * @sideEffects Stops audio playback and updates isSourceActive state
     */
    const stopPlayingAudio = () => {
        if (sourceRef.current) {
            sourceRef.current.stop();
            sourceRef.current = null;  // Reset the sourceRef
            setIsSourceActive(false); // Explicitly set state to true
        }
    };

    return { startRecording, stopRecording, playReceivedAudio, stopPlayingAudio, isSourceActive };
}