import { GoogleGenAI, Modality } from "@google/genai";
import { decodeBase64, decodeAudioData, getAudioContext } from '../utils/audio';
import { VoicePersona } from '../types';
import { PERSONA_PROMPTS } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Cache includes persona in key to differentiate styles for same text
const audioCache: Map<string, AudioBuffer> = new Map();

/**
 * Fallback to browser's native synthesis if AI fails
 */
const speakWithBrowser = (text: string) => {
  return new Promise<void>((resolve) => {
    try {
      if (!window.speechSynthesis) {
        console.warn("Browser does not support speech synthesis");
        resolve();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = 1.1; 
      utterance.pitch = 1.1;
      utterance.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const germanVoice = voices.find(v => v.lang.startsWith('de'));
      if (germanVoice) {
        utterance.voice = germanVoice;
      }

      utterance.onend = () => resolve();
      utterance.onerror = (e) => {
        console.error("Browser TTS error", e);
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("Fallback TTS failed entirely", e);
      resolve();
    }
  });
};

/**
 * Generates speech for a given text using Gemini or retrieves from cache.
 */
export const speakCommand = async (text: string, persona: VoicePersona): Promise<void> => {
  const ctx = getAudioContext();
  // Create unique cache key combining text and persona
  const cacheKey = `${persona}:${text}`;
  let audioBuffer = audioCache.get(cacheKey);

  if (!audioBuffer) {
    console.log(`Generating AI audio for: "${text}" with persona ${persona}`);
    try {
      const personaConfig = PERSONA_PROMPTS[persona];
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ 
          parts: [{ 
            text: `${personaConfig.prompt} Rufe NUR das Wort: "${text}"! Nichts anderes. Kein "Der Befehl lautet". Allenfalls ein kurzes "Los" oder "Achtung" davor.` 
          }] 
        }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore is versatile enough to be modulated by prompt
            },
          },
        },
      });

      const candidate = response.candidates?.[0];
      const base64Audio = candidate?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        throw new Error(`Gemini Safety/Empty Response. Finish Reason: ${candidate?.finishReason}`);
      }

      const pcmBytes = decodeBase64(base64Audio);
      audioBuffer = await decodeAudioData(pcmBytes, ctx, 24000, 1);
      audioCache.set(cacheKey, audioBuffer);
    } catch (error) {
      console.warn("AI TTS Generation Error (using fallback):", error);
      await speakWithBrowser(text);
      return; 
    }
  } else {
      console.log(`Using cached audio for: "${text}"`);
  }

  if (audioBuffer) {
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.start();
  }
};