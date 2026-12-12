import aira from "@/assets/aira.png";
import { useState, useRef, useEffect } from "react";
import { Menu, ArrowLeft, Mic, Square, Trash2, Plus, ArrowUp, Volume2, VolumeX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AIChatSidebar from "./AIChatSidebar";
import { speak, stopSpeaking } from "@/utils/speak";
import { GeminiLiveClient } from "@/utils/geminiLiveClient";
import { getPortfolioFallbackReply } from "@/utils/portfolioAssistant";

const SUGGESTED_QUESTIONS = [
  "Tell me about Manish Yadav",
  "What internships has Manish completed?",
  "What projects has Manish worked on?",
  "What skills does Manish have?",
  "What certifications does Manish hold?",
  "What services does Manish offer?",
];

// ✍️ Typewriter Component — ek ek character karke text dikhata hai
const TypewriterText = ({
  text,
  onDone,
}: {
  text: string;
  onDone?: () => void;
}) => {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        onDone?.();
      }
    }, 18); // speed: 18ms per character
    return () => clearInterval(interval);
  }, [text]);

  return (
    <span className="whitespace-pre-wrap break-words">
      {displayed}
      {displayed.length < text.length && (
        <span className="inline-block w-[2px] h-4 bg-purple-400 ml-[2px] animate-pulse align-middle" />
      )}
    </span>
  );
};

const AIChat = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // 🎙️ Voice states
  // 🎙️ Continuous Voice conversation states
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingState, setIsSpeakingState] = useState(false);
  const [isContinuousVoice, setIsContinuousVoice] = useState(false);
  const isContinuousVoiceRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const isLoadingRef = useRef(false);
  const restartTimerRef = useRef<any>(null);

  const recognitionRef = useRef<any>(null);
  const liveClientRef = useRef<GeminiLiveClient | null>(null);

  const [typingIndex, setTypingIndex] = useState<number | null>(null);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState<number | null>(null);
  const [voiceSubtitle, setVoiceSubtitle] = useState("");
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const dictationRef = useRef<any>(null);

  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // 🎙️ Single voice typing / dictation
  const startDictation = () => {
    if (isContinuousVoice) {
      stopContinuousVoice();
    }
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice typing is not supported in this browser. Please use Google Chrome.");
      return;
    }

    if (dictationRef.current) {
      try { dictationRef.current.abort(); } catch (e) {}
    }

    const recognition = new SpeechRecognition();
    dictationRef.current = recognition;
    recognition.lang = "en-IN";
    recognition.interimResults = true;

    recognition.onstart = () => setIsDictating(true);
    recognition.onresult = (event: any) => {
      let fullText = "";
      for (let i = 0; i < event.results.length; i++) {
        fullText += event.results[i][0].transcript;
      }
      setInput(fullText);
    };
    recognition.onerror = () => setIsDictating(false);
    recognition.onend = () => setIsDictating(false);

    try {
      recognition.start();
    } catch (err) {
      setIsDictating(false);
    }
  };

  const toggleDictation = () => {
    if (isDictating) {
      try { dictationRef.current?.stop(); } catch (e) {}
      setIsDictating(false);
    } else {
      startDictation();
    }
  };

  // When AI finishes speaking, automatically resume listening if continuous voice is on!
  const handleAudioFinished = () => {
    isSpeakingRef.current = false;
    setIsSpeakingState(false);

    if (isContinuousVoiceRef.current && !isLoadingRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = setTimeout(() => {
        if (isContinuousVoiceRef.current && !isSpeakingRef.current && !isLoadingRef.current) {
          startRecognition();
        }
      }, 450); // Small breath pause before turning mic back on
    }
  };

  // Stop continuous voice conversation
  const stopContinuousVoice = () => {
    isContinuousVoiceRef.current = false;
    setIsContinuousVoice(false);
    setIsListening(false);
    clearTimeout(restartTimerRef.current);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }

    liveClientRef.current?.stopSpeaking();
    stopSpeaking();
    isSpeakingRef.current = false;
    setIsSpeakingState(false);
  };

  // Start continuous voice conversation
  const startContinuousVoice = () => {
    stopContinuousVoice();
    isContinuousVoiceRef.current = true;
    setIsContinuousVoice(true);
    startRecognition();
  };

  const toggleContinuousVoice = () => {
    if (isContinuousVoiceRef.current) {
      stopContinuousVoice();
    } else {
      startContinuousVoice();
    }
  };

  // Recognition loop
  const startRecognition = () => {
    if (!isContinuousVoiceRef.current || isSpeakingRef.current || isLoadingRef.current) {
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Google Chrome.");
      stopContinuousVoice();
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (!transcript) return;

      setIsListening(false);

      // Check if user said "stop" / "bye"
      const lower = transcript.toLowerCase();
      if (
        lower === "stop" ||
        lower === "bye" ||
        lower === "exit" ||
        lower === "quit" ||
        lower === "band karo" ||
        lower === "ruko" ||
        lower === "chup ho jao"
      ) {
        stopContinuousVoice();
        const isHindiCmd = ["band karo", "ruko", "chup ho jao"].some((k) => lower.includes(k));
        const byeReply = isHindiCmd
          ? "Zaroor! Maine voice conversation band kar diya hai. Khush rahiye! 😊"
          : "Sure! I have stopped the voice conversation. Have a great day! 😊";
        setMessages((prev) => [...prev, `You:${transcript}`, `AI:${byeReply}`]);
        speak(byeReply);
        return;
      }

      askAI(transcript, true);
    };

    recognition.onerror = (event: any) => {
      if (event.error === "not-allowed") {
        stopContinuousVoice();
        alert("Microphone permission denied. Please allow microphone access.");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      // If continuous mode is still active and not speaking, keep listening!
      if (
        isContinuousVoiceRef.current &&
        !isSpeakingRef.current &&
        !isLoadingRef.current
      ) {
        clearTimeout(restartTimerRef.current);
        restartTimerRef.current = setTimeout(() => {
          if (
            isContinuousVoiceRef.current &&
            !isSpeakingRef.current &&
            !isLoadingRef.current
          ) {
            startRecognition();
          }
        }, 300);
      }
    };

    try {
      recognition.start();
    } catch (err) {
      console.warn("Recognition start error:", err);
    }
  };

  // Initialize Gemini Live Client with AudioPlayer & AudioStreamer
  useEffect(() => {
    const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
    if (!apiKey || !String(apiKey).startsWith("AIza")) return;

    const client = new GeminiLiveClient(apiKey);
    liveClientRef.current = client;

    // Connect in background so audio is instant
    client.connect().catch((err) => {
      console.warn("Gemini Live connection note:", err);
    });

    client.setOnStatus((status) => {
      if (status === "speaking") {
        isSpeakingRef.current = true;
        setIsSpeakingState(true);
      } else if (status === "idle") {
        isSpeakingRef.current = false;
        setIsSpeakingState(false);
      }
    });

    client.setOnAudioEnded(() => {
      handleAudioFinished();
    });

    return () => {
      client.close();
    };
  }, []);

  // 🔊 MS AIRA welcome voice (click only)
  const speakWelcome = () => {
    if (isSpeakingState) {
      handleStopSpeaking();
      return;
    }
    const welcomeMsg =
      "Namaste! Hello! I am MS AIRA, proudly created by Manish Yadav. Manish is a talented and passionate software developer specializing in full-stack web development and AI. Welcome to his portfolio! Please feel free to ask me anything about his projects, skills, or experience — I would be delighted to assist you! 😊";
    setIsSpeakingState(true);
    setSpeakingMessageIndex(-1);
    setVoiceSubtitle(welcomeMsg);
    speak(welcomeMsg, () => {
      setIsSpeakingState(false);
      setSpeakingMessageIndex(null);
    });
  };

  // 🧹 Clear chat
  const clearChat = () => {
    setMessages([]);
    setTypingIndex(null);
    setVoiceSubtitle("");
    handleStopSpeaking();
  };

  // 🎙️ Start / Stop voice input
  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      askAI(transcript, true);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  // 🛑 Stop MS AIRA speaking
  const handleStopSpeaking = () => {
    liveClientRef.current?.stopSpeaking();
    stopSpeaking();
    setIsSpeakingState(false);
    setSpeakingMessageIndex(null);
    setVoiceSubtitle("");
    stopContinuousVoice();
  };

  // 🔽 Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const askAI = async (customQuestion?: string, fromVoice = false) => {
    const question = customQuestion ?? input;
    if (!question.trim()) return;

    // Interrupt any ongoing audio
    liveClientRef.current?.stopSpeaking();
    stopSpeaking();

    isLoadingRef.current = true;
    setLoading(true);

    if (!fromVoice) {
      setMessages((prev) => [...prev, `You:${question}`]);
    } else {
      setVoiceSubtitle(`Listening to: "${question}"...`);
    }
    setInput("");

    try {
      const customApi = (import.meta as any).env?.VITE_API_URL as string | undefined;
      const isLocal =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      const isUnusedLocal3000 =
        Boolean(customApi) &&
        /^https?:\/\/(localhost|127\.0\.0\.1):3000\/api\/chat\/?$/i.test(customApi!.trim());
      const endpoints = Array.from(
        new Set([
          ...(customApi && !isUnusedLocal3000 && (isLocal || !customApi.includes("localhost"))
            ? [customApi]
            : []),
          "https://ai-backend-wine-seven.vercel.app/api/chat",
        ])
      );

      let replyText = "";
      for (const endpoint of endpoints) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 6500);
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: question }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (!res.ok) continue;

          const data = await res.json();
          const candidate = typeof data?.reply === "string" ? data.reply.trim() : "";
          if (
            candidate &&
            !candidate.toLowerCase().includes("technical issue") &&
            !candidate.toLowerCase().includes("something went wrong")
          ) {
            replyText = candidate;
            break;
          }
        } catch (err) {
          console.warn(`Failed connecting to ${endpoint}:`, err);
        }
      }

      const finalReply = replyText || getPortfolioFallbackReply(question);

      if (!fromVoice) {
        setMessages((prev) => {
          const next = [...prev, `AI:${finalReply}`];
          setTypingIndex(next.length - 1);
          return next;
        });
      } else {
        setVoiceSubtitle(finalReply);
      }

      // 🔊 Auto-speak using sweet natural Indian female voice
      if (fromVoice) {
        isLoadingRef.current = false;
        isSpeakingRef.current = true;
        setIsSpeakingState(true);

        speak(finalReply, handleAudioFinished);
      } else {
        isLoadingRef.current = false;
      }
    } catch {
      const fallbackReply = getPortfolioFallbackReply(question);
      if (!fromVoice) {
        setMessages((prev) => {
          const next = [...prev, `AI:${fallbackReply}`];
          setTypingIndex(next.length - 1);
          return next;
        });
      } else {
        setVoiceSubtitle(fallbackReply);
      }
      isLoadingRef.current = false;
      if (isContinuousVoiceRef.current) {
        handleAudioFinished();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[100dvh] flex bg-black text-white overflow-hidden">

      {/* Sidebar */}
      <AIChatSidebar open={open} onClose={() => setOpen(false)} />

      {/* Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden min-h-0">

        {/* Header */}
        <div className="p-4 border-b border-white/10 grid grid-cols-3 items-center shrink-0">
          <div className="flex items-center">
            <button
              onClick={() => setOpen(true)}
              className="md:hidden text-gray-300 hover:text-purple-400 transition"
            >
              <Menu size={22} />
            </button>
          </div>
          <div className="flex justify-center">
            <h2 className="font-semibold text-sm md:text-base">MS AIRA 👩‍💻</h2>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900 px-4 py-2 text-sm font-medium text-gray-300 hover:border-purple-500 hover:text-purple-400 hover:bg-zinc-800 transition"
            >
              <ArrowLeft size={16} />
              Back
            </button>
          </div>
        </div>

        {/* Messages / Avatar Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 md:px-6 py-2 md:py-4 space-y-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">

          {/* Interactive Talking Avatar Display (Visible on Welcome Screen & during Voice Mode) */}
          {(messages.length === 0 || isContinuousVoice) && (
            <div className="flex flex-col items-center justify-center min-h-[46vh] text-center gap-3 py-2 select-none animate-in fade-in transition-all">
              {/* Floating Talking Avatar with Dynamic Aura Rings */}
              <div className="relative flex items-center justify-center">
                {/* Multi-layered speaking soundwave aura */}
                {isSpeakingState && (
                  <>
                    <div className="absolute -inset-5 rounded-full bg-gradient-to-r from-purple-600/35 via-pink-500/35 to-blue-500/35 blur-2xl animate-pulse pointer-events-none" />
                    <div className="absolute -inset-2.5 rounded-full border-2 border-purple-400/70 animate-ping opacity-60 pointer-events-none" />
                    <div className="absolute -inset-6 rounded-full border border-purple-500/30 animate-pulse pointer-events-none" />
                  </>
                )}

                {/* Listening aura when user speaks */}
                {isListening && !isSpeakingState && (
                  <>
                    <div className="absolute -inset-4 rounded-full bg-blue-500/30 blur-xl animate-pulse pointer-events-none" />
                    <div className="absolute -inset-2.5 rounded-full border-2 border-blue-400/50 animate-ping opacity-40 pointer-events-none" />
                  </>
                )}

                <img
                  src={aira}
                  alt="MS AIRA"
                  onClick={speakWelcome}
                  className={`w-36 h-36 md:w-44 md:h-44 rounded-full object-cover cursor-pointer border-4 transition-all duration-300 z-10 ${
                    isSpeakingState
                      ? "border-purple-400 shadow-[0_0_55px_rgba(168,85,247,0.95)] animate-talking scale-105"
                      : isListening
                      ? "border-blue-400 shadow-[0_0_35px_rgba(59,130,246,0.85)] scale-102"
                      : "border-purple-500/70 shadow-[0_0_30px_rgba(168,85,247,0.5)] animate-float hover:scale-105"
                  }`}
                />
              </div>

              {/* Dynamic Sound Wave Bars when speaking */}
              {isSpeakingState && (
                <div className="flex items-center justify-center gap-1.5 h-5">
                  <span className="w-1 bg-purple-400 rounded-full animate-[pulse_0.4s_ease-in-out_infinite] h-2.5" />
                  <span className="w-1 bg-pink-400 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-5" />
                  <span className="w-1 bg-purple-300 rounded-full animate-[pulse_0.3s_ease-in-out_infinite] h-3.5" />
                  <span className="w-1 bg-blue-400 rounded-full animate-[pulse_0.5s_ease-in-out_infinite] h-5" />
                  <span className="w-1 bg-pink-300 rounded-full animate-[pulse_0.4s_ease-in-out_infinite] h-3.5" />
                  <span className="w-1 bg-purple-400 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-2.5" />
                </div>
              )}

              {/* Title & Status */}
              <div className="flex flex-col items-center gap-1 px-4">
                <h3 className="text-lg md:text-xl font-semibold text-purple-400 flex items-center justify-center gap-2">
                  MS AIRA
                  {isSpeakingState && (
                    <span className="text-[11px] font-normal px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 animate-pulse">
                      Speaking...
                    </span>
                  )}
                  {isListening && !isSpeakingState && (
                    <span className="text-[11px] font-normal px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 animate-pulse">
                      Listening...
                    </span>
                  )}
                </h3>

                {/* Subtitle Caption */}
                {voiceSubtitle ? (
                  <div className="max-w-md md:max-w-lg mt-1 px-4 py-2 rounded-xl bg-zinc-900/90 border border-purple-500/30 shadow-xl backdrop-blur-md animate-in fade-in transition-all">
                    <p className="text-xs md:text-sm text-gray-200 leading-relaxed max-h-24 overflow-y-auto">
                      "{voiceSubtitle}"
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-400 max-w-md text-xs md:text-sm mt-0.5">
                    {isContinuousVoice
                      ? "I am listening to your voice. Speak anytime!"
                      : "Click on me for a quick introduction, or tap the blue wave button to speak!"}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Chat Bubbles (Visible when text typing mode is active) */}
          {!isContinuousVoice && messages.map((msg, i) => {
            const isUser = msg.startsWith("You:");
            const text = msg.replace("You:", "").replace("AI:", "");
            const isTyping = !isUser && typingIndex === i;

            return (
              <div
                key={i}
                className={`flex w-full items-start gap-2 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {/* 🖼️ AIRA logo — sirf AI messages ke saath, left side */}
                {!isUser && (
                  <img
                    src={aira}
                    alt="MS AIRA"
                    className="w-8 h-8 rounded-full object-cover border-2 border-purple-500 shrink-0 mt-1"
                  />
                )}

                {/* Message Bubble */}
                <div
                  className={`
                    px-4 py-3 rounded-2xl text-sm
                    max-w-full md:max-w-[70%]
                    break-words
                    ${isUser
                      ? "bg-purple-600 text-white rounded-br-sm"
                      : "bg-zinc-800 text-gray-200 rounded-bl-sm"
                    }
                  `}
                >
                  {/* ✍️ Typewriter only on latest AI message */}
                  {isTyping ? (
                    <TypewriterText
                      text={text}
                      onDone={() => setTypingIndex(null)}
                    />
                  ) : (
                    <span className="whitespace-pre-wrap break-words">{text}</span>
                  )}

                  {/* 🔊 Natural Female Voice Listen Button */}
                  {!isUser && !isTyping && (
                    <div className="mt-2 pt-1 border-t border-white/10 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          if (speakingMessageIndex === i) {
                            handleStopSpeaking();
                          } else {
                            handleStopSpeaking();
                            setSpeakingMessageIndex(i);
                            setIsSpeakingState(true);
                            speak(text, () => {
                              setIsSpeakingState(false);
                              setSpeakingMessageIndex(null);
                            });
                          }
                        }}
                        title={speakingMessageIndex === i ? "Stop speaking" : "Listen in natural female voice"}
                        className="text-gray-400 hover:text-purple-300 p-1 rounded-md transition flex items-center gap-1.5 text-xs active:scale-95"
                      >
                        {speakingMessageIndex === i ? (
                          <>
                            <VolumeX size={13} className="text-purple-400 animate-pulse" />
                            <span className="text-[11px] text-purple-400 font-medium">Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 size={13} />
                            <span className="text-[11px]">Listen</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Thinking indicator */}
          {loading && (
            <div className="flex items-end gap-2">
              <img
                src={aira}
                alt="MS AIRA"
                className="w-8 h-8 rounded-full object-cover border-2 border-purple-500 shrink-0"
              />
              <div className="px-4 py-3 rounded-2xl bg-zinc-800 rounded-bl-sm">
                <div className="flex gap-1 items-center h-4">
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area — Gemini-Style Mobile Capsule Card */}
        <div className="border-t border-white/5 p-3 md:p-4 shrink-0 bg-black/95">
          <div className="max-w-3xl mx-auto relative">

            {/* ➕ Quick Questions & Actions Menu Popover */}
            {showQuickMenu && (
              <div className="absolute bottom-[calc(100%+10px)] left-0 w-full max-w-sm bg-[#1e1f20] border border-white/10 rounded-2xl p-3 shadow-2xl z-30 animate-in fade-in slide-in-from-bottom-2 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Quick Suggestions
                  </span>
                  {messages.length > 0 && (
                    <button
                      onClick={() => {
                        clearChat();
                        setShowQuickMenu(false);
                      }}
                      className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition"
                    >
                      <Trash2 size={12} /> Clear chat
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setShowQuickMenu(false);
                        askAI(q);
                      }}
                      className="text-left text-xs md:text-sm text-gray-200 hover:text-white p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 💊 Capsule Pill Input Card (Matches Reference Image) */}
            <div className="relative rounded-[28px] md:rounded-[32px] bg-[#1e1f20] border border-white/10 p-3 px-4 shadow-xl transition-all focus-within:border-white/20 focus-within:bg-[#252728]">

              {/* Top: Input Textarea */}
              <div className="w-full min-h-[38px] flex items-center mb-1">
                <textarea
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = "auto";
                    e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      askAI();
                    }
                  }}
                  placeholder={
                    isDictating
                      ? "Listening to your voice..."
                      : isSpeakingState
                      ? "MS AIRA is speaking..."
                      : isContinuousVoice
                      ? "Continuous voice active... Speak now!"
                      : "Ask anything"
                  }
                  rows={1}
                  className="w-full resize-none bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-[16px] text-white placeholder:text-gray-400 font-normal leading-relaxed overflow-y-auto max-h-36 py-1"
                />
              </div>

              {/* Bottom: Action Buttons Row */}
              <div className="flex items-center justify-between pt-1">
                {/* Left: Plus Action Button */}
                <button
                  type="button"
                  onClick={() => setShowQuickMenu((prev) => !prev)}
                  title="Suggestions and actions"
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition active:scale-95 ${
                    showQuickMenu
                      ? "bg-zinc-600 text-white rotate-45"
                      : "bg-zinc-700/70 hover:bg-zinc-600 text-zinc-300 hover:text-white"
                  }`}
                >
                  <Plus size={18} strokeWidth={2.2} />
                </button>

                {/* Right: Mic Dictation + Blue Live Soundwave / Send Button */}
                <div className="flex items-center gap-2">
                  {/* 🎙️ Mic Button (Speech-to-text dictation) */}
                  <button
                    type="button"
                    onClick={toggleDictation}
                    title={isDictating ? "Stop voice typing" : "Voice typing"}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition active:scale-95 ${
                      isDictating
                        ? "bg-red-600 text-white animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.6)]"
                        : "bg-zinc-700/60 hover:bg-zinc-600 text-zinc-300 hover:text-white"
                    }`}
                  >
                    <Mic size={18} />
                  </button>

                  {/* 🌊 Blue Gemini Live / Continuous Voice / Send Button */}
                  {input.trim().length > 0 ? (
                    <button
                      type="button"
                      onClick={() => askAI()}
                      title="Send message"
                      className="w-9 h-9 rounded-full bg-[#1b72e8] hover:bg-blue-600 active:scale-95 text-white flex items-center justify-center shadow-[0_0_14px_rgba(27,114,232,0.5)] transition"
                    >
                      <ArrowUp size={18} strokeWidth={2.5} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (isContinuousVoice || isSpeakingState) {
                          handleStopSpeaking();
                        } else {
                          startContinuousVoice();
                        }
                      }}
                      title={
                        isContinuousVoice || isSpeakingState
                          ? "Stop voice conversation"
                          : "Start live voice conversation with MS AIRA"
                      }
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-white transition active:scale-95 shadow-md ${
                        isContinuousVoice || isSpeakingState
                          ? "bg-red-600 hover:bg-red-700 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.7)]"
                          : "bg-[#1b72e8] hover:bg-blue-600 shadow-[0_0_14px_rgba(27,114,232,0.45)]"
                      }`}
                    >
                      {isContinuousVoice || isSpeakingState ? (
                        <Square size={15} fill="currentColor" />
                      ) : (
                        /* Exact 4-bar Gemini Audio Waveform */
                        <div className="flex items-center justify-center gap-[2.5px] h-4">
                          <span className="w-[3px] h-2.5 bg-white rounded-full" />
                          <span className="w-[3px] h-4 bg-white rounded-full" />
                          <span className="w-[3px] h-3 bg-white rounded-full" />
                          <span className="w-[3px] h-2 bg-white rounded-full" />
                        </div>
                      )}
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AIChat;