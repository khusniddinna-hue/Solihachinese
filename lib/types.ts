export type User = {
  id: string; first_name: string; last_name: string; username: string | null; photo_url: string | null;
  role: "student" | "admin"; xp: number; streak: number; best_streak: number; last_active: string | null; notify: boolean;
  group_id: number | null; paid_until: string | null; access: Access;
};
/** Kirish ruxsati: new = hali so‘ramagan, pending = javob kutyapti, denied = rad etilgan yoki qaytarib olingan. */
export type Access = "new" | "pending" | "approved" | "denied";
/** Ruxsati yo‘q odamga /api/home darslar o‘rniga shuni qaytaradi. */
export type Locked = { locked: Exclude<Access, "approved">; first_name: string };
export type LessonCard = {
  id: number; unit_id: number; title: string; hanzi: string; summary: string; published: boolean;
  has_video: boolean; has_homework: boolean; words: number; questions: number;
  viewed: boolean; completed: boolean; quiz_best: number | null; homework_status: SubmissionStatus | null; locked: boolean;
};
export type Unit = { id: number; title: string; hanzi: string; published: boolean; group_id: number | null; group: string | null; lessons: LessonCard[] };
export type Home = { user: User; units: Unit[]; due: number; today_xp: number; week: number[]; group: string | null; paid: boolean;
  mistakes: number; answers: { lesson_id: number; lesson: string }[] }; // tuzatilmagan xatolar va o‘quvchi hali ko‘rmagan javoblar
export type Plan = { id: number; title: string; days: number; price: number };
export type PayMethod = "card" | "click" | "payme" | "manual";
export type PayStatus = "pending" | "paid" | "rejected" | "cancelled";
export type Word = {
  id: number; hanzi: string; pinyin: string; translation: string;
  example: string; example_pinyin: string; example_translation: string; audio: string | null; example_audio?: string | null; box?: number;
};
export type Question = { id: number; prompt: string; options: string[]; answer: number; explanation: string };
export type Mistake = Question & { lesson_id: number; lesson: string };
/** total: javob bergan o‘quvchilar, wrong: birinchi javobida adashganlar, popular: ular eng ko‘p tanlagan variant. */
export type HardQuestion = Mistake & { total: number; wrong: number; popular: number | null; names: string[] };
export type Ask = { id: number; question: string; answer: string; voice: string | null; answered_at: string | null; created_at: string; shared: boolean; seen: boolean; mine: boolean };
export type SubmissionStatus = "pending" | "accepted" | "revise";
export type Attachment = { url: string; type: string };
export type Submission = {
  id: number; lesson_id: number; note: string; files: Attachment[]; status: SubmissionStatus;
  score: number | null; feedback: string; voice: string | null; submitted_at: string; // voice: ovozli javob havolasi
};
/** O‘qituvchi darsga qo‘shgan fayl (PDF, Word va hokazo). `download`: asl nomi bilan yuklab olish havolasi. */
export type LessonFile = { id: number; name: string; type: string; size: number; url: string; download: string };
export type Lesson = {
  id: number; unit_id: number; title: string; hanzi: string; summary: string; video_url: string; body: string;
  homework: string; published: boolean; words: Word[]; questions: Question[]; submission: Submission | null;
  viewed: boolean; completed: boolean; quiz_best: number | null;
  files: LessonFile[];
  announced: boolean; voices: Record<string, string>; // voiceKey -> audio havolasi
};
export type VoiceItem = { key: string; kind: "word" | "phrase" | "example"; word?: number; hanzi: string; pinyin: string; translation: string; audio: string | null };
export type VoiceLesson = { id: number; title: string; hanzi: string; items: VoiceItem[] };
export type Reward = { xp: number; streak: number };
export const PRACTICE_KINDS = ["tone", "listen", "speak", "write"] as const;
export type PracticeKind = (typeof PRACTICE_KINDS)[number];
export type PracticeWord = Pick<Word, "id" | "hanzi" | "pinyin" | "translation" | "audio">;
export type ActivityPeriod = { listens: number; texts: number; teacher: number; practice: number; days: number };
export type Activity = {
  user: Pick<User, "id" | "first_name" | "last_name" | "username" | "photo_url"> & { last_seen: string };
  today: ActivityPeriod; week: ActivityPeriod; all: ActivityPeriod;
  days: { day: string; studied: boolean; listens: number }[];
  since: string | null; // eshitish hisobi boshlangan kun
  lessons: {
    id: number; title: string; hanzi: string; viewed: boolean; completed: boolean; quiz_best: number | null; has_quiz: boolean;
    has_homework: boolean; homework_status: SubmissionStatus | null; score: number | null; texts: number; heard: number; listens: number;
  }[];
  mistakes: Mistake[]; // hali tuzatilmagan
};
