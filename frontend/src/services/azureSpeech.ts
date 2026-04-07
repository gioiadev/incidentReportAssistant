// Azure Speech SDK integration
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

export class AzureSpeechService {
  private speechConfig: any = null;
  private synthesizer: any = null;
  private isInitialized: boolean = false;

  constructor() {
    // Initialize Azure Speech SDK
    console.log('Azure Speech Service initialized');
  }

  async initializeSpeechConfig(subscriptionKey: string, region: string) {
    try {
      if (!subscriptionKey || !region) {
        console.warn('Azure Speech credentials not provided. Using fallback mode.');
        this.isInitialized = false;
        return Promise.resolve();
      }

      this.speechConfig = sdk.SpeechConfig.fromSubscription(subscriptionKey, region);
      this.speechConfig.speechSynthesisVoiceName = "en-US-EmmaMultilingualNeural";
      this.synthesizer = new sdk.SpeechSynthesizer(this.speechConfig);
      this.isInitialized = true;
      
      console.log(`Initializing Azure Speech with key: ${subscriptionKey.substring(0, 8)}..., region: ${region}`);
      return Promise.resolve();
    } catch (error) {
      console.error('Error initializing Azure Speech:', error);
      this.isInitialized = false;
      return Promise.resolve();
    }
  }

  async speakText(text: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.isInitialized || !this.synthesizer) {
        console.log('Azure Speech not initialized, using fallback mode');
        // Fallback: just wait for a reasonable time
        setTimeout(() => {
          console.log('Fallback: Finished "speaking" text');
          resolve();
        }, 3000);
        return;
      }

      console.log('Speaking text via Azure:', text);
      
      this.synthesizer.speakTextAsync(
        text,
        (result: any) => {
          if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
            console.log('Azure Speech: Finished speaking');
            resolve();
          } else {
            console.error('Azure Speech synthesis failed:', result.reason);
            reject(new Error(`Speech synthesis failed: ${result.reason}`));
          }
        },
        (error: any) => {
          console.error('Azure Speech error:', error);
          reject(error);
        }
      );
    });
  }

  async stopSpeaking(): Promise<void> {
    if (this.synthesizer && this.isInitialized) {
      this.synthesizer.stopSpeakingAsync();
    }
    return Promise.resolve();
  }

  dispose() {
    if (this.synthesizer && this.isInitialized) {
      this.synthesizer.close();
    }
    
    console.log('Azure Speech Service disposed');
  }
}

// Export singleton instance
export const azureSpeechService = new AzureSpeechService(); 