import { LanguageCode, MotherProfile } from '../types';

export interface AssistantReply {
  text: string;
  recommendsAsha: boolean;
  urgency: 'routine' | 'priority' | 'urgent';
  provider?: 'gemini' | 'local';
}

/**
 * Generates clear, reassuring, low-literacy-friendly guidance in the mother's selected language.
 * Uses Gemini intelligence (/api/ai) first and falls back to offline clinical guidance if unreachable.
 */
export async function generateMotherCareResponse(
  query: string,
  lang: LanguageCode,
  mother: MotherProfile
): Promise<AssistantReply> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        language: lang,
        mother: {
          name: mother.name,
          village: mother.village,
          pregnancyWeek: mother.pregnancyWeek,
          expectedDeliveryDate: mother.expectedDeliveryDate,
          bloodGroup: mother.bloodGroup,
          hemoglobin: mother.hemoglobin,
          bloodPressure: mother.bloodPressure,
          weightKg: mother.weightKg,
          assignedAsha: mother.assignedAsha,
          appointments: mother.appointments,
          documents: mother.documents,
        },
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as Partial<AssistantReply>;
      if (data.text && data.text.trim()) {
        return {
          text: data.text.trim(),
          recommendsAsha: Boolean(data.recommendsAsha),
          urgency:
            data.urgency === 'urgent' || data.urgency === 'priority'
              ? data.urgency
              : 'routine',
          provider: 'gemini',
        };
      }
    }
  } catch {
    // Fall back to local guidance when offline or API proxy is unavailable
  }

  return generateLocalFallback(query, lang, mother);
}

function generateLocalFallback(
  query: string,
  lang: LanguageCode,
  mother: MotherProfile
): AssistantReply {
  const q = query.toLowerCase();
  const nextApt = mother.appointments.find((a) => !a.completed && a.kind === 'checkup');

  const asksAsha =
    q.includes('asha') ||
    q.includes('आशा') ||
    q.includes('ஆஷா') ||
    q.includes('ఆశా') ||
    q.includes('আশা') ||
    q.includes('home visit') ||
    q.includes('help') ||
    q.includes('मदद') ||
    q.includes('सहाय') ||
    q.includes('உதவி');

  const asksDizzinessOrWarning =
    q.includes('dizz') ||
    q.includes('headache') ||
    q.includes('pain') ||
    q.includes('bleed') ||
    q.includes('swell') ||
    q.includes('चक्कर') ||
    q.includes('दर्द') ||
    q.includes('தலைசுற்றல்') ||
    q.includes('తలతిరుగు') ||
    q.includes('মাথা ঘুর') ||
    q.includes('दुख');

  const asksAppointment =
    q.includes('check') ||
    q.includes('appoint') ||
    q.includes('when') ||
    q.includes('जाँच') ||
    q.includes('कब') ||
    q.includes('பரிசோதனை') ||
    q.includes('పరీక్ష') ||
    q.includes('চেক-আপ') ||
    q.includes('तपासणी');

  const asksFoodOrHb =
    q.includes('eat') ||
    q.includes('food') ||
    q.includes('hemoglobin') ||
    q.includes('iron') ||
    q.includes('खान') ||
    q.includes('हीमोग्लोबिन') ||
    q.includes('உணவு') ||
    q.includes('ఆహారం') ||
    q.includes('হিমোগ্লোবিন') ||
    q.includes('खावे');

  if (asksAsha) {
    const replies: Record<LanguageCode, string> = {
      en: `I can connect you with ASHA worker ${mother.assignedAsha} right away. Tap "Request ASHA Worker Assistance" below to send your request with your Week ${mother.pregnancyWeek} details.`,
      hi: `मैं अभी आपकी आशा दीदी ${mother.assignedAsha} को सूचना भेज सकती हूँ। नीचे "आशा दीदी की मदद मांगें" बटन दबाएँ, आपकी सप्ताह ${mother.pregnancyWeek} की जानकारी उनके पास पहुँच जाएगी।`,
      ta: `உங்கள் ஆஷா பணியாளர் ${mother.assignedAsha} அவர்களுக்கு உடனே தகவல் அனுப்பலாம். கீழே உள்ள "ஆஷா உதவியாளரை அழைக்கவும்" பொத்தானை அழுத்தவும்.`,
      te: `నేను వెంటనే మీ ఆశా కార్యకర్త ${mother.assignedAsha} గారికి సమాచారం పంపగలను. క్రింది "ఆశా కార్యకర్త సహాయం కోరండి" బటన్ నొక్కండి.`,
      bn: `আমি এখনই আপনার আশা কর্মী ${mother.assignedAsha}-কে জানাতে পারি। নিচের "আশা কর্মীর সাহায্য চান" বোতামে চাপ দিন।`,
      mr: `मी आत्ताच तुमच्या आशा ताई ${mother.assignedAsha} यांना निरोप पाठवू शकते. खालील "आशा ताईंची मदत मागा" बटण दाबा.`,
    };
    return { text: replies[lang], recommendsAsha: true, urgency: 'priority', provider: 'local' };
  }

  if (asksDizzinessOrWarning) {
    const replies: Record<LanguageCode, string> = {
      en: `Please sit or lie down on your left side and drink a glass of clean water slowly. Do not stand suddenly. Because dizziness in Week ${mother.pregnancyWeek} should be checked, I recommend notifying ${mother.assignedAsha} below. If you also have severe headache, blurred vision, or bleeding, visit Rampur PHC immediately.`,
      hi: `कृपया तुरंत बाईं करवट बैठें या लेट जाएँ और धीरे-धीरे एक गिलास साफ पानी पिएँ। अचानक खड़े न हों। सप्ताह ${mother.pregnancyWeek} में चक्कर आने पर जाँच ज़रूरी है—नीचे से आशा दीदी ${mother.assignedAsha} को बुलाएँ। तेज सिरदर्द या खून आने पर तुरंत PHC जाएँ।`,
      ta: `தயவுசெய்து இடது பக்கமாக சாய்ந்து ஓய்வெடுத்து, மெதுவாக ஒரு டம்ளர் தண்ணீர் குடிக்கவும். திடீரென எழ வேண்டாம். கீழே உள்ள பொத்தான் மூலம் ${mother.assignedAsha} அவர்களுக்கு தகவல் அனுப்புங்கள்.`,
      te: `దయచేసి ఎడమవైపు తిరిగి విశ్రాంతి తీసుకోండి మరియు నెమ్మదిగా ఒక గ్లాసు నీరు తాగండి. హఠాత్తుగా లేవకండి. ${mother.assignedAsha} గారిని సంప్రదించడానికి క్రింది బటన్ నొక్కండి.`,
      bn: `অনুগ্রহ করে বাঁ কাত হয়ে একটু শুয়ে পড়ুন এবং ধীরে ধীরে এক গ্লাস পরিষ্কার জল খান। হঠাৎ উঠবেন না। নিচ থেকে আশা কর্মী ${mother.assignedAsha}-কে খবর দিন।`,
      mr: `कृपया डाव्या कुशीवर शांत बसा किंवा झोपा आणि हळूहळू एक ग्लास स्वच्छ पाणी प्या. अचानक उठू नका. खालील बटणावरून ${mother.assignedAsha} यांना कळवा.`,
    };
    return { text: replies[lang], recommendsAsha: true, urgency: 'priority', provider: 'local' };
  }

  if (asksAppointment && nextApt) {
    const replies: Record<LanguageCode, string> = {
      en: `Your next check-up is ${nextApt.title} on ${nextApt.dateLabel} at ${nextApt.timeLabel} (${nextApt.location}). Remember to carry your Mother-Child Protection card.`,
      hi: `आपकी अगली जाँच "${nextApt.title}" ${nextApt.dateLabel} को सुबह ${nextApt.timeLabel} पर ${nextApt.location} में है। अपना MCP कार्ड साथ ले जाना न भूलें।`,
      ta: `உங்கள் அடுத்த பரிசோதனை ${nextApt.dateLabel}, ${nextApt.timeLabel} மணிக்கு ${nextApt.location}-ல் உள்ளது. உங்கள் MCP அட்டையை எடுத்துச் செல்லுங்கள்.`,
      te: `మీ తదుపరి పరీక్ష ${nextApt.dateLabel}న ${nextApt.timeLabel} గంటలకు ${nextApt.location}లో ఉంది. మీ MCP కార్డును తప్పకుండా తీసుకెళ్లండి.`,
      bn: `আপনার পরবর্তী চেক-আপ ${nextApt.dateLabel} তারিখ ${nextApt.timeLabel}-এ ${nextApt.location}-এ। আপনার MCP কার্ডটি সাথে নিয়ে যাবেন।`,
      mr: `तुमची पुढची तपासणी ${nextApt.dateLabel} रोजी ${nextApt.timeLabel} वाजता ${nextApt.location} येथे आहे. तुमचे MCP कार्ड सोबत ठेवा.`,
    };
    return { text: replies[lang], recommendsAsha: false, urgency: 'routine', provider: 'local' };
  }

  if (asksFoodOrHb) {
    const replies: Record<LanguageCode, string> = {
      en: `Your last hemoglobin was ${mother.hemoglobin}. To keep your blood strong in Week ${mother.pregnancyWeek}, eat cooked green leafy vegetables, soaked black chickpeas or lentils, jaggery, and pomegranate. Take your Iron tablet after dinner with lemon water, not with tea or milk.`,
      hi: `आपका पिछला हीमोग्लोबिन ${mother.hemoglobin} था। इसे अच्छा रखने के लिए हरी पत्तेदार सब्ज़ियाँ, दाल, चना, गुड़ और अनार खाएँ। आयरन की गोली रात के खाने के बाद नींबू पानी के साथ लें, चाय या दूध के साथ नहीं।`,
      ta: `உங்கள் ஹீமோகுளோபின் ${mother.hemoglobin} ஆகும். கீரை, பருப்பு, வெல்லம், மாதுளை ஆகியவற்றை உணவில் சேர்த்துக் கொள்ளுங்கள். இரவு உணவுக்குப் பிறகு இரும்புச்சத்து மாத்திரையை எலுமிச்சை நீருடன் எடுத்துக்கொள்ளுங்கள்.`,
      te: `మీ హిమోగ్లోబిన్ ${mother.hemoglobin}గా ఉంది. ఆకుకూరలు, పప్పులు, బెల్లం, దానిమ్మ వంటివి తినండి. రాత్రి భోజనం తర్వాత నిమ్మరసంతో ఐరన్ మాత్ర వేసుకోండి.`,
      bn: `আপনার হিমোগ্লোবিন ${mother.hemoglobin}। এটি বাড়াতে শাকসবজি, ডাল, ছোলা, গুড় ও বেদানা খান। রাতের খাবারের পর লেবু জলের সাথে আয়রন ট্যাবলেট খাবেন।`,
      mr: `तुमचे हिमोग्लोबिन ${mother.hemoglobin} आहे. हिरव्या पालेभाज्या, डाळी, गूळ आणि डाळिंब खा. रात्रीच्या जेवणानंतर लोहाची गोळी लिंबूपाण्यासोबत घ्या.`,
    };
    return { text: replies[lang], recommendsAsha: false, urgency: 'routine', provider: 'local' };
  }

  const fallback: Record<LanguageCode, string> = {
    en: `You are in Week ${mother.pregnancyWeek} of your pregnancy and your recent vitals (${mother.bloodPressure}, Hb ${mother.hemoglobin}) look steady. Keep taking your evening Iron tablet and stay hydrated. If you would like, you can also request a quick check-in from ${mother.assignedAsha} below.`,
    hi: `आपकी गर्भावस्था का ${mother.pregnancyWeek}वाँ सप्ताह चल रहा है और आपकी हालिया जाँच (${mother.bloodPressure}, Hb ${mother.hemoglobin}) सामान्य है। रोज़ आयरन की गोली लें और पर्याप्त पानी पिएँ। चाहें तो नीचे से ${mother.assignedAsha} की मदद भी मांग सकती हैं।`,
    ta: `நீங்கள் கர்ப்பத்தின் ${mother.pregnancyWeek}-வது வாரத்தில் உள்ளீர்கள். உங்கள் சமீபத்திய பரிசோதனை அளவுகள் சீராக உள்ளன. தினமும் இரும்புச்சத்து மாத்திரை எடுத்துக்கொள்ளுங்கள்.`,
    te: `మీరు గర్భధారణ ${mother.pregnancyWeek}వ వారంలో ఉన్నారు. మీ తాజా ఆరోగ్య వివరాలు స్థిరంగా ఉన్నాయి. రోజువారీ ఐరన్ మాత్రలు మరియు నీరు తప్పక తీసుకోండి.`,
    bn: `আপনার গর্ভাবস্থার ${mother.pregnancyWeek}তম সপ্তাহ চলছে এবং সাম্প্রতিক রিপোর্ট স্বাভাবিক আছে। নিয়মিত আয়রন ট্যাবলেট ও পর্যাপ্ত জল খান।`,
    mr: `तुमचा गर्भधारणेचा ${mother.pregnancyWeek}वा आठवडा सुरू आहे आणि तुमचे अलीकडील अहवाल स्थिर आहेत. दररोज लोहाची गोळी घ्या आणि भरपूर पाणी प्या.`,
  };

  return { text: fallback[lang], recommendsAsha: true, urgency: 'routine', provider: 'local' };
}
