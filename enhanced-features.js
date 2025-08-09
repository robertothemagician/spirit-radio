/**
 * Module 4: Enhanced Features for Spirit Radio
 * - Custom word reveal
 * - Voice selection from ElevenLabs
 * - Simple audio enhancements
 */

class EnhancedFeaturesModule {
    constructor(spiritRadio) {
        this.spiritRadio = spiritRadio;
        this.logger = spiritRadio.log.bind(spiritRadio);
        this.audioPlaying = {
            static: false,
            music: false
        };
    }

    /**
     * Initialize the module
     */
    initialize() {
        this.logger('🔧 Initializing Enhanced Features Module...');
        
        // Add reveal word input to Ed controls
        this.addRevealWordInput();
        
        // Add voice selector to ElevenLabs config
        this.addVoiceSelector();
        
        // Enhance the Spirit Radio with new methods
        this.enhanceSpiritRadio();
        
        this.logger('✅ Enhanced Features Module ready!');
    }

    /**
     * Add reveal word input to Ed controls
     */
    addRevealWordInput() {
        const edControls = document.querySelector('#ed-controls');
        if (!edControls) {
            this.logger('❌ Could not find Ed controls');
            return;
        }
        
        const inputContainer = document.createElement('div');
        inputContainer.className = 'config-row';
        inputContainer.innerHTML = `
            <label for="reveal-word" class="config-label">Reveal Word:</label>
            <input type="text" id="reveal-word" placeholder="BUTTERFLY" class="config-input">
        `;
        
        // Insert at the beginning of Ed controls
        edControls.insertBefore(inputContainer, edControls.firstChild);
        this.logger('✅ Reveal word input added');
    }

    /**
     * Add voice selector to ElevenLabs config
     */
    addVoiceSelector() {
        const configSection = document.querySelector('#elevenlabs-config');
        if (!configSection) {
            this.logger('❌ Could not find ElevenLabs config section');
            return;
        }
        
        // Find where to insert the voice selector
        const voiceIdRow = document.querySelector('#elevenlabs-config .config-row:nth-child(2)');
        if (!voiceIdRow) {
            this.logger('❌ Could not find voice ID row');
            return;
        }
        
        const selectorContainer = document.createElement('div');
        selectorContainer.className = 'config-row';
        selectorContainer.innerHTML = `
            <label for="voice-selector" class="config-label">Select Voice:</label>
            <select id="voice-selector" class="config-input" disabled>
                <option value="">Loading voices...</option>
            </select>
            <button id="refresh-voices" class="big-button elevenlabs-button" style="margin-top: 10px;">
                🔄 Refresh Voice List
            </button>
        `;
        
        // Insert after voice ID row
        voiceIdRow.parentNode.insertBefore(selectorContainer, voiceIdRow.nextSibling);
        this.logger('✅ Voice selector added');
        
        // Setup event listener for refresh button
        const refreshButton = document.getElementById('refresh-voices');
        if (refreshButton) {
            refreshButton.addEventListener('click', () => this.fetchAndPopulateVoices());
        }
        
        // Setup event listener for voice selector
        const selector = document.getElementById('voice-selector');
        if (selector) {
            selector.addEventListener('change', () => {
                const voiceIdInput = document.getElementById('elevenlabs-voice-id');
                if (voiceIdInput && selector.value) {
                    voiceIdInput.value = selector.value;
                }
            });
        }
    }

    /**
     * Enhance Spirit Radio with new methods
     */
    enhanceSpiritRadio() {
        // Store original methods to call later
        const originalPlayStatic = this.spiritRadio.playStatic;
        const originalPlayMusic = this.spiritRadio.playMusic;
        const originalStopAllAudio = this.spiritRadio.stopAllAudio;
        const originalPerformReveal = this.spiritRadio.edNigma.performReveal;
        
        // Enhance performReveal to use custom word
        this.spiritRadio.edNigma.performReveal = async (customWord = null) => {
            if (!this.spiritRadio.edNigma.voice) {
                this.logger("❌ Ed's voice not ready");
                return;
            }

            // Get word from input or use default
            const wordInput = document.getElementById('reveal-word');
            const word = (customWord || (wordInput && wordInput.value.trim())) || "BUTTERFLY";
            
            // Call original method with the word
            return originalPerformReveal.call(this.spiritRadio.edNigma, word);
        };
        
        // Enhance playStatic with improved audio
        this.spiritRadio.playStatic = () => {
            this.logger('📡 Broadcasting static signal...');
            
            // Stop any playing music
            if (this.audioPlaying.music) {
                this.stopAudio('music');
            }
            
            // Play static sound
            this.playStaticSound();
            
            // Also call original method for compatibility
            originalPlayStatic.call(this.spiritRadio);
        };
        
        // Enhance playMusic with improved audio
        this.spiritRadio.playMusic = () => {
            this.logger('🎵 Playing ethereal background music...');
            
            // Stop any playing static
            if (this.audioPlaying.static) {
                this.stopAudio('static');
            }
            
            // Play music sound
            this.playMusicSound();
            
            // Also call original method for compatibility
            originalPlayMusic.call(this.spiritRadio);
        };
        
        // Enhance stopAllAudio to stop our audio too
        this.spiritRadio.stopAllAudio = () => {
            this.logger('⏹️ Terminating all audio broadcasts...');
            
            // Stop our audio
            this.stopAudio('static');
            this.stopAudio('music');
            
            // Call original method
            originalStopAllAudio.call(this.spiritRadio);
        };
        
        // Add new method to fetch and populate voices
        this.spiritRadio.fetchAndPopulateVoices = () => {
            return this.fetchAndPopulateVoices();
        };
        
        // Add auto-populate voices when credentials are set
        const originalSaveElevenLabsConfig = this.spiritRadio.saveElevenLabsConfig;
        this.spiritRadio.saveElevenLabsConfig = function() {
            const result = originalSaveElevenLabsConfig.apply(this, arguments);
            
            // If successful, fetch voices
            if (this.edNigma && this.edNigma.voice && this.edNigma.voice.useElevenLabs) {
                setTimeout(() => {
                    this.fetchAndPopulateVoices();
                }, 500);
            }
            
            return result;
        };
    }
    
    /**
     * Play static sound using Web Audio API
     */
    playStaticSound() {
        if (!this.spiritRadio.audioContext) return;
        
        // Stop any existing static
        this.stopAudio('static');
        
        try {
            // Create noise generator
            const bufferSize = 2 * this.spiritRadio.audioContext.sampleRate;
            const noiseBuffer = this.spiritRadio.audioContext.createBuffer(1, bufferSize, this.spiritRadio.audioContext.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            
            // Fill buffer with noise
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
            
            // Create source and gain
            const whiteNoise = this.spiritRadio.audioContext.createBufferSource();
            whiteNoise.buffer = noiseBuffer;
            whiteNoise.loop = true;
            
            const gainNode = this.spiritRadio.audioContext.createGain();
            gainNode.gain.value = 0.15; // Lower volume
            
            // Add some filtering for "radio static" effect
            const filter = this.spiritRadio.audioContext.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.value = 1000;
            filter.Q.value = 0.5;
            
            // Connect nodes
            whiteNoise.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.spiritRadio.audioContext.destination);
            
            // Start playback
            whiteNoise.start();
            
            // Store reference
            this.staticSource = whiteNoise;
            this.audioPlaying.static = true;
            
            this.logger('✅ Static sound playing');
        } catch (error) {
            this.logger(`❌ Error playing static: ${error.message}`);
        }
    }
    
    /**
     * Play music sound using Web Audio API
     */
    playMusicSound() {
        if (!this.spiritRadio.audioContext) return;
        
        // Stop any existing music
        this.stopAudio('music');
        
        try {
            // Create oscillators for ethereal sound
            const osc1 = this.spiritRadio.audioContext.createOscillator();
            const osc2 = this.spiritRadio.audioContext.createOscillator();
            const osc3 = this.spiritRadio.audioContext.createOscillator();
            
            // Set frequencies for a pleasant chord
            osc1.frequency.value = 220; // A3
            osc2.frequency.value = 277.18; // C#4
            osc3.frequency.value = 329.63; // E4
            
            // Create gain nodes
            const gain1 = this.spiritRadio.audioContext.createGain();
            const gain2 = this.spiritRadio.audioContext.createGain();
            const gain3 = this.spiritRadio.audioContext.createGain();
            const masterGain = this.spiritRadio.audioContext.createGain();
            
            // Set gains (volumes)
            gain1.gain.value = 0.1;
            gain2.gain.value = 0.1;
            gain3.gain.value = 0.1;
            masterGain.gain.value = 0.2;
            
            // Add reverb-like effect
            const convolver = this.spiritRadio.audioContext.createConvolver();
            const reverbBuffer = this.createReverbBuffer();
            convolver.buffer = reverbBuffer;
            
            // Connect oscillators to gains
            osc1.connect(gain1);
            osc2.connect(gain2);
            osc3.connect(gain3);
            
            // Connect gains to master gain
            gain1.connect(masterGain);
            gain2.connect(masterGain);
            gain3.connect(masterGain);
            
            // Connect master gain to convolver and to output
            masterGain.connect(convolver);
            convolver.connect(this.spiritRadio.audioContext.destination);
            
            // Start oscillators
            osc1.start();
            osc2.start();
            osc3.start();
            
            // Store references
            this.musicSources = [osc1, osc2, osc3];
            this.audioPlaying.music = true;
            
            this.logger('✅ Ethereal music playing');
        } catch (error) {
            this.logger(`❌ Error playing music: ${error.message}`);
        }
    }
    
    /**
     * Create a simple reverb buffer
     */
    createReverbBuffer() {
        const duration = 3;
        const decay = 2.0;
        const sampleRate = this.spiritRadio.audioContext.sampleRate;
        const length = sampleRate * duration;
        const buffer = this.spiritRadio.audioContext.createBuffer(2, length, sampleRate);
        
        const leftChannel = buffer.getChannelData(0);
        const rightChannel = buffer.getChannelData(1);
        
        for (let i = 0; i < length; i++) {
            const t = i / sampleRate;
            const amplitude = Math.exp(-t / decay);
            
            // Random noise with exponential decay
            leftChannel[i] = (Math.random() * 2 - 1) * amplitude;
            rightChannel[i] = (Math.random() * 2 - 1) * amplitude;
        }
        
        return buffer;
    }
    
    /**
     * Stop audio playback
     */
    stopAudio(type) {
        if (type === 'static' && this.staticSource) {
            try {
                this.staticSource.stop();
                this.staticSource = null;
                this.audioPlaying.static = false;
            } catch (e) {
                // Ignore errors
            }
        } else if (type === 'music' && this.musicSources) {
            try {
                this.musicSources.forEach(source => {
                    try {
                        source.stop();
                    } catch (e) {
                        // Ignore errors
                    }
                });
                this.musicSources = null;
                this.audioPlaying.music = false;
            } catch (e) {
                // Ignore errors
            }
        }
    }

    /**
     * Fetch voices from ElevenLabs and populate selector
     */
    async fetchAndPopulateVoices() {
        const selector = document.getElementById('voice-selector');
        if (!selector) return;
        
        selector.disabled = true;
        selector.innerHTML = '<option value="">Loading voices...</option>';
        
        if (!this.spiritRadio.edNigma || !this.spiritRadio.edNigma.voice) {
            selector.innerHTML = '<option value="">Voice system not ready</option>';
            return;
        }
        
        const apiKey = this.spiritRadio.edNigma.voice.elevenLabsConfig.apiKey;
        if (!apiKey) {
            selector.innerHTML = '<option value="">API key required</option>';
            return;
        }
        
        try {
            const response = await fetch(`${this.spiritRadio.edNigma.voice.elevenLabsConfig.baseUrl}/voices`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'xi-api-key': apiKey
                }
            });
            
            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }
            
            const data = await response.json();
            const voices = data.voices || [];
            
            if (voices.length === 0) {
                selector.innerHTML = '<option value="">No voices available</option>';
                selector.disabled = true;
                return;
            }
            
            selector.innerHTML = '';
            voices.forEach(voice => {
                const option = document.createElement('option');
                option.value = voice.voice_id;
                option.textContent = voice.name;
                selector.appendChild(option);
            });
            
            // Set current voice if available
            if (this.spiritRadio.edNigma.voice.elevenLabsConfig.voiceId) {
                selector.value = this.spiritRadio.edNigma.voice.elevenLabsConfig.voiceId;
            }
            
            selector.disabled = false;
            this.logger(`✅ Found ${voices.length} voices`);
            
        } catch (error) {
            selector.innerHTML = `<option value="">Error: ${error.message}</option>`;
            this.logger(`❌ Failed to fetch voices: ${error.message}`);
        }
    }
}

// Initialize the module when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Spirit Radio to initialize
    setTimeout(() => {
        if (window.spiritRadio) {
            window.spiritRadio.enhancedFeatures = new EnhancedFeaturesModule(window.spiritRadio);
            window.spiritRadio.enhancedFeatures.initialize();
        }
    }, 1000); // Wait 1 second to ensure Spirit Radio is fully loaded
});
