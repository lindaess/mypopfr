/**
 * SpeechToTextStreaming Component
 * 
 * A component that provides real-time speech-to-text functionality with streaming.
 * It records audio from the user's microphone, processes it using AudioWorklet,
 * sends it to the server for transcription, and can play back audio responses.
 * 
 * This is an advanced utility component that enables real-time voice processing
 * with low-latency audio streaming. It uses Web Audio API and AudioWorklet for
 * efficient audio processing and provides immediate feedback through audio playback.
 * 
 * Architecture Role: Advanced utility component that provides real-time streaming
 * speech processing capabilities within the speech AI module.
 * 
 * Component Interactions:
 * - Uses WellnessUtil for audio streaming API calls
 * - Integrates with browser Web Audio API and AudioWorklet
 * - Processes audio data in real-time for immediate transcription
 * - Provides audio playback functionality for responses
 * 
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - User login information including JWT token
 * @param {string} props.sessionId - Optional session ID for tracking conversation context
 * @returns {JSX.Element} - Rendered UI for speech recording controls
 */
import React from 'react';
import {handleAudioStreaming} from '../../../utilityFunctions/WellnessUtil';

// Global variables to store audio-related objects and data
let audioContext; // Store the audio context globally
let stream;       // Store the media stream globally
let mediaStreamSource; // Store mediaStreamSource globally
let audioProcessorNode = null;  // Declare audioProcessorNode in a higher scope
let audioChunks = [];

export default function SpeechToTextStreaming(props) {

    const{loginUser, sessionId} = props;

    const [isRecording, setIsRecording] = React.useState(false);
    const audioContextRef = React.useRef(null);  // Reference to the AudioContext
    const sourceRef = React.useRef(null);        // Reference to the audio source node
    
    /**
     * Starts recording audio from the user's microphone for streaming.
     * 
     * Requests microphone access, initializes AudioContext with AudioWorklet,
     * sets up the audio processing pipeline, and begins collecting audio chunks.
     * 
     * @returns {Promise<void>} Resolves when recording starts or error occurs
     * @sideEffects Initializes audio context, sets up audio processing pipeline, and starts audio capture
     */
    const startRecording = async () => {

        try{
            // Request access to the microphone with specific audio settings
            stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    // sampleRate: 16000,      // Use the sample rate of the microphone
                    channelCount: 1,        // Mono audio (1 channel)
                    echoCancellation: true, // Enable echo cancellation
                    noiseSuppression: true, // Enable noise suppression
                },
            });
        
            audioContext = new AudioContext();

            console.log(audioContext.sampleRate);
            
            // Check if the AudioWorkletNode is supported
            if (audioContext.audioWorklet) {
                // Load the audio worklet processor
                await audioContext.audioWorklet.addModule('/audio-processor.js');
                
                mediaStreamSource = audioContext.createMediaStreamSource(stream);
                audioProcessorNode = new AudioWorkletNode(audioContext, 'audio-processor');
                
                mediaStreamSource.connect(audioProcessorNode);
                audioProcessorNode.connect(audioContext.destination);
            
                // Listen for audio processing events from the processor
                audioProcessorNode.port.onmessage = (event) => {
                    const audioBuffer = event.data;  // Get the Int16Array buffer
                    audioChunks.push(audioBuffer);  // Accumulate the audio buffer in an array
                };

                setIsRecording(true);
            } else {
                console.error("AudioWorklet is not supported in this browser.");
            }
        }catch(err){
            console.error("Error accessing the microphone or initializing audio stream:", err);
        }
    };

    /**
     * Stops recording, processes the collected audio data, and handles the response.
     * 
     * Stops all audio tracks, cleans up audio processing nodes and connections,
     * processes collected audio into a format for sending to the server,
     * sends the audio data for transcription, and plays any audio response.
     * 
     * @returns {Promise<void>} Resolves when recording stops and processing completes
     * @sideEffects Stops audio capture, cleans up audio resources, processes audio data, and plays response audio
     */
    const stopRecording = async () => {
        setIsRecording(false);
        if (stream) {
            // Stop all tracks in the media stream
            stream.getTracks().forEach(track => track.stop());
            stream = null;  // Clear the stream reference
        }


        if (audioProcessorNode) {
            audioProcessorNode.disconnect();
            audioProcessorNode.port.onmessage = null; // Stop receiving messages
            audioProcessorNode = null; // Clear the audioProcessorNode reference
        }
    
    
        if (audioContext && audioContext.state !== 'closed') {
            // Disconnect the mediaStreamSource and close the audio context
            if (mediaStreamSource) {
                mediaStreamSource.disconnect();
                mediaStreamSource = null;  // Clear mediaStreamSource reference
            }
            audioContext.close().then(() => {
                console.log('AudioContext closed');
                audioContext = null;  // Clear the audioContext reference
            });
        };

        // Flatten the `audioChunks` array into a single buffer
        const flattenedBuffer = new Int16Array(audioChunks.reduce((acc, chunk) => acc + chunk.length, 0));
        let offset = 0;
        audioChunks.forEach(chunk => {
            flattenedBuffer.set(chunk, offset);
            offset += chunk.length;
        });

        const audioRequest = {
            sampleRate: audioContext.sampleRate,
            audioData: Array.from(flattenedBuffer) // Convert to an array for JSON serialization
        };

        if(sessionId){
            audioRequest.sessionId = sessionId;
        }

        const audioResponse = await handleAudioStreaming(audioRequest, loginUser.jwtToken);

        if(!audioResponse){
            console.error("Error processing the audio stream");
        }

        const textResponse = audioResponse.text;  // Get the text from the response
        console.log(`Received text: ${textResponse}`);

        playReceivedAudio(audioResponse.base64AudioData);

    };

    /**
     * Plays audio received from the server response.
     * 
     * Converts base64-encoded audio to a blob, creates an audio buffer,
     * and plays it through the audio context. Stops any previously
     * playing audio before starting the new one.
     * 
     * @param {string} base64Audio - Base64-encoded audio data to play
     * @returns {Promise<void>} Resolves when audio playback starts
     * @sideEffects Converts audio data, creates audio buffer, and plays audio through audio context
     */
    const playReceivedAudio = async (base64Audio) => {
        
        console.log(base64Audio)

        // Convert Base64 to Blob
        const audioBlob = new Blob([Uint8Array.from(atob(base64Audio), c => c.charCodeAt(0))], { type: 'audio/mpeg' });
        const audioUrl = URL.createObjectURL(audioBlob);

        await enableAudioContext();
        
        console.log('Received audio data');
        const audioData = await audioBlob.arrayBuffer();
        const audioBuffer = await audioContextRef.current.decodeAudioData(audioData);

        // Stop the previous audio source if it exists
        if (sourceRef.current) {
            console.log('Stopping previous audio source');
            sourceRef.current.stop();
        }

        // Create a new audio buffer source
        console.log('Playing new audio source');
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start(0);

        sourceRef.current = source; // Store the reference to the current
    };

    /**
     * Ensures the audio context is initialized and active for playback.
     * 
     * Creates a new audio context if one doesn't exist, or resumes
     * an existing context if it's in a suspended state.
     * 
     * @returns {Promise<void>} Resolves when audio context is ready
     * @sideEffects Creates or resumes audio context for audio playback
     */
    const enableAudioContext = async () => {
        console.log('Enabling audio context');
        if (!audioContextRef.current) {
            console.log('Creating new AudioContext');
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            audioContextRef.current = audioContext;

            console.log(`Audio context state ${audioContext.state}`);
        }

        // Resume the AudioContext if it's in a suspended state
        if (audioContextRef.current.state === 'suspended') {
            await audioContextRef.current.resume();
            console.log('AudioContext resumed');
        }

    }
    
    /**
     * Renders the recording control buttons.
     * Buttons are enabled or disabled based on the current recording state.
     * 
     * @returns {JSX.Element} UI controls for starting and stopping recording
     */
    return (
        <div>
        <button onClick={startRecording} disabled={isRecording}>
            Start Recording
        </button>
        <button onClick={stopRecording} disabled={!isRecording}>
            Stop Recording
        </button>
    </div>
    )
}
