// "Is somebody speaking right now?" from the loudness of the mic, 20 times a second. Free, on the phone. Two uses:
// the clip for Sarvam (billed per second) holds only the parts with a voice in them, and a quiet mic is closed early.
export type Vad = { push(rms: number, now: number): boolean; voicedMs(): number }

const HANG = 700      // keep recording this long after the last loud moment, so the end of a word is never cut
const MIN_LEVEL = 0.01 // below this is silence on every phone tested, whatever the room

export function makeVad(): Vad {
  let floor = 0.004, last = 0, prev = 0, voiced = 0, run = 0
  return {
    push(rms, now) {
      const dt = prev ? Math.min(200, now - prev) : 0
      prev = now
      // the room's own noise: drops at once, climbs slowly, so a fan or a road becomes "quiet" but a sentence does not
      floor = rms < floor ? rms : Math.min(0.06, floor + (rms - floor) * Math.min(1, dt / 9000))
      const loud = rms > Math.max(MIN_LEVEL, floor * 2.4)
      run = loud ? run + dt : 0
      if (loud) voiced += dt
      if (run >= 60) last = now // one click of a scale or a door is not a voice
      return last > 0 && now - last < HANG
    },
    voicedMs: () => voiced,
  }
}

// Words people say while not ordering anything. A sentence made only of these is never sent to a paid or limited service.
const CHATTER = new Set(('haan han ha hmm hm um uh ok okay accha acha achha theek thik hai he ho hello helo hallo hi namaste namaskar ram arre are arey oye bhai bhaiya bhaiyya didi beta ji sir madam yaar '
  + 'kya kaise kaisa kaisi kahan kidhar idhar udhar kyun kyu haal chaal sab badhiya shukriya thanks thank you please ruko ruk rukiye ek minute second aata aati aaya aa raha rahi rahe gaya gayi bolo boliye bol suno suniye sun dekho dekhiye '
  + 'nahi nahin na mat hi bhi to toh wo woh yeh ye mera meri mere tera tum aap hum main mein me ka ki ke ko se par aur or the a an is it and of so yes no good morning kal aaj abhi chalo chal chai pani baat batao bata '
  + 'हाँ हां हम्म अच्छा ठीक है हैं हो हेलो नमस्ते अरे ओए भाई भैया दीदी बेटा जी सर मैडम यार क्या कैसे कैसा कहाँ क्यों हाल चाल सब बढ़िया शुक्रिया रुको एक मिनट आता आया आ रहा रही गया बोलो बोलिए सुनो देखो नहीं ना मत ही भी तो वो यह ये मेरा तेरा तुम आप हम मैं में का की के को से पर और कल आज अभी चलो बात बताओ').split(' '))
const wordsOf = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean)
/** Is there anything in these words worth paying to understand: a word that is not small talk? */
export const hasSubstance = (text: string) => wordsOf(text).some((w) => w.length > 2 && !/^\d+$/.test(w) && !CHATTER.has(w))
